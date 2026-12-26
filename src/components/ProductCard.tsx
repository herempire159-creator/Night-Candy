import React from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { formatPrice, type ProductDTO } from '../shared/types.ts';

interface ProductCardProps {
  product: ProductDTO;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { addToCart, isWishlisted, toggleWishlist, navigate, setQuickViewProduct } = useStore();
  const wishlisted = isWishlisted(product.id);
  const rating = Number(product.ratingAvg) || 4.9;
  const outOfStock = product.stockQuantity <= 0;

  return (
    <article className="group flex flex-col bg-[#FFFCF8] border border-[#E9DFD3]/70 hover:border-[#C69A63]/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md h-full">
      {/* Image stage */}
      <div className="relative aspect-square bg-[#F8F3EC] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A63]"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </button>

        {/* Subtle single text label (only when Sale or Out of Stock) */}
        {outOfStock ? (
          <span className="absolute top-2.5 left-2.5 bg-[#24140F] text-[#FFFCF8] text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 font-medium">
            Sold Out
          </span>
        ) : product.isOnSale && product.compareAtPriceCents ? (
          <span className="absolute top-2.5 left-2.5 bg-[#9E3E30] text-[#FFFCF8] text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 font-medium">
            Sale
          </span>
        ) : null}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id, product.name);
          }}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFCF8]/90 backdrop-blur-xs flex items-center justify-center text-[#24140F] hover:text-[#9E3E30] transition-colors shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-[#9E3E30] text-[#9E3E30]' : ''}`}
            strokeWidth={1.6}
          />
        </button>

        {/* Hover Actions Bar */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 flex items-center gap-1.5 translate-y-full group-hover:translate-y-0 focus-within:translate-y-0 transition-transform duration-200 ease-out bg-gradient-to-t from-[#24140F]/75 via-[#24140F]/45 to-transparent">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="flex-1 h-9 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-50 text-[#FFFCF8] text-[11px] tracking-[0.12em] uppercase font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
            {outOfStock ? 'Unavailable' : 'Add to Bag'}
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 bg-[#FFFCF8] hover:bg-[#F8F3EC] text-[#24140F] flex items-center justify-center transition-colors shrink-0"
          >
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Text metadata (uniform field order) */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-3' : 'p-4'}`}>
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left group-hover:text-[#9A6F40] transition-colors"
        >
          <h3 className="font-sans text-[14px] font-semibold text-[#24140F] leading-snug line-clamp-1">
            {product.name}
          </h3>
        </button>

        <p className="text-[12px] text-[#593522]/80 mt-0.5 line-clamp-1">
          {product.subtitle || product.pieceCount || product.weight}
        </p>

        <div className="mt-auto pt-2.5 flex items-baseline gap-2">
          <span className="text-[15px] font-bold text-[#24140F] tabular-nums">
            {formatPrice(product.priceCents)}
          </span>
          {product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents && (
            <span className="text-[12px] text-[#593522]/60 line-through tabular-nums">
              {formatPrice(product.compareAtPriceCents)}
            </span>
          )}
        </div>

        {/* Rating row */}
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3 h-3 ${
                  star <= Math.round(rating)
                    ? 'fill-[#C69A63] text-[#C69A63]'
                    : 'text-[#E9DFD3]'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] text-[#593522]/75 tabular-nums">
            ({product.reviewCount.toLocaleString()})
          </span>
        </div>
      </div>
    </article>
  );
};
