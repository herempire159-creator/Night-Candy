import React, { useState } from 'react';
import { Check, Copy, KeyRound, ShieldCheck, ShieldOff, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';

interface SetupData {
  qrDataUrl: string;
  manualKey: string;
  issuer: string;
  accountEmail: string;
}

export const AuthenticatorPanel: React.FC = () => {
  const { userProfile, completeMfaVerification, refreshUserProfile, showToast } = useStore();
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [setupCode, setSetupCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [disableMode, setDisableMode] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [disableUseBackup, setDisableUseBackup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [error, setError] = useState('');

  if (!userProfile) return null;

  const startSetup = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await authFetch('/api/auth/mfa/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not start setup.');
      } else {
        setSetupData(data);
        setBackupCodes(null);
      }
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setBusy(false);
    }
  };

  const confirmEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await authFetch('/api/auth/mfa/enable', {
        method: 'POST',
        body: JSON.stringify({ code: setupCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid verification code.');
      } else {
        completeMfaVerification(data.mfaToken);
        setBackupCodes(data.backupCodes || []);
        setSetupData(null);
        setSetupCode('');
        await refreshUserProfile();
        showToast('Google Authenticator connected to your account.');
      }
    } catch {
      setError('Failed to verify code.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await authFetch('/api/auth/mfa/disable', {
        method: 'POST',
        body: JSON.stringify({
          code: disableCode.trim(),
          useBackupCode: disableUseBackup,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not disable Google Authenticator.');
      } else {
        setDisableMode(false);
        setDisableCode('');
        setDisableUseBackup(false);
        await refreshUserProfile();
        showToast('Google Authenticator removed.', 'info');
      }
    } catch {
      setError('Failed to disconnect Google Authenticator.');
    } finally {
      setBusy(false);
    }
  };

  const copyText = async (text: string, type: 'key' | 'codes') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'key') {
        setCopiedKey(true);
        window.setTimeout(() => setCopiedKey(false), 1800);
      } else {
        setCopiedCodes(true);
        window.setTimeout(() => setCopiedCodes(false), 1800);
      }
    } catch {
      showToast('Copy failed — please select and copy manually.', 'error');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-[#F8F3EC] border border-[#E9DFD3] p-6 sm:p-7 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 bg-[#24140F] text-[#C69A63] flex items-center justify-center shrink-0">
              {userProfile.totpEnabled ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <Smartphone className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#24140F]">Google Authenticator (2FA)</h2>
              <p className="text-sm text-[#593522] mt-1">
                {userProfile.totpEnabled
                  ? `Active on ${userProfile.email}. Every new sign-in asks for a 6-digit rotating code from your authenticator app.`
                  : 'Add an extra layer of protection to your Night Candy login using Google Authenticator, Authy, or 1Password.'}
              </p>
              {userProfile.totpEnabled && (
                <p className="text-xs text-[#9A6F40] font-medium mt-2 tabular-nums">
                  Recovery backup codes remaining: {userProfile.backupCodesRemaining ?? 0}
                </p>
              )}
            </div>
          </div>
          <span
            className={`text-[11px] uppercase tracking-[0.12em] font-semibold shrink-0 ${
              userProfile.totpEnabled ? 'text-[#2F6A45]' : 'text-[#593522]/70'
            }`}
          >
            {userProfile.totpEnabled ? 'Connected' : 'Not Connected'}
          </span>
        </div>

        {error && (
          <div className="p-3 bg-[#FFFCF8] border border-[#9E3E30]/50 text-xs text-[#9E3E30]">
            {error}
          </div>
        )}

        {/* Initial setup trigger */}
        {!userProfile.totpEnabled && !setupData && (
          <div className="pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={startSetup}
              className="px-6 py-3 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-60 text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium transition-colors"
            >
              {busy ? 'Generating QR Code...' : 'Connect Google Authenticator'}
            </button>
          </div>
        )}

        {/* Step 1 & 2: QR Scan + Confirm */}
        {setupData && (
          <div className="pt-4 border-t border-[#E9DFD3] grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            <div className="flex flex-col items-center bg-[#FFFCF8] border border-[#E9DFD3] p-4">
              <img
                src={setupData.qrDataUrl}
                alt="Scan this QR code with Google Authenticator"
                className="w-48 h-48 object-contain"
              />
              <span className="text-[11px] text-[#593522]/80 mt-2 text-center">
                Scan in Google Authenticator app
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] font-semibold text-[#24140F]">
                  1. Or Enter Key Manually
                </p>
                <div className="mt-1.5 flex items-center gap-2 bg-[#FFFCF8] border border-[#E9DFD3] px-3 py-2">
                  <code className="text-xs font-mono tracking-wider text-[#24140F] flex-1 break-all">
                    {setupData.manualKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(setupData.manualKey.replace(/\s+/g, ''), 'key')}
                    className="p-1 text-[#593522] hover:text-[#24140F]"
                    aria-label="Copy setup key"
                  >
                    {copiedKey ? <Check className="w-4 h-4 text-[#2F6A45]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <form onSubmit={confirmEnable} className="space-y-3">
                <div>
                  <label
                    htmlFor="mfa-setup-code"
                    className="block text-xs uppercase tracking-[0.1em] font-semibold text-[#24140F]"
                  >
                    2. Enter 6-Digit Code
                  </label>
                  <input
                    id="mfa-setup-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={setupCode}
                    onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="mt-1.5 w-full px-4 py-2.5 bg-[#FFFCF8] border border-[#E9DFD3] text-center font-mono text-lg tracking-[0.4em] text-[#24140F] focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy || setupCode.length !== 6}
                    className="flex-1 py-2.5 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-50 text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
                  >
                    {busy ? 'Verifying...' : 'Activate 2FA'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSetupData(null);
                      setSetupCode('');
                      setError('');
                    }}
                    className="px-4 py-2.5 border border-[#E9DFD3] text-xs uppercase text-[#593522]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* One-time Recovery Backup Codes */}
        {backupCodes && backupCodes.length > 0 && (
          <div className="p-5 bg-[#FFFCF8] border border-[#C69A63] space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-[#24140F] font-semibold text-sm">
                <KeyRound className="w-4 h-4 text-[#9A6F40]" />
                Save Your Recovery Backup Codes
              </div>
              <button
                type="button"
                onClick={() => copyText(backupCodes.join('\n'), 'codes')}
                className="inline-flex items-center gap-1 text-xs text-[#9A6F40] hover:text-[#24140F] font-medium"
              >
                {copiedCodes ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCodes ? 'Copied' : 'Copy All'}
              </button>
            </div>
            <p className="text-xs text-[#593522]">
              Each code can be used once if you lose access to your phone. Store these safely — they
              will not be shown again.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {backupCodes.map((code) => (
                <code
                  key={code}
                  className="px-2 py-1.5 bg-[#F8F3EC] border border-[#E9DFD3] text-center text-xs font-mono text-[#24140F] tabular-nums"
                >
                  {code}
                </code>
              ))}
            </div>
          </div>
        )}

        {/* Disable control when enabled */}
        {userProfile.totpEnabled && !disableMode && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setDisableMode(true);
                setError('');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#9E3E30]/50 text-[#9E3E30] hover:bg-[#9E3E30] hover:text-[#FFFCF8] text-xs tracking-[0.12em] uppercase font-medium transition-colors"
            >
              <ShieldOff className="w-3.5 h-3.5" />
              Disconnect Google Authenticator
            </button>
          </div>
        )}

        {userProfile.totpEnabled && disableMode && (
          <form onSubmit={confirmDisable} className="pt-4 border-t border-[#E9DFD3] space-y-3 max-w-sm">
            <p className="text-xs text-[#593522]">
              Confirm your {disableUseBackup ? 'recovery backup code' : '6-digit Google Authenticator code'} to turn off two-factor protection:
            </p>
            <input
              type="text"
              required
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value)}
              placeholder={disableUseBackup ? 'XXXXX-XXXXX' : '000000'}
              className="w-full px-3.5 py-2.5 bg-[#FFFCF8] border border-[#E9DFD3] font-mono text-sm tracking-widest text-center focus:outline-none focus:border-[#C69A63]"
            />
            <button
              type="button"
              onClick={() => {
                setDisableUseBackup((v) => !v);
                setDisableCode('');
              }}
              className="text-xs text-[#9A6F40] hover:underline"
            >
              {disableUseBackup ? 'Use 6-digit authenticator code instead' : 'Use a recovery backup code instead'}
            </button>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 bg-[#9E3E30] text-[#FFFCF8] text-xs tracking-[0.12em] uppercase font-medium"
              >
                {busy ? 'Disconnecting...' : 'Confirm Disconnect'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDisableMode(false);
                  setDisableCode('');
                  setError('');
                }}
                className="px-4 py-2.5 border border-[#E9DFD3] text-xs uppercase text-[#593522]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
