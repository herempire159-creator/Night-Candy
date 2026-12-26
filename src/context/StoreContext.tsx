import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import type {
  CartItemDTO,
  ProductDTO,
  UserProfileDTO,
} from '../shared/types.ts';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppliedCoupon {
  code: string;
  discountType: string;
  discountValue: number;
  discountCents: number;
}

interface StoreContextValue {
  // Navigation (clean client-side SPA routing with URL sync)
  route: string;
  navigate: (path: string) => void;

  // Auth
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfileDTO | null;
  authLoading: boolean;
  isAdmin: boolean;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;

  // Cart
  cart: CartItemDTO[];
  cartCount: number;
  cartSubtotalCents: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: ProductDTO, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;

  // Coupon
  appliedCoupon: AppliedCoupon | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;

  // Wishlist
  wishlistIds: number[];
  toggleWishlist: (productId: number, productName?: string) => void;
  isWishlisted: (productId: number) => boolean;

  // Recently viewed
  recentlyViewedIds: number[];
  recordRecentlyViewed: (productId: number) => void;

  // Overlays
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  quickViewProduct: ProductDTO | null;
  setQuickViewProduct: (product: ProductDTO | null) => void;

  // Toast
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const CART_STORAGE_KEY = 'chocoluxe_cart_v1';
const WISHLIST_STORAGE_KEY = 'chocoluxe_wishlist_v1';
const RECENT_STORAGE_KEY = 'chocoluxe_recent_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [cart, setCart] = useState<CartItemDTO[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    setCartDrawerOpen(false);
    setSearchModalOpen(false);
    setQuickViewProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist guest cart & wishlist
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore
    }
  }, [recentlyViewedIds]);

  // Listen to Firebase Auth state & sync DB profile/cart/wishlist
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const [meRes, cartRes, wishRes] = await Promise.all([
            authFetch('/api/auth/me'),
            authFetch('/api/cart'),
            authFetch('/api/wishlist'),
          ]);
          if (meRes.ok) {
            const meData = await meRes.json();
            setUserProfile(meData.user);
          }
          if (cartRes.ok) {
            const dbCartData = await cartRes.json();
            const dbItems: CartItemDTO[] = dbCartData.items || [];
            setCart((localItems) => {
              if (localItems.length === 0) return dbItems;
              const merged = new Map<number, CartItemDTO>();
              for (const item of dbItems) merged.set(item.productId, item);
              for (const item of localItems) merged.set(item.productId, item);
              return Array.from(merged.values());
            });
          }
          if (wishRes.ok) {
            const wishData = await wishRes.json();
            const dbIds: number[] = wishData.productIds || [];
            setWishlistIds((localIds) => Array.from(new Set([...dbIds, ...localIds])));
          }
        } catch (err) {
          console.error('Failed to sync account data:', err);
        }
      } else {
        setUserProfile(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Push cart changes to PostgreSQL when signed in
  const syncCartToServer = useCallback(async (items: CartItemDTO[]) => {
    if (!auth.currentUser) return;
    try {
      await authFetch('/api/cart/sync', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
    } catch {
      // keep local copy smoothly
    }
  }, []);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
      showToast('Welcome back to Night Candy.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google sign-in. Please try again.', 'error');
      }
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await logOut();
    setUserProfile(null);
    showToast('You have been signed out.', 'info');
    if (route.startsWith('/admin') || route.startsWith('/account')) {
      navigate('/');
    }
  }, [navigate, route, showToast]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalCents = cart.reduce(
    (acc, item) => acc + item.product.priceCents * item.quantity,
    0,
  );

  const addToCart = useCallback(
    (product: ProductDTO, quantity = 1, openDrawer = true) => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id);
        let next: CartItemDTO[];
        if (idx >= 0) {
          next = prev.map((i, k) =>
            k === idx
              ? { ...i, quantity: Math.min(product.stockQuantity || 50, i.quantity + quantity) }
              : i,
          );
        } else {
          next = [...prev, { productId: product.id, quantity, product }];
        }
        void syncCartToServer(next);
        return next;
      });
      showToast(`Added ${product.name} to your bag.`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [showToast, syncCartToServer],
  );

  const updateCartQuantity = useCallback(
    (productId: number, quantity: number) => {
      setCart((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((i) => i.productId !== productId)
            : prev.map((i) =>
                i.productId === productId
                  ? { ...i, quantity: Math.min(i.product.stockQuantity || 50, quantity) }
                  : i,
              );
        void syncCartToServer(next);
        return next;
      });
    },
    [syncCartToServer],
  );

  const removeFromCart = useCallback(
    (productId: number) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.productId !== productId);
        void syncCartToServer(next);
        return next;
      });
      showToast('Item removed from bag.', 'info');
    },
    [showToast, syncCartToServer],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    void syncCartToServer([]);
  }, [syncCartToServer]);

  const applyCoupon = useCallback(
    async (code: string): Promise<boolean> => {
      try {
        const res = await fetch('/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, subtotalCents: cartSubtotalCents }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Invalid coupon code.', 'error');
          return false;
        }
        setAppliedCoupon(data.coupon);
        showToast(`Code ${data.coupon.code} applied!`);
        return true;
      } catch {
        showToast('Unable to verify coupon right now.', 'error');
        return false;
      }
    },
    [cartSubtotalCents, showToast],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  // Recompute discount when cart subtotal changes
  useEffect(() => {
    if (!appliedCoupon) return;
    const discountCents =
      appliedCoupon.discountType === 'percent'
        ? Math.round((cartSubtotalCents * appliedCoupon.discountValue) / 100)
        : Math.min(appliedCoupon.discountValue, cartSubtotalCents);
    if (discountCents !== appliedCoupon.discountCents) {
      setAppliedCoupon((prev) => (prev ? { ...prev, discountCents } : null));
    }
  }, [cartSubtotalCents, appliedCoupon]);

  const toggleWishlist = useCallback(
    async (productId: number, productName?: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
      showToast(
        exists
          ? `Removed${productName ? ` ${productName}` : ''} from wishlist.`
          : `Saved${productName ? ` ${productName}` : ''} to wishlist.`,
        exists ? 'info' : 'success',
      );
      if (auth.currentUser) {
        try {
          await authFetch('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ productId }),
          });
        } catch {
          // keep local optimistic toggle
        }
      }
    },
    [showToast, wishlistIds],
  );

  const isWishlisted = useCallback((productId: number) => wishlistIds.includes(productId), [wishlistIds]);

  const recordRecentlyViewed = useCallback((productId: number) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        firebaseUser,
        userProfile,
        authLoading,
        isAdmin: userProfile?.role === 'admin',
        signIn,
        signOutUser,
        authModalOpen,
        setAuthModalOpen,
        cart,
        cartCount,
        cartSubtotalCents,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        recentlyViewedIds,
        recordRecentlyViewed,
        searchModalOpen,
        setSearchModalOpen,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
      }}
    >
      {children}
      {/* Subtle toast stack */}
      <div
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-in px-4 py-3 text-sm font-medium shadow-lg border flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-[#9E3E30] text-[#FFFCF8] border-[#823024]'
                : toast.type === 'info'
                  ? 'bg-[#321B14] text-[#F8F3EC] border-[#593522]'
                  : 'bg-[#24140F] text-[#FFFCF8] border-[#C69A63]/60'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                toast.type === 'error' ? 'bg-[#FFFCF8]' : 'bg-[#C69A63]'
              }`}
              aria-hidden="true"
            />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
