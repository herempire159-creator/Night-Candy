import React, { useEffect, useState } from 'react';
import { Heart, Package, Search, Shield, ShieldCheck, User } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { AuthenticatorPanel } from '../components/AuthenticatorPanel.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { formatPrice, type OrderDTO, type ProductDTO } from '../shared/types.ts';

export const AccountPage: React.FC = () => {
  const {
    userProfile,
    signOutUser,
    setAuthModalOpen,
    isAdmin,
    navigate,
    route,
    wishlistIds,
    showToast,
  } = useStore();

  const urlTab = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get('tab');
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'track' | 'security'>(
    urlTab === 'security' ? 'security' : urlTab === 'wishlist' ? 'wishlist' : urlTab === 'track' ? 'track' : 'orders',
  );
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductDTO[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderDTO | null>(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    const nextTab = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get('tab');
    if (nextTab === 'security' || nextTab === 'wishlist' || nextTab === 'track' || nextTab === 'orders') {
      setTab(nextTab);
    }
  }, [route]);

  useEffect(() => {
    if (!userProfile) return;
    setLoadingOrders(true);
    authFetch('/api/orders/mine')
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => {
        setOrders(d.orders || []);
        setLoadingOrders(false);
      })
      .catch(() => setLoadingOrders(false));
  }, [userProfile]);

  useEffect(() => {
    if (wishlistIds.length === 0) {
      setWishlistProducts([]);
      return;
    }
    fetch('/api/products?sort=popularity')
      .then((r) => r.json())
      .then((d) => {
        const all: ProductDTO[] = d.products || [];
        setWishlistProducts(all.filter((p) => wishlistIds.includes(p.id)));
      })
      .catch(() => {});
  }, [wishlistIds]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    if (!trackCode.trim()) return;
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(trackCode.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || 'Order not found.');
        return;
      }
      setTrackedOrder(data.order);
      showToast('Order located.');
    } catch {
      setTrackError('Could not look up order right now.');
    }
  };

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh] py-12 px-5 lg:px-10">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E9DFD3]">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
              Member Portal
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#24140F] mt-1">
              {userProfile ? `Welcome, ${userProfile.displayName || 'Guest'}` : 'My Account'}
            </h1>
            {userProfile && (
              <p className="text-sm text-[#593522] mt-1">{userProfile.email}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C69A63] text-[#24140F] text-xs tracking-[0.14em] uppercase font-semibold"
              >
                <Shield className="w-4 h-4" />
                Admin Dashboard
              </button>
            )}
            {userProfile ? (
              <button
                type="button"
                onClick={signOutUser}
                className="px-5 py-2.5 border border-[#E9DFD3] text-xs tracking-[0.12em] uppercase text-[#593522] hover:border-[#24140F]"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
              >
                <User className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-6 border-b border-[#E9DFD3] overflow-x-auto">
          {[
            { key: 'orders', label: 'Order History', icon: Package },
            { key: 'wishlist', label: `Wishlist (${wishlistIds.length})`, icon: Heart },
            { key: 'track', label: 'Track Order', icon: Search },
            { key: 'security', label: 'Security (2FA)', icon: ShieldCheck },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as typeof tab)}
              className={`inline-flex items-center gap-2 px-5 py-3 text-xs tracking-[0.12em] uppercase font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === key
                  ? 'border-[#C69A63] text-[#24140F]'
                  : 'border-transparent text-[#593522] hover:text-[#24140F]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="py-8">
          {tab === 'orders' && (
            <div>
              {!userProfile ? (
                <div className="py-16 text-center bg-[#F8F3EC]/60 border border-[#E9DFD3]">
                  <h2 className="font-serif text-2xl text-[#24140F]">Sign In to View Orders</h2>
                  <p className="text-sm text-[#593522] mt-2">
                    Access your past orders, saved shipping details, and wishlist.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="mt-5 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
                  >
                    Sign In with Google
                  </button>
                </div>
              ) : loadingOrders ? (
                <div className="space-y-4">
                  <div className="h-24 bg-[#F8F3EC] animate-pulse" />
                  <div className="h-24 bg-[#F8F3EC] animate-pulse" />
                </div>
              ) : orders.length === 0 ? (
                <div className="py-16 text-center bg-[#F8F3EC]/60 border border-[#E9DFD3]">
                  <h2 className="font-serif text-2xl text-[#24140F]">No Orders Yet</h2>
                  <p className="text-sm text-[#593522] mt-2">
                    When you place an order, it will appear here with tracking details.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/shop')}
                    className="mt-5 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((ord) => (
                    <div key={ord.id} className="border border-[#E9DFD3] bg-[#FFFCF8] p-6">
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E9DFD3]">
                        <div>
                          <div className="font-serif text-xl text-[#24140F]">
                            Order #{ord.orderNumber}
                          </div>
                          <div className="text-xs text-[#593522]/75">
                            {new Date(ord.createdAt).toLocaleDateString()} · Status:{' '}
                            <strong className="capitalize text-[#24140F]">{ord.orderStatus}</strong>{' '}
                            · Payment: {ord.paymentStatus.replace(/_/g, ' ')}
                          </div>
                        </div>
                        <div className="text-lg font-bold text-[#24140F] tabular-nums">
                          {formatPrice(ord.totalCents)}
                        </div>
                      </div>
                      <div className="pt-4 space-y-2 text-sm text-[#593522]">
                        {ord.items?.map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <span>
                              {item.productName} × {item.quantity}
                            </span>
                            <span className="tabular-nums">
                              {formatPrice(item.unitPriceCents * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <div className="py-16 text-center bg-[#F8F3EC]/60 border border-[#E9DFD3]">
                  <h2 className="font-serif text-2xl text-[#24140F]">Your Wishlist is Empty</h2>
                  <p className="text-sm text-[#593522] mt-2">
                    Tap the heart icon on any Night Candy item to save it for later.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/shop')}
                    className="mt-5 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'track' && (
            <div className="max-w-lg space-y-6">
              <form onSubmit={handleTrack} className="flex gap-2">
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="Enter order number (e.g. NC-1001)"
                  className="flex-1 px-4 py-3 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
                >
                  Track
                </button>
              </form>
              {trackError && <p className="text-sm text-[#9E3E30]">{trackError}</p>}
              {trackedOrder && (
                <div className="p-6 bg-[#F8F3EC] border border-[#C69A63] space-y-3">
                  <div className="font-serif text-2xl text-[#24140F]">
                    Order #{trackedOrder.orderNumber}
                  </div>
                  <p className="text-sm text-[#593522]">
                    Fulfillment Status:{' '}
                    <strong className="uppercase text-[#24140F]">
                      {trackedOrder.orderStatus}
                    </strong>
                  </p>
                  <p className="text-sm text-[#593522]">
                    Destination: {trackedOrder.shippingCity}, {trackedOrder.shippingCountry}
                  </p>
                  <p className="text-sm font-bold text-[#24140F] tabular-nums">
                    Total: {formatPrice(trackedOrder.totalCents)}
                  </p>
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div>
              {!userProfile ? (
                <div className="py-16 text-center bg-[#F8F3EC]/60 border border-[#E9DFD3]">
                  <h2 className="font-serif text-2xl text-[#24140F]">Sign In to Manage Security</h2>
                  <p className="text-sm text-[#593522] mt-2">
                    Sign in with Google first, then connect Google Authenticator to protect your
                    account with rotating 6-digit codes.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="mt-5 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
                  >
                    Sign In with Google
                  </button>
                </div>
              ) : (
                <AuthenticatorPanel />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
