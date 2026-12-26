import React, { useState } from 'react';
import { Heart, Minus, Plus, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from './SafeImage.tsx';
import { formatPrice } from '../shared/types.ts';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    isWishlisted,
    toggleWishlist,
    navigate,
  } = useStore();
  const [qty, setQty] = useState(1);

  if (!quickViewProduct) return null;

  const wishlisted = isWishlisted(quickViewProduct.id);
  const rating = Number(quickViewProduct.ratingAvg) || 4.9;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#24140F]/65 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative bg-[#FFFCF8] border border-[#E9DFD3] shadow-2xl max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden animate-fade-in">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#FFFCF8]/90 text-[#24140F] flex items-center justify-center hover:bg-[#F8F3EC]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-square bg-[#F8F3EC]">
          <SafeImage
            src={quickViewProduct.imageUrl}
            alt={quickViewProduct.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#9A6F40] font-medium">
              {quickViewProduct.categorySlug.replace(/-/g, ' ')}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#24140F] mt-1">
              {quickViewProduct.name}
            </h3>
            <p className="text-sm text-[#593522]/80 mt-0.5">
              {quickViewProduct.subtitle || quickViewProduct.pieceCount}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= Math.round(rating) ? 'fill-[#C69A63] text-[#C69A63]' : 'text-[#E9DFD3]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#593522] tabular-nums">
                {rating.toFixed(1)} · {quickViewProduct.reviewCount.toLocaleString()} reviews
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[#24140F] tabular-nums">
                {formatPrice(quickViewProduct.priceCents)}
              </span>
              {quickViewProduct.compareAtPriceCents && (
                <span className="text-sm text-[#593522]/60 line-through tabular-nums">
                  {formatPrice(quickViewProduct.compareAtPriceCents)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#593522] line-clamp-4">
              {quickViewProduct.description}
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E9DFD3] bg-[#FFFCF8]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-10 flex items-center justify-center hover:bg-[#F8F3EC]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="w-9 h-10 flex items-center justify-center hover:bg-[#F8F3EC]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewProduct, qty);
                  setQuickViewProduct(null);
                  setQty(1);
                }}
                className="flex-1 h-10 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium transition-colors"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id, quickViewProduct.name)}
                className="w-10 h-10 border border-[#E9DFD3] flex items-center justify-center hover:border-[#C69A63]"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? 'fill-[#9E3E30] text-[#9E3E30]' : 'text-[#24140F]'}`}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                setQuickViewProduct(null);
                navigate(`/product/${slug}`);
              }}
              className="w-full py-2 text-xs tracking-[0.12em] uppercase text-[#593522] hover:text-[#24140F] underline underline-offset-4"
            >
              View Full Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
