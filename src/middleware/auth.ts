import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifyMfaSessionToken } from '../lib/totp.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface SafeDbUser {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: string;
  totpEnabled: boolean;
  totpVerifiedAt: Date | null;
  backupCodesRemaining: number;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: SafeDbUser;
  mfaVerified?: boolean;
}

const BOOTSTRAP_ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || 'herempire159@gmail.com').toLowerCase();

function toSafeDbUser(row: typeof users.$inferSelect): SafeDbUser {
  let backupCodesRemaining = 0;
  try {
    const parsed = JSON.parse(row.backupCodesHashJson);
    if (Array.isArray(parsed)) backupCodesRemaining = parsed.length;
  } catch {
    backupCodesRemaining = 0;
  }
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    displayName: row.displayName,
    photoUrl: row.photoUrl,
    role: row.role,
    totpEnabled: row.totpEnabled,
    totpVerifiedAt: row.totpVerifiedAt,
    backupCodesRemaining,
  };
}

export async function getOrCreateDbUser(decoded: DecodedIdToken): Promise<SafeDbUser> {
  const email = (decoded.email ?? '').toLowerCase();
  const displayName = decoded.name ?? email.split('@')[0] ?? 'Customer';
  const photoUrl = decoded.picture ?? '';
  const initialRole = email === BOOTSTRAP_ADMIN_EMAIL ? 'admin' : 'customer';

  const existing = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
  if (existing.length > 0) {
    const current = existing[0];
    const nextRole =
      email === BOOTSTRAP_ADMIN_EMAIL && current.role !== 'admin' ? 'admin' : current.role;
    const [updated] = await db
      .update(users)
      .set({
        email: email || current.email,
        displayName: displayName || current.displayName,
        photoUrl: photoUrl || current.photoUrl,
        role: nextRole,
      })
      .where(eq(users.id, current.id))
      .returning();
    return toSafeDbUser(updated);
  }

  const [created] = await db
    .insert(users)
    .values({
      uid: decoded.uid,
      email,
      displayName,
      photoUrl,
      role: initialRole,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        displayName,
        photoUrl,
      },
    })
    .returning();
  return toSafeDbUser(created);
}

function checkMfaHeader(req: AuthRequest): boolean {
  const raw = req.headers['x-mfa-token'];
  const token = typeof raw === 'string' ? raw.trim() : undefined;
  if (!req.dbUser) return false;
  if (!req.dbUser.totpEnabled) return true;
  return verifyMfaSessionToken(token, req.dbUser.uid);
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await getOrCreateDbUser(decoded);
    req.mfaVerified = checkMfaHeader(req);
  } catch {
    // Proceed unauthenticated for optional routes
  }
  next();
};

// Verifies Firebase ID token only (used by /api/auth/me and /api/auth/mfa/* endpoints)
export const requireFirebaseAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token is missing.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await getOrCreateDbUser(decoded);
    req.mfaVerified = checkMfaHeader(req);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Your session expired. Please sign in again.' });
  }
};

// Enforces both Firebase ID token AND Google Authenticator verification when enabled
export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireFirebaseAuth(req, res, () => {
    if (req.dbUser?.totpEnabled && !req.mfaVerified) {
      res.status(403).json({
        error: 'MFA_REQUIRED',
        message: 'Please enter your Google Authenticator code to continue.',
      });
      return;
    }
    next();
  });
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    next();
  });
};
