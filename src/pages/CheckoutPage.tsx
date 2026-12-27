import React, { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, Tag, Truck } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { formatPrice, type OrderDTO } from '../shared/types.ts';

const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Standard Discreet Shipping (3–5 days)', priceFreeOver999: 7900 },
  { id: 'express', label: 'Express Discreet Delivery (1–2 days)', price: 14900 },
  { id: 'chilled_next_day', label: 'Priority Insulated Express', price: 24900 },
] as const;

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotalCents,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    clearCart,
    userProfile,
    navigate,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(userProfile?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingState, setShippingState] = useState('');
  const [shippingPostal, setShippingPostal] = useState('');
  const [shippingCountry, setShippingCountry] = useState('India');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'chilled_next_day'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'stripe_pending' | 'cod'>('stripe_pending');
  const [giftNote, setGiftNote] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDTO | null>(null);
  const [orderNotice, setOrderNotice] = useState('');

  const shippingCents =
    deliveryMethod === 'standard'
      ? cartSubtotalCents >= 99900
        ? 0
        : 7900
      : deliveryMethod === 'express'
        ? 14900
        : 24900;
  const discountCents = appliedCoupon?.discountCents ?? 0;
  const totalCents = Math.max(0, cartSubtotalCents - discountCents + shippingCents);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const payload = {
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingCity,
        shippingState,
        shippingPostal,
        shippingCountry,
        deliveryMethod,
        paymentMethod,
        couponCode: appliedCoupon?.code || null,
        giftNote,
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };
      const res = await authFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not place order.', 'error');
        return;
      }
      setConfirmedOrder(data.order);
      setOrderNotice(data.notice || '');
      clearCart();
      showToast(`Order ${data.order.orderNumber} recorded!`);
    } catch {
      showToast('Failed to submit order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#FFFCF8] min-h-[75vh] py-16 px-5 lg:px-10">
        <div className="max-w-2xl mx-auto bg-[#F8F3EC] border border-[#C69A63] p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#24140F]">
            <CheckCircle2 className="w-8 h-8 text-[#9A6F40] shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6F40] font-semibold">
                Order Confirmed
              </p>
              <h1 className="font-serif text-3xl font-medium">
                Order #{confirmedOrder.orderNumber}
              </h1>
            </div>
          </div>

          {orderNotice && (
            <div className="p-4 bg-[#FFFCF8] border border-[#E9DFD3] text-xs leading-relaxed text-[#593522]">
              <strong className="text-[#24140F]">Payment Status: </strong>
              {orderNotice}
            </div>
          )}

          <div className="border-t border-[#E9DFD3] pt-4 space-y-3">
            {confirmedOrder.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-12 object-cover border border-[#E9DFD3]"
                  />
                  <div>
                    <div className="font-medium text-[#24140F]">{item.productName}</div>
                    <div className="text-xs text-[#593522]/75">Qty: {item.quantity}</div>
                  </div>
                </div>
                <span className="font-semibold tabular-nums">
                  {formatPrice(item.unitPriceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E9DFD3] pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#593522]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(confirmedOrder.subtotalCents)}</span>
            </div>
            {confirmedOrder.discountCents > 0 && (
              <div className="flex justify-between text-[#9A6F40]">
                <span>Discount ({confirmedOrder.couponCode})</span>
                <span className="tabular-nums">-{formatPrice(confirmedOrder.discountCents)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#593522]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {confirmedOrder.shippingCents === 0 ? 'Free' : formatPrice(confirmedOrder.shippingCents)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#24140F] pt-2 border-t border-[#E9DFD3]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(confirmedOrder.totalCents)}</span>
            </div>
          </div>

          <div className="text-xs text-[#593522] bg-[#FFFCF8] p-4 border border-[#E9DFD3]">
            <p className="font-semibold text-[#24140F] mb-1">Shipping To</p>
            <p>{confirmedOrder.customerName}</p>
            <p>
              {confirmedOrder.shippingAddress}, {confirmedOrder.shippingCity},{' '}
              {confirmedOrder.shippingState} {confirmedOrder.shippingPostal}
            </p>
            <p>{confirmedOrder.shippingCountry}</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-7 py-3 border border-[#24140F] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium"
            >
              Track Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-[#FFFCF8] min-h-[70vh] flex flex-col items-center justify-center px-5 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#24140F]">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-[#593522] mt-2 max-w-sm">
          Add Night Bites, wellness essentials, couple games, or Night Boxes before proceeding to
          checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-8 py-3.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh] py-10 lg:py-14 px-5 lg:px-10">
      <div className="max-w-[1280px] mx-auto">
        <div className="mb-8">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
            Secure Checkout
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F] mt-1">
            Complete Your Order
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Details */}
          <div className="lg:col-span-7 space-y-8">
            {/* Customer */}
            <div className="border border-[#E9DFD3] p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#24140F]">1. Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="border border-[#E9DFD3] p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#24140F]">2. Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Street Address *
                  </label>
                  <input
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    State / Region
                  </label>
                  <input
                    value={shippingState}
                    onChange={(e) => setShippingState(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Postal Code *
                  </label>
                  <input
                    required
                    value={shippingPostal}
                    onChange={(e) => setShippingPostal(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                    Country
                  </label>
                  <input
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1">
                  Complimentary Gift Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Write a personal note to include on our embossed card..."
                  className="w-full px-3.5 py-2.5 border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                />
              </div>
            </div>

            {/* Delivery */}
            <div className="border border-[#E9DFD3] p-6 space-y-3">
              <h2 className="font-serif text-xl text-[#24140F]">3. Delivery Method</h2>
              {DELIVERY_OPTIONS.map((opt) => {
                const cost =
                  'priceFreeOver999' in opt
                    ? cartSubtotalCents >= 99900
                      ? 0
                      : opt.priceFreeOver999
                    : opt.price;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between p-3.5 border cursor-pointer transition-colors ${
                      deliveryMethod === opt.id
                        ? 'border-[#C69A63] bg-[#F8F3EC]'
                        : 'border-[#E9DFD3] hover:bg-[#F8F3EC]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-sm text-[#24140F]">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMethod === opt.id}
                        onChange={() => setDeliveryMethod(opt.id)}
                        className="accent-[#24140F]"
                      />
                      <Truck className="w-4 h-4 text-[#9A6F40]" />
                      <span>{opt.label}</span>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {cost === 0 ? 'Free' : formatPrice(cost)}
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Payment */}
            <div className="border border-[#E9DFD3] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#24140F]">4. Payment Selection</h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#593522]">
                  <Lock className="w-3.5 h-3.5 text-[#9A6F40]" /> Encrypted
                </span>
              </div>

              <label
                className={`block p-4 border cursor-pointer ${
                  paymentMethod === 'stripe_pending'
                    ? 'border-[#C69A63] bg-[#F8F3EC]'
                    : 'border-[#E9DFD3]'
                }`}
              >
                <div className="flex items-center gap-3 text-sm font-medium text-[#24140F]">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'stripe_pending'}
                    onChange={() => setPaymentMethod('stripe_pending')}
                    className="accent-[#24140F]"
                  />
                  Online Payment Provider (Stripe Checkout Setup Mode)
                </div>
                <p className="mt-1.5 pl-6 text-xs text-[#593522]/85 leading-relaxed">
                  No credit card numbers are collected or stored on this site. When live Stripe
                  credentials are not configured, orders are recorded as demo orders without
                  charging any card.
                </p>
              </label>

              <label
                className={`block p-4 border cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-[#C69A63] bg-[#F8F3EC]'
                    : 'border-[#E9DFD3]'
                }`}
              >
                <div className="flex items-center gap-3 text-sm font-medium text-[#24140F]">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-[#24140F]"
                  />
                  Cash on Delivery / Pay on Receipt
                </div>
                <p className="mt-1.5 pl-6 text-xs text-[#593522]/85">
                  Reserve your order now and settle upon delivery verification.
                </p>
              </label>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32 bg-[#F8F3EC] border border-[#E9DFD3] p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl text-[#24140F]">Order Summary</h2>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-14 h-14 object-cover border border-[#E9DFD3] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[#24140F] truncate">{product.name}</p>
                        <p className="text-xs text-[#593522]/75 tabular-nums">Qty: {quantity}</p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums shrink-0">
                      {formatPrice(product.priceCents * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="pt-3 border-t border-[#E9DFD3]">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs bg-[#FFFCF8] border border-[#C69A63] px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5 text-[#9A6F40]" />
                      {appliedCoupon.code} (-{formatPrice(discountCents)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#593522] hover:text-[#9E3E30]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. NIGHT10)"
                      className="flex-1 px-3 py-2 bg-[#FFFCF8] border border-[#E9DFD3] text-xs focus:outline-none focus:border-[#C69A63]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await applyCoupon(couponInput);
                        if (ok) setCouponInput('');
                      }}
                      className="px-4 py-2 bg-[#321B14] text-[#FFFCF8] text-[11px] uppercase tracking-[0.12em]"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm pt-3 border-t border-[#E9DFD3]">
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
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {shippingCents === 0 ? 'Free' : formatPrice(shippingCents)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#24140F] pt-3 border-t border-[#E9DFD3]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(totalCents)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-60 text-[#FFFCF8] text-xs tracking-[0.16em] uppercase font-medium transition-colors"
              >
                {submitting ? 'Recording Order...' : `Place Order · ${formatPrice(totalCents)}`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#593522]/80">
                <ShieldCheck className="w-4 h-4 text-[#9A6F40]" />
                No card details are stored on our servers.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
