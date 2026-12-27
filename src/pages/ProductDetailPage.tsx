import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Gift,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  formatPrice,
  parseGallery,
  type ProductDTO,
  type ReviewDTO,
} from '../shared/types.ts';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    navigate,
    addToCart,
    isWishlisted,
    toggleWishlist,
    recordRecentlyViewed,
    recentlyViewedIds,
    userProfile,
    setAuthModalOpen,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [related, setRelated] = useState<ProductDTO[]>([]);
  const [bundle, setBundle] = useState<ProductDTO[]>([]);
  const [recentProducts, setRecentProducts] = useState<ProductDTO[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error('Product not found');
      const data = await res.json();
      setProduct(data.product);
      setReviews(data.reviews || []);
      setRelated(data.relatedProducts || []);
      setBundle(data.frequentlyBoughtTogether || []);
      setActiveImg(0);
      recordRecentlyViewed(data.product.id);
    } catch {
      setError('This Night Candy selection could not be found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProduct();
  }, [slug]);

  useEffect(() => {
    if (!product || recentlyViewedIds.length <= 1) return;
    fetch('/api/products?sort=popularity')
      .then((r) => r.json())
      .then((d) => {
        const all: ProductDTO[] = d.products || [];
        const list = recentlyViewedIds
          .filter((id) => id !== product.id)
          .map((id) => all.find((p) => p.id === id))
          .filter((p): p is ProductDTO => Boolean(p))
          .slice(0, 4);
        setRecentProducts(list);
      })
      .catch(() => {});
  }, [product, recentlyViewedIds]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!userProfile) {
      setAuthModalOpen(true);
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await authFetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review.', 'error');
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setRevTitle('');
        setRevComment('');
        setRevRating(5);
        showToast('Thank you for sharing your tasting notes!');
      }
    } catch {
      showToast('Failed to submit review.', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-square bg-[#F8F3EC] animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 bg-[#F8F3EC] animate-pulse" />
          <div className="h-5 w-1/3 bg-[#F8F3EC] animate-pulse" />
          <div className="h-32 w-full bg-[#F8F3EC] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#24140F]">Selection Not Found</h1>
        <p className="text-sm text-[#593522] mt-3">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const gallery = parseGallery(product.galleryJson, product.imageUrl);
  const wishlisted = isWishlisted(product.id);
  const rating = Number(product.ratingAvg) || 4.9;
  const bundleTotal =
    product.priceCents + bundle.reduce((acc, b) => acc + b.priceCents, 0);

  return (
    <div className="bg-[#FFFCF8]">
      {/* Breadcrumb */}
      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 pt-6 pb-4 flex items-center gap-2 text-xs text-[#593522]/80">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#24140F]">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          type="button"
          onClick={() => navigate(`/shop?category=${product.categorySlug}`)}
          className="capitalize hover:text-[#24140F]"
        >
          {product.categorySlug.replace(/-/g, ' ')}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#24140F] font-medium truncate">{product.name}</span>
      </div>

      {/* Main Contiguous Purchase Module */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square bg-[#F8F3EC] border border-[#E9DFD3]/70 overflow-hidden">
            <SafeImage
              src={gallery[activeImg] || product.imageUrl}
              alt={product.name}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square bg-[#F8F3EC] overflow-hidden border-2 transition-colors ${
                    i === activeImg ? 'border-[#C69A63]' : 'border-transparent hover:border-[#E9DFD3]'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Sticky Purchase Details */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-32 space-y-5">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#9A6F40] font-medium">
                {product.categorySlug.replace(/-/g, ' ')} · {product.chocolateType}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F] mt-2">
                {product.name}
              </h1>
              <p className="text-sm text-[#593522] mt-1">
                {product.subtitle}
                {product.weight ? ` · ${product.weight}` : ''}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(rating) ? 'fill-[#C69A63] text-[#C69A63]' : 'text-[#E9DFD3]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-[#24140F] tabular-nums">
                {rating.toFixed(1)}
              </span>
              <span className="text-xs text-[#593522]/75 tabular-nums">
                ({product.reviewCount.toLocaleString()} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E9DFD3]">
              <span className="text-3xl font-bold text-[#24140F] tabular-nums">
                {formatPrice(product.priceCents)}
              </span>
              {product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents && (
                <span className="text-base text-[#593522]/55 line-through tabular-nums">
                  {formatPrice(product.compareAtPriceCents)}
                </span>
              )}
              <span className="ml-auto text-xs font-medium text-[#593522]">
                {product.stockQuantity > 0
                  ? `In Stock (${product.stockQuantity} left)`
                  : 'Currently Sold Out'}
              </span>
            </div>

            <p className="text-[15px] leading-relaxed text-[#321B14]">{product.description}</p>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E9DFD3] bg-[#FFFCF8]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-11 h-12 flex items-center justify-center hover:bg-[#F8F3EC]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stockQuantity || 20, q + 1))}
                    className="w-11 h-12 flex items-center justify-center hover:bg-[#F8F3EC]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stockQuantity <= 0}
                  onClick={() => addToCart(product, qty, true)}
                  className="flex-1 h-12 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-50 text-[#FFFCF8] text-xs tracking-[0.16em] uppercase font-medium transition-colors"
                >
                  Add to Bag — {formatPrice(product.priceCents * qty)}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id, product.name)}
                  aria-label="Toggle wishlist"
                  className="w-12 h-12 border border-[#E9DFD3] hover:border-[#C69A63] flex items-center justify-center transition-colors"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      wishlisted ? 'fill-[#9E3E30] text-[#9E3E30]' : 'text-[#24140F]'
                    }`}
                    strokeWidth={1.6}
                  />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stockQuantity <= 0}
                onClick={() => {
                  addToCart(product, qty, false);
                  navigate('/checkout');
                }}
                className="w-full h-12 bg-[#C69A63] hover:bg-[#b58952] disabled:opacity-50 text-[#24140F] text-xs tracking-[0.16em] uppercase font-semibold transition-colors"
              >
                Buy Now
              </button>
            </div>

            {/* Specifications / Ingredients */}
            {product.ingredients && (
              <div className="pt-4 border-t border-[#E9DFD3] space-y-1.5">
                <h3 className="text-xs tracking-[0.14em] uppercase font-semibold text-[#24140F]">
                  Details, Materials &amp; Ingredients
                </h3>
                <p className="text-xs leading-relaxed text-[#593522]/85">{product.ingredients}</p>
              </div>
            )}

            {/* Delivery Promises */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E9DFD3] text-xs text-[#321B14]">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
                <span>Free discreet shipping on orders over ₹999</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Gift className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
                <span>Signature Night Candy keepsake packaging</span>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
                <span>Plain, unmarked outer delivery box</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#9A6F40] shrink-0 mt-0.5" />
                <span>Conceptual launch price — specs confirmed pre-launch</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Bought Together */}
      {bundle.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10">
          <div className="bg-[#F8F3EC] border border-[#E9DFD3] p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl text-[#24140F]">Frequently Bought Together</h2>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {[product, ...bundle].map((item, idx) => (
                  <React.Fragment key={item.id}>
                    {idx > 0 && <Plus className="w-4 h-4 text-[#9A6F40]" />}
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.slug}`)}
                      className="flex items-center gap-2.5 bg-[#FFFCF8] border border-[#E9DFD3] p-2 pr-3 hover:border-[#C69A63]"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-12 h-12 object-cover"
                      />
                      <div className="text-left">
                        <p className="text-xs font-semibold text-[#24140F] line-clamp-1">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#9A6F40] tabular-nums">
                          {formatPrice(item.priceCents)}
                        </p>
                      </div>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="text-center lg:text-right shrink-0">
              <p className="text-xs uppercase tracking-[0.12em] text-[#593522]">Set Total</p>
              <p className="text-2xl font-bold text-[#24140F] tabular-nums">
                {formatPrice(bundleTotal)}
              </p>
              <button
                type="button"
                onClick={() => {
                  addToCart(product, 1, false);
                  bundle.forEach((b) => addToCart(b, 1, false));
                  showToast('Added curated set to your bag!');
                }}
                className="mt-2 px-6 py-2.5 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-[11px] tracking-[0.14em] uppercase font-medium"
              >
                Add All to Bag
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 border-t border-[#E9DFD3]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#9A6F40] font-medium">
                Tasting Notes
              </p>
              <h2 className="font-serif text-3xl text-[#24140F] mt-1">Customer Reviews</h2>
              <p className="text-sm text-[#593522] mt-1">
                Average {rating.toFixed(1)} out of 5 across{' '}
                {product.reviewCount.toLocaleString()} reviews.
              </p>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#F8F3EC] border border-[#E9DFD3] p-6 space-y-4"
            >
              <h3 className="font-serif text-xl text-[#24140F]">Write a Review</h3>
              <div>
                <span className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1.5">
                  Rating
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= revRating ? 'fill-[#C69A63] text-[#C69A63]' : 'text-[#D6C6B3]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Headline (optional)"
                className="w-full px-3.5 py-2.5 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
              />
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share what you loved about the flavor, texture, or packaging..."
                className="w-full px-3.5 py-2.5 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="px-6 py-2.5 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
              >
                {userProfile ? (submittingRev ? 'Posting...' : 'Submit Review') : 'Sign In to Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#593522]/80 py-8">
                Be the first to leave tasting notes for {product.name}.
              </p>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="pb-5 border-b border-[#E9DFD3]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#24140F]">{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-[11px] text-[#9A6F40]">· Verified Purchase</span>
                      )}
                    </div>
                    <span className="text-xs text-[#593522]/65">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'fill-[#C69A63] text-[#C69A63]' : 'text-[#E9DFD3]'
                        }`}
                      />
                    ))}
                  </div>
                  {rev.title && (
                    <h4 className="font-semibold text-sm text-[#24140F] mt-2">{rev.title}</h4>
                  )}
                  <p className="text-sm text-[#593522] mt-1 leading-relaxed">{rev.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-12 border-t border-[#E9DFD3]">
          <h2 className="font-serif text-3xl text-[#24140F] mb-6">You May Also Love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-12 border-t border-[#E9DFD3]">
          <h2 className="font-serif text-2xl text-[#24140F] mb-6">Recently Viewed</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
