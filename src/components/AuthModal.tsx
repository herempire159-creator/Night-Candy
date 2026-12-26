import React, { useState } from 'react';
import { ShieldCheck, Smartphone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';

const GoogleLogoIcon: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    signIn,
    userProfile,
    mfaRequired,
    completeMfaVerification,
    navigate,
    isAdmin,
    signOutUser,
    showToast,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [otpCode, setOtpCode] = useState('');
  const [useBackup, setUseBackup] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVerifying(true);
    try {
      const res = await authFetch('/api/auth/mfa/verify', {
        method: 'POST',
        body: JSON.stringify({ code: otpCode.trim(), useBackupCode: useBackup }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid verification code.');
      } else {
        setOtpCode('');
        setUseBackup(false);
        completeMfaVerification(data.mfaToken);
        showToast('Two-factor verification complete.');
      }
    } catch {
      setError('Could not verify code right now. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#24140F]/65 backdrop-blur-[2px]"
        onClick={() => {
          if (!mfaRequired) setAuthModalOpen(false);
        }}
      />
      <div className="relative bg-[#FFFCF8] border border-[#E9DFD3] shadow-2xl max-w-md w-full p-7 sm:p-9 animate-fade-in">
        {!mfaRequired && (
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 p-1.5 text-[#593522] hover:text-[#24140F]"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" showSubtitle={false} />
          <h2 className="font-serif text-2xl sm:text-3xl text-[#24140F] mt-5">
            {mfaRequired
              ? 'Two-Factor Verification'
              : userProfile
                ? 'Your Account'
                : mode === 'signup'
                  ? 'Create Your Account'
                  : 'Welcome Back'}
          </h2>
          <p className="text-sm text-[#593522]/80 mt-2">
            {mfaRequired
              ? `Enter the ${useBackup ? 'one-time recovery code' : '6-digit code from your authenticator app'} for ${userProfile?.email}.`
              : userProfile
                ? `Signed in as ${userProfile.email}`
                : mode === 'signup'
                  ? 'Sign up instantly with your Google or Gmail account to save favorites and track orders.'
                  : 'Sign in with your Google or Gmail account to access your bag, wishlist, and order history.'}
          </p>
        </div>

        {mfaRequired ? (
          <form onSubmit={handleVerifyMfa} className="mt-6 space-y-4">
            <div className="flex items-center justify-center text-[#9A6F40]">
              <Smartphone className="w-6 h-6" strokeWidth={1.6} />
            </div>
            {error && (
              <div className="p-3 bg-[#F8F3EC] border border-[#9E3E30]/50 text-xs text-[#9E3E30] text-center">
                {error}
              </div>
            )}
            <input
              autoFocus
              required
              type="text"
              inputMode={useBackup ? 'text' : 'numeric'}
              autoComplete="one-time-code"
              maxLength={useBackup ? 16 : 6}
              value={otpCode}
              onChange={(e) =>
                setOtpCode(
                  useBackup
                    ? e.target.value.toUpperCase()
                    : e.target.value.replace(/\D/g, '').slice(0, 6),
                )
              }
              placeholder={useBackup ? 'XXXXX-XXXXX' : '000000'}
              className="w-full px-4 py-3 bg-[#FFFCF8] border border-[#E9DFD3] text-center font-mono text-xl tracking-[0.35em] text-[#24140F] focus:outline-none focus:border-[#C69A63]"
            />
            <button
              type="submit"
              disabled={verifying || (!useBackup && otpCode.length !== 6)}
              className="w-full py-3.5 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-50 text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
            >
              {verifying ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setUseBackup((v) => !v);
                  setOtpCode('');
                  setError('');
                }}
                className="text-[#9A6F40] hover:text-[#24140F] underline underline-offset-4"
              >
                {useBackup ? 'Use 6-digit app code' : 'Use recovery backup code'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  setAuthModalOpen(false);
                }}
                className="text-[#593522] hover:text-[#24140F]"
              >
                Sign out
              </button>
            </div>
          </form>
        ) : userProfile ? (
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setAuthModalOpen(false);
                navigate('/account');
              }}
              className="w-full py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14]"
            >
              View Orders &amp; Profile
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  navigate('/admin');
                }}
                className="w-full py-3 bg-[#C69A63] text-[#24140F] text-xs tracking-[0.14em] uppercase font-semibold hover:bg-[#b58952]"
              >
                Open Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setAuthModalOpen(false);
                navigate('/account?tab=security');
              }}
              className="w-full py-2.5 border border-[#E9DFD3] text-xs tracking-[0.12em] uppercase text-[#593522] hover:border-[#C69A63]"
            >
              Security Settings (Optional 2FA)
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOutUser();
                setAuthModalOpen(false);
              }}
              className="w-full py-2.5 border border-[#E9DFD3] text-xs tracking-[0.12em] uppercase text-[#593522] hover:text-[#24140F]"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Sign In / Sign Up Mode Toggle */}
            <div className="grid grid-cols-2 bg-[#F8F3EC] p-1 border border-[#E9DFD3]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 text-xs tracking-[0.12em] uppercase font-medium transition-colors ${
                  mode === 'login'
                    ? 'bg-[#FFFCF8] text-[#24140F] shadow-xs'
                    : 'text-[#593522] hover:text-[#24140F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`py-2 text-xs tracking-[0.12em] uppercase font-medium transition-colors ${
                  mode === 'signup'
                    ? 'bg-[#FFFCF8] text-[#24140F] shadow-xs'
                    : 'text-[#593522] hover:text-[#24140F]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Primary Google / Gmail Button */}
            <button
              type="button"
              onClick={signIn}
              className="w-full py-3.5 px-5 bg-[#FFFFFF] hover:bg-[#F8F3EC] text-[#24140F] border border-[#24140F]/25 hover:border-[#C69A63] text-sm font-medium flex items-center justify-center gap-3 shadow-xs transition-colors"
            >
              <GoogleLogoIcon />
              <span>
                {mode === 'signup'
                  ? 'Sign up with Google (Gmail)'
                  : 'Sign in with Google (Gmail)'}
              </span>
            </button>

            <div className="flex items-start gap-2.5 p-3 bg-[#F8F3EC] border border-[#E9DFD3] text-xs text-[#593522]">
              <ShieldCheck className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
              <span>
                New customers are registered automatically on first Google / Gmail sign-in — no
                separate password required.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
