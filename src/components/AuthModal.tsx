import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { useStore } from '../context/StoreContext.tsx';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signIn, userProfile, navigate, isAdmin, signOutUser } =
    useStore();

  if (!authModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#24140F]/65 backdrop-blur-[2px]"
        onClick={() => setAuthModalOpen(false)}
      />
      <div className="relative bg-[#FFFCF8] border border-[#E9DFD3] shadow-2xl max-w-md w-full p-7 sm:p-9 animate-fade-in">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-1.5 text-[#593522] hover:text-[#24140F]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" showSubtitle={false} />
          <h2 className="font-serif text-2xl sm:text-3xl text-[#24140F] mt-5">
            {userProfile ? 'Your Account' : 'Welcome to Night Candy'}
          </h2>
          <p className="text-sm text-[#593522]/80 mt-2">
            {userProfile
              ? `Signed in as ${userProfile.email}`
              : 'Sign in to sync your shopping bag, save wishlist favorites, review purchases, and view order history.'}
          </p>
        </div>

        {userProfile ? (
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
          <div className="mt-7 space-y-4">
            <button
              type="button"
              onClick={signIn}
              className="w-full py-3.5 px-4 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFFCF8"
                  d="M21.8 10.2h-9.6v3.9h5.5c-.2 1.3-1.5 3.7-5.5 3.7-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C17 3.1 14.8 2.2 12.2 2.2 6.8 2.2 2.4 6.6 2.4 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.7-.1-1.3-.2-2z"
                />
              </svg>
              Continue with Google
            </button>
            <div className="flex items-start gap-2.5 p-3 bg-[#F8F3EC] border border-[#E9DFD3] text-xs text-[#593522]">
              <ShieldCheck className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
              <span>
                Secured with Google authentication. Additional email/password providers can be
                enabled in Firebase Console.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
