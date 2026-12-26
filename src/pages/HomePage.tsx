import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CocoaEmblem } from '../components/BrandLogo.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { BannerDTO, CategoryDTO, ProductDTO } from '../shared/types.ts';

const TRUST_BENEFITS = [
  { icon: Leaf, title: 'PREMIUM QUALITY', subtitle: 'Finest Ingredients' },
  { icon: HeartHandshake, title: 'HANDCRAFTED', subtitle: 'Made with Love' },
  { icon: ShieldCheck, title: 'SAFE & SECURE', subtitle: 'Secure Payments' },
  { icon: Gift, title: 'GIFT WRAPPING', subtitle: 'Beautifully Packed' },
  { icon: Truck, title: 'FAST DELIVERY', subtitle: 'Across the Country' },
];

export const HomePage: React.FC = () => {
  const { navigate, showToast } = useStore();
  const [banners, setBanners] = useState<BannerDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [submittingNews, setSubmittingNews] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/storefront')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load storefront');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setBanners(data.banners || []);
        setCategories(data.categories || []);
        setBestSellers(data.bestSellers || []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load catalog right now. Please refresh shortly.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroSlides = banners.filter((b) => b.slot.startsWith('hero_'));
  const promoLeft = banners.find((b) => b.slot === 'promo_left');
  const promoRight = banners.find((b) => b.slot === 'promo_right');

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const t = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroSlides.length);
    }, 7000);
    return () => window.clearInterval(t);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[heroIndex] || {
    eyebrow: 'INDULGE IN LUXURY',
    headline: 'Made with Passion,\nShared with Love.',
    highlightText: 'Love.',
    description:
      'Premium handcrafted chocolates made with the finest ingredients for unforgettable moments.',
    ctaText: 'SHOP NOW',
    ctaLink: '/shop',
    secondaryCtaText: 'EXPLORE COLLECTIONS',
    secondaryCtaLink: '/collections',
    imageUrl: '/src/assets/images/hero_luxury_box_1798303649379.jpg',
  };

  const renderHeadline = (headline: string, highlightText: string) => {
    const lines = headline.split('\n');
    return lines.map((line, idx) => {
      if (highlightText && line.includes(highlightText)) {
        const parts = line.split(highlightText);
        return (
          <React.Fragment key={idx}>
            {parts[0]}
            <span className="text-[#C69A63]">{highlightText}</span>
            {parts.slice(1).join(highlightText)}
            {idx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      }
      return (
        <React.Fragment key={idx}>
          {line}
          {idx < lines.length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Please enter a valid email address.', 'error');
      } else {
        setNewsletterDone(true);
        setNewsletterEmail('');
        showToast(data.message || 'Subscribed successfully!');
      }
    } catch {
      showToast('Subscription failed. Please try again.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div className="bg-[#FFFCF8]">
      {/* SECTION 3: Hero Banner */}
      <section className="relative bg-[#24140F] text-[#FFFCF8] overflow-hidden">
        {/* Background photography right-weighted with smooth gradient scrim */}
        <div className="absolute inset-0">
          <SafeImage
            src={activeSlide.imageUrl}
            alt="Night Candy luxury assorted chocolate gift box"
            loading="eager"
            className="w-full h-full object-cover object-right transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24140F] via-[#24140F]/85 md:via-[#24140F]/60 to-[#24140F]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24140F]/70 via-transparent to-[#24140F]/20" />
        </div>

        <div className="relative max-w-[1440px] mx-auto px-5 lg:px-10 py-16 sm:py-24 lg:py-28 min-h-[460px] sm:min-h-[540px] lg:min-h-[580px] flex flex-col justify-between">
          <div className="max-w-xl animate-fade-in" key={heroIndex}>
            <p className="text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#C69A63] font-medium">
              {activeSlide.eyebrow || 'INDULGE IN LUXURY'}
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.4rem,4.8vw,4.1rem)] font-medium leading-[1.08] tracking-tight text-[#FFFCF8]">
              {renderHeadline(activeSlide.headline, activeSlide.highlightText)}
            </h1>
            <p className="mt-5 text-[15px] sm:text-[16px] leading-relaxed text-[#E9DFD3]/90 max-w-md">
              {activeSlide.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate(activeSlide.ctaLink || '/shop')}
                className="px-8 py-3.5 bg-[#C69A63] hover:bg-[#b58952] text-[#24140F] text-[12px] tracking-[0.14em] uppercase font-semibold transition-colors whitespace-nowrap"
              >
                {activeSlide.ctaText || 'SHOP NOW'}
              </button>
              {activeSlide.secondaryCtaText && (
                <button
                  type="button"
                  onClick={() => navigate(activeSlide.secondaryCtaLink || '/collections')}
                  className="px-7 py-3.5 border border-[#FFFCF8]/70 hover:border-[#C69A63] hover:text-[#C69A63] text-[#FFFCF8] text-[12px] tracking-[0.14em] uppercase font-medium transition-colors whitespace-nowrap bg-[#24140F]/30"
                >
                  {activeSlide.secondaryCtaText}
                </button>
              )}
            </div>
          </div>

          {/* Slider Indicators */}
          <div className="mt-10 flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {(heroSlides.length > 0 ? heroSlides : [activeSlide]).map((s, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === heroIndex}
                aria-label={`Show slide ${idx + 1}: ${s.eyebrow}`}
                onClick={() => setHeroIndex(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                  idx === heroIndex
                    ? 'bg-[#C69A63] scale-110'
                    : 'bg-[#FFFCF8]/50 hover:bg-[#FFFCF8]/80'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Trust & Benefits Bar */}
      <section className="bg-[#24140F] border-t border-[#E9DFD3]/10 text-[#FFFCF8]">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-5 gap-x-6">
            {TRUST_BENEFITS.map(({ icon: Icon, title, subtitle }) => (
              <div key={title} className="flex items-center justify-center lg:justify-start gap-3">
                <Icon className="w-6 h-6 text-[#C69A63] shrink-0" strokeWidth={1.35} />
                <div className="min-w-0">
                  <div className="text-[11px] tracking-[0.1em] font-semibold uppercase text-[#FFFCF8] truncate">
                    {title}
                  </div>
                  <div className="text-[11px] text-[#E9DFD3]/75 truncate">{subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 pt-8">
          <div className="bg-[#F8F3EC] border border-[#9E3E30]/40 text-[#9E3E30] px-4 py-3 text-sm">
            {error}
          </div>
        </div>
      )}

      {/* SECTION 5: Shop by Category (8 circular category cards) */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 lg:py-16">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex items-center gap-4 w-full max-w-2xl">
            <span className="h-px flex-1 bg-[#E9DFD3]" aria-hidden="true" />
            <h2 className="font-sans text-[15px] sm:text-[17px] tracking-[0.18em] font-semibold uppercase text-[#24140F] whitespace-nowrap">
              Shop by Category
            </h2>
            <span className="h-px flex-1 bg-[#E9DFD3]" aria-hidden="true" />
          </div>
          <CocoaEmblem className="w-7 h-7 mt-2.5" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6 lg:gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center animate-pulse">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#F8F3EC]" />
                  <div className="h-3 w-20 bg-[#F8F3EC] mt-3" />
                </div>
              ))
            : categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/shop?category=${cat.slug}`)}
                  className="group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A63] p-1"
                >
                  <div className="w-24 h-24 sm:w-[116px] sm:h-[116px] rounded-full bg-[#F8F3EC] border border-[#E9DFD3] overflow-hidden shadow-xs group-hover:shadow-md group-hover:border-[#C69A63] transition-all duration-300">
                    <SafeImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                    />
                  </div>
                  <span className="mt-3 text-[11px] font-bold tracking-[0.06em] uppercase text-[#24140F] group-hover:text-[#9A6F40] transition-colors">
                    {cat.name}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#593522]/80 group-hover:text-[#24140F] underline decoration-transparent group-hover:decoration-[#C69A63] underline-offset-4 transition-all">
                    Shop Now
                  </span>
                </button>
              ))}
        </div>
      </section>

      {/* SECTION 6: Best Sellers Horizontal Carousel */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-6 lg:py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-sans text-[18px] sm:text-[21px] tracking-[0.12em] font-bold uppercase text-[#24140F]">
              Best Sellers
            </h2>
            <p className="text-[13px] text-[#593522]/85 mt-1">
              Discover our most-loved handcrafted chocolates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop?bestSeller=true')}
            className="inline-flex items-center gap-1.5 text-[12px] tracking-[0.12em] uppercase font-semibold text-[#24140F] hover:text-[#9A6F40] transition-colors whitespace-nowrap"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            aria-label="Scroll best sellers left"
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#FFFCF8] border border-[#E9DFD3] shadow-md items-center justify-center text-[#24140F] hover:border-[#C69A63] hover:text-[#9A6F40] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible"
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="min-w-[230px] lg:min-w-0 h-[320px] bg-[#F8F3EC] animate-pulse"
                  />
                ))
              : bestSellers.slice(0, 6).map((prod) => (
                  <div
                    key={prod.id}
                    className="min-w-[235px] sm:min-w-[250px] lg:min-w-0 snap-start"
                  >
                    <ProductCard product={prod} compact />
                  </div>
                ))}
          </div>

          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            aria-label="Scroll best sellers right"
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#FFFCF8] border border-[#E9DFD3] shadow-md items-center justify-center text-[#24140F] hover:border-[#C69A63] hover:text-[#9A6F40] transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* SECTION 7: Two Side-by-Side Promotional Banners */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Dark Espresso Banner */}
          <div className="relative bg-[#24140F] text-[#FFFCF8] overflow-hidden min-h-[260px] flex items-center">
            <div className="absolute inset-0">
              <SafeImage
                src={promoLeft?.imageUrl || '/src/assets/images/crop_subscribe_dark.jpg'}
                alt="Subscribe and save luxury chocolate box"
                className="w-full h-full object-cover object-right opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#24140F] via-[#24140F]/88 to-transparent" />
            </div>
            <div className="relative p-8 sm:p-11 max-w-sm">
              <h3 className="font-sans text-[20px] sm:text-[23px] font-bold tracking-[0.06em] uppercase leading-tight text-[#FFFCF8]">
                {promoLeft?.headline || 'SUBSCRIBE & SAVE'}
              </h3>
              <p className="mt-2.5 text-[14px] text-[#E9DFD3]/90 leading-relaxed">
                {promoLeft?.description || 'Get 10% off your first box and exclusive perks.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(promoLeft?.ctaLink || '/collections?collection=luxury')}
                className="mt-6 px-6 py-3 bg-[#C69A63] hover:bg-[#b58952] text-[#24140F] text-[11px] tracking-[0.14em] uppercase font-semibold transition-colors whitespace-nowrap"
              >
                {promoLeft?.ctaText || 'EXPLORE SUBSCRIPTIONS'}
              </button>
            </div>
          </div>

          {/* Right Warm Cream/Beige Banner */}
          <div className="relative bg-[#E9DFD3] text-[#24140F] overflow-hidden min-h-[260px] flex items-center border border-[#E9DFD3]">
            <div className="absolute inset-0">
              <SafeImage
                src={promoRight?.imageUrl || '/src/assets/images/crop_occasion_wide.jpg'}
                alt="Perfect luxury chocolate gift box for every occasion"
                className="w-full h-full object-cover object-right-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#F2EAE0] via-[#F2EAE0]/92 to-[#F2EAE0]/10" />
            </div>
            <div className="relative p-8 sm:p-11 max-w-sm">
              <h3 className="font-sans text-[20px] sm:text-[23px] font-bold tracking-[0.06em] uppercase leading-tight text-[#24140F]">
                {promoRight?.headline || 'PERFECT FOR EVERY OCCASION'}
              </h3>
              <p className="mt-2.5 text-[14px] text-[#593522] leading-relaxed">
                {promoRight?.description || 'Birthdays, Anniversaries, Holidays & More.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(promoRight?.ctaLink || '/gift-boxes')}
                className="mt-6 px-6 py-3 bg-[#24140F] hover:bg-[#321B14] text-[#FFFCF8] text-[11px] tracking-[0.14em] uppercase font-semibold transition-colors whitespace-nowrap"
              >
                {promoRight?.ctaText || 'SHOP GIFT BOXES'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: As Featured In */}
      <section className="border-y border-[#E9DFD3] bg-[#F8F3EC]/55">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <span className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#593522] shrink-0 lg:border-r lg:border-[#E9DFD3] lg:pr-8">
            As Featured In
          </span>
          <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-4 w-full text-[#24140F]">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight">Forbes</span>
            <span className="font-serif text-lg sm:text-xl italic font-medium">delicious.</span>
            <span className="font-serif text-base sm:text-lg font-medium tracking-tight">
              Good Housekeeping
            </span>
            <span className="font-sans text-xl sm:text-2xl font-black tracking-tighter">GQ</span>
            <span className="font-serif text-base sm:text-lg font-semibold">
              Women&apos;s Health
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#24140F] text-[#FFFCF8] font-serif text-[11px] italic">
              food
            </span>
            <span className="font-serif text-xl sm:text-2xl tracking-[0.18em] font-medium">
              VOGUE
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 9: Newsletter Subscription */}
      <section className="bg-[#F8F3EC] py-16 lg:py-20 px-5 lg:px-10">
        <div className="max-w-xl mx-auto text-center">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-medium">
            Join the Night Candy Club
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
            A Little Something Sweet
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-[#593522]/85 leading-relaxed">
            Subscribe to receive exclusive chocolate collections, special offers, and delightful
            surprises.
          </p>

          {newsletterDone ? (
            <div className="mt-7 p-4 bg-[#FFFCF8] border border-[#C69A63] text-sm text-[#24140F]">
              Thank you for subscribing! Enjoy <strong>10% off</strong> your first order with code{' '}
              <strong className="text-[#9A6F40]">CHOCO10</strong>.
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 px-4 py-3.5 bg-[#FFFCF8] border border-[#E9DFD3] text-sm text-[#24140F] placeholder:text-[#593522]/55 focus:outline-none focus:border-[#C69A63]"
              />
              <button
                type="submit"
                disabled={submittingNews}
                className="px-7 py-3.5 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-60 text-[#FFFCF8] text-[12px] tracking-[0.14em] uppercase font-medium transition-colors whitespace-nowrap"
              >
                {submittingNews ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
