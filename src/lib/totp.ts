import crypto from 'crypto';

// RFC 4648 Base32 alphabet (no padding)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// Server-side keys read from env with secure in-memory random fallback for preview environments.
const TOTP_KEY_SOURCE =
  process.env['TOTP_ENCRYPTION_KEY'] && process.env['TOTP_ENCRYPTION_KEY'].length >= 16
    ? process.env['TOTP_ENCRYPTION_KEY']
    : (globalThis as unknown as { __ncTotpKey?: string }).__ncTotpKey ||
      ((globalThis as unknown as { __ncTotpKey?: string }).__ncTotpKey = crypto
        .randomBytes(32)
        .toString('hex'));

const MFA_TOKEN_SECRET =
  process.env['MFA_TOKEN_SECRET'] && process.env['MFA_TOKEN_SECRET'].length >= 16
    ? process.env['MFA_TOKEN_SECRET']
    : (globalThis as unknown as { __ncMfaSecret?: string }).__ncMfaSecret ||
      ((globalThis as unknown as { __ncMfaSecret?: string }).__ncMfaSecret = crypto
        .randomBytes(32)
        .toString('hex'));

const ENCRYPTION_KEY = crypto.createHash('sha256').update(TOTP_KEY_SOURCE).digest();

// In-memory failed attempt tracking to prevent brute-force guessing on 6-digit OTP codes
const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;

export function checkMfaLockout(uid: string): { locked: boolean; retrySeconds: number } {
  const rec = failedAttempts.get(uid);
  if (!rec) return { locked: false, retrySeconds: 0 };
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return { locked: true, retrySeconds: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  if (rec.lockedUntil !== 0 && rec.lockedUntil <= now) {
    failedAttempts.delete(uid);
  }
  return { locked: false, retrySeconds: 0 };
}

export function recordMfaFailure(uid: string): { locked: boolean; remaining: number } {
  const now = Date.now();
  const prev = failedAttempts.get(uid) || { count: 0, lockedUntil: 0 };
  const count = prev.count + 1;
  if (count >= MAX_ATTEMPTS) {
    failedAttempts.set(uid, { count, lockedUntil: now + LOCK_DURATION_MS });
    return { locked: true, remaining: 0 };
  }
  failedAttempts.set(uid, { count, lockedUntil: 0 });
  return { locked: false, remaining: MAX_ATTEMPTS - count };
}

export function clearMfaFailures(uid: string): void {
  failedAttempts.delete(uid);
}

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20)); // 160-bit secret recommended by RFC 6238
}

export function formatSecretForDisplay(secret: string): string {
  return secret.replace(/(.{4})/g, '$1 ').trim();
}

export function buildOtpAuthUri(accountEmail: string, secret: string, issuer = 'Night Candy'): string {
  const encIssuer = encodeURIComponent(issuer);
  const encAccount = encodeURIComponent(accountEmail);
  return `otpauth://totp/${encIssuer}:${encAccount}?secret=${secret}&issuer=${encIssuer}&algorithm=SHA1&digits=6&period=30`;
}

function generateHotp(secretBuffer: Buffer, counter: number): string {
  const counterBuffer = Buffer.alloc(8);
  let remaining = counter;
  for (let i = 7; i >= 0; i--) {
    counterBuffer[i] = remaining & 0xff;
    remaining = Math.floor(remaining / 256);
  }
  const hmac = crypto.createHmac('sha1', secretBuffer).update(counterBuffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secretBase32: string, candidate: string, window = 1): boolean {
  const normalized = candidate.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(normalized)) return false;
  const secretBuf = base32Decode(secretBase32);
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const candidateBuf = Buffer.from(normalized, 'utf8');

  for (let offset = -window; offset <= window; offset++) {
    const expected = generateHotp(secretBuf, currentStep + offset);
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (
      expectedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(expectedBuf, candidateBuf)
    ) {
      return true;
    }
  }
  return false;
}

// AES-256-GCM encryption for TOTP secrets stored in PostgreSQL
export function encryptSecret(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
}

export function decryptSecret(encoded: string): string {
  const parts = encoded.split('.');
  if (parts.length !== 3) throw new Error('Invalid encrypted secret format.');
  const [ivB64, tagB64, dataB64] = parts;
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    ENCRYPTION_KEY,
    Buffer.from(ivB64, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

// One-time recovery backup codes (scrypt salted hashes stored in DB)
export function generateBackupCodes(count = 8): { plainCodes: string[]; hashes: string[] } {
  const plainCodes: string[] = [];
  const hashes: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(5).toString('hex').toUpperCase(); // 10 chars
    const code = `${raw.slice(0, 5)}-${raw.slice(5)}`;
    plainCodes.push(code);
    hashes.push(hashBackupCode(code));
  }
  return { plainCodes, hashes };
}

function hashBackupCode(code: string): string {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(normalized, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function consumeBackupCode(
  storedHashesJson: string,
  candidate: string,
): { valid: boolean; remainingHashesJson: string } {
  let hashes: string[] = [];
  try {
    const parsed = JSON.parse(storedHashesJson);
    if (Array.isArray(parsed)) hashes = parsed.filter((h): h is string => typeof h === 'string');
  } catch {
    return { valid: false, remainingHashesJson: storedHashesJson };
  }

  const normalized = candidate.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (normalized.length < 8) {
    return { valid: false, remainingHashesJson: storedHashesJson };
  }

  for (let i = 0; i < hashes.length; i++) {
    const [salt, storedHex] = hashes[i].split(':');
    if (!salt || !storedHex) continue;
    const derived = crypto.scryptSync(normalized, salt, 32);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derived.length === storedBuf.length && crypto.timingSafeEqual(derived, storedBuf)) {
      const remaining = hashes.filter((_, idx) => idx !== i);
      return { valid: true, remainingHashesJson: JSON.stringify(remaining) };
    }
  }
  return { valid: false, remainingHashesJson: storedHashesJson };
}

// Signed short-lived MFA verification token (held strictly in client memory, never localStorage)
const MFA_TOKEN_TTL_SECONDS = 12 * 60 * 60; // 12 hours

export function signMfaSessionToken(uid: string): string {
  const payloadObj = {
    uid,
    exp: Math.floor(Date.now() / 1000) + MFA_TOKEN_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', MFA_TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyMfaSessionToken(token: string | undefined, expectedUid: string): boolean {
  if (!token || !expectedUid) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', MFA_TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const a = Buffer.from(sigB64, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (parsed.uid !== expectedUid) return false;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}
