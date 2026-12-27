import React, { useEffect, useState } from 'react';
import { Gift, Heart, Package, Sparkles } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductDTO } from '../shared/types.ts';

const BOX_THEMES = [
  {
    key: 'first-night',
    name: 'First Night Box',
    range: '₹1,499–₹2,499',
    note: 'A romantic keepsake introduction combining Night Bites chocolates, massage oil, and candle accents.',
  },
  {
    key: 'couple-connection',
    name: 'Couple Connection Box',
    range: '₹999–₹1,799',
    note: 'Paired with Night Talk conversation cards, Night Bites, and warm sensory essentials.',
  },
  {
    key: 'date-night',
    name: 'Romantic Date Night Box',
    range: '₹799–₹1,499',
    note: 'Everything for an unhurried evening in — dark chocolate, Night Dice, and ambient glow.',
  },
  {
    key: 'anniversary',
    name: 'Anniversary Box',
    range: '₹1,199–₹2,199',
    note: 'Ribbon-tied keepsake tiers with I ♥ U embossed chocolates and love-note wraps.',
  },
  {
    key: 'self-love',
    name: 'Self-Love Box',
    range: '₹599–₹1,599',
    note: 'Curated solo care featuring Night Fresh, Night Touch oil, and rich dark chocolate.',
  },
  {
    key: 'fantasy',
    name: 'Premium Fantasy Box',
    range: '₹1,999–₹2,499',
    note: 'Our elevated luxury box bringing together Night Pulse, Night Glide, and Night Play cards.',
  },
];

export const GiftBoxesPage: React.FC = () => {
  const { navigate, route } = useStore();
  const initialTheme = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get(
    'theme',
  );
  const [selectedTheme, setSelectedTheme] = useState(initialTheme || 'all');
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get('theme');
    if (t) setSelectedTheme(t);
  }, [route]);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products?sort=popularity')
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const giftKitFirst = [...products].sort((a, b) =>
    a.categorySlug === 'night-boxes' ? -1 : b.categorySlug === 'night-boxes' ? 1 : 0,
  );

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh]">
      {/* Hero Banner */}
      <section className="relative bg-[#E9DFD3] text-[#24140F] overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#9A6F40] font-semibold">
              Night Boxes · ₹599–₹2,499
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium mt-3 leading-tight">
              Curated Gift Kits for Unforgettable Nights
            </h1>
            <p className="text-[15px] text-[#593522] mt-4 leading-relaxed max-w-lg">
              Every Night Box arrives wrapped in our deep espresso linen keepsake packaging with
              the Night Candy crest, satin ribbon, and discreet plain outer delivery.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/product/night-box')}
                className="px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14]"
              >
                Shop Launch Night Box · ₹999
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-7 py-3 border border-[#24140F] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#24140F] hover:text-[#FFFCF8] transition-colors"
              >
                Custom Requests
              </button>
            </div>
          </div>
          <div className="aspect-[4/3] overflow-hidden border border-[#24140F]/10 shadow-md">
            <SafeImage
              src="/src/assets/images/nc_night_box_branded_1798364854067.jpg"
              alt="Night Candy curated Night Box gift kit"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Six Curated Box Themes */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="font-serif text-3xl text-[#24140F]">Planned Night Box Themes</h2>
          <button
            type="button"
            onClick={() => setSelectedTheme('all')}
            className={`text-xs uppercase tracking-[0.12em] font-medium ${
              selectedTheme === 'all' ? 'text-[#9A6F40] underline underline-offset-4' : 'text-[#593522]'
            }`}
          >
            Show All Themes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BOX_THEMES.map((theme, idx) => {
            const Icon = idx % 3 === 0 ? Gift : idx % 3 === 1 ? Heart : Sparkles;
            const active = selectedTheme === theme.key;
            return (
              <button
                key={theme.key}
                type="button"
                onClick={() => setSelectedTheme(theme.key)}
                className={`text-left p-6 border transition-colors ${
                  active
                    ? 'bg-[#F8F3EC] border-[#C69A63]'
                    : 'bg-[#FFFCF8] border-[#E9DFD3] hover:border-[#C69A63]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon className="w-5 h-5 text-[#9A6F40]" strokeWidth={1.6} />
                  <span className="text-xs font-medium text-[#9A6F40] tabular-nums">
                    {theme.range}
                  </span>
                </div>
                <h3 className="font-serif text-xl text-[#24140F] mt-3">{theme.name}</h3>
                <p className="text-sm text-[#593522]/85 mt-1.5 leading-relaxed">{theme.note}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Launch Box & Build Your Own Essentials */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10 border-t border-[#E9DFD3]">
        <div className="flex items-center gap-2 mb-6">
          <Package className="w-5 h-5 text-[#9A6F40]" strokeWidth={1.6} />
          <h2 className="font-serif text-2xl sm:text-3xl text-[#24140F]">
            Night Box &amp; Launch Pairing Essentials
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[320px] bg-[#F8F3EC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {giftKitFirst.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
