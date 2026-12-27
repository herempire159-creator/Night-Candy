import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from './SafeImage.tsx';
import { formatPrice } from '../shared/types.ts';

const FREE_SHIPPING_THRESHOLD = 99900;

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotalCents,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  if (!cartDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotalCents);
  const progressPct = Math.min(100, (cartSubtotalCents / FREE_SHIPPING_THRESHOLD) * 100);
  const discountCents = appliedCoupon?.discountCents ?? 0;
  const shippingCents = cartSubtotalCents >= FREE_SHIPPING_THRESHOLD || cart.length === 0 ? 0 : 7900;
  const totalCents = Math.max(0, cartSubtotalCents - discountCents + shippingCents);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    const ok = await applyCoupon(couponInput.trim());
    setApplying(false);
    if (ok) setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="absolute inset-0 bg-[#24140F]/55 backdrop-blur-[2px]"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside
        className="relative w-full max-w-md bg-[#FFFCF8] h-full shadow-2xl border-l border-[#E9DFD3] flex flex-col animate-fade-in"
        aria-label="Shopping Bag"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E9DFD3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#593522]" strokeWidth={1.6} />
            <h2 className="font-serif text-xl font-medium text-[#24140F]">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 text-[#593522] hover:text-[#24140F] transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-[#F8F3EC] border-b border-[#E9DFD3]">
          <p className="text-[12px] text-[#321B14] font-medium">
            {remainingForFreeShipping === 0
              ? 'You unlocked complimentary shipping.'
              : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary shipping.`}
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#E9DFD3] overflow-hidden">
            <div
              className="h-full bg-[#C69A63] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 bg-[#F8F3EC] border border-[#E9DFD3] flex items-center justify-center text-[#9A6F40] mb-4">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.4} />
              </div>
              <h3 className="font-serif text-xl text-[#24140F]">Your bag is empty</h3>
              <p className="text-sm text-[#593522]/80 mt-2 max-w-[260px]">
                Explore Night Bites, Night Care, Night Play, Night Desire, and curated Night Boxes.
              </p>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="mt-6 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-4 pb-5 border-b border-[#E9DFD3]/70 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="w-20 h-20 bg-[#F8F3EC] shrink-0 overflow-hidden border border-[#E9DFD3]/60"
                >
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="text-left text-sm font-semibold text-[#24140F] hover:text-[#9A6F40] truncate"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#593522]/60 hover:text-[#9E3E30] p-0.5 shrink-0"
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>
                  <p className="text-xs text-[#593522]/75 mt-0.5">
                    {product.subtitle || product.weight}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E9DFD3] bg-[#FFFCF8]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#24140F] hover:bg-[#F8F3EC]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#24140F] hover:bg-[#F8F3EC]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#24140F] tabular-nums">
                      {formatPrice(product.priceCents * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E9DFD3] bg-[#F8F3EC]/70 space-y-4">
            {/* Discount Code */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3 py-2 bg-[#FFFCF8] border border-[#C69A63]/60 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#24140F]">
                  <Tag className="w-3.5 h-3.5 text-[#9A6F40]" />
                  {appliedCoupon.code} applied (-{formatPrice(discountCents)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[#593522] hover:text-[#9E3E30] font-medium"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Discount code (e.g. NIGHT10)"
                  className="flex-1 px-3 py-2 text-xs bg-[#FFFCF8] border border-[#E9DFD3] focus:outline-none focus:border-[#C69A63] placeholder:text-[#593522]/50"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="px-4 py-2 bg-[#321B14] text-[#FFFCF8] text-[11px] tracking-[0.12em] uppercase font-medium hover:bg-[#24140F] disabled:opacity-60 transition-colors"
                >
                  Apply
                </button>
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#593522]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(cartSubtotalCents)}</span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-[#9A6F40] font-medium">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatPrice(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#593522]">
                <span>Estimated Shipping</span>
                <span className="tabular-nums">
                  {shippingCents === 0 ? 'Free' : formatPrice(shippingCents)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E9DFD3] text-base font-bold text-[#24140F]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(totalCents)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-xs tracking-[0.16em] uppercase font-medium transition-colors"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="w-full py-2.5 text-xs tracking-[0.12em] uppercase text-[#593522] hover:text-[#24140F] font-medium transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
