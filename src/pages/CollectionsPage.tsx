import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductDTO } from '../shared/types.ts';

const COLLECTIONS = [
  {
    slug: 'bites',
    categorySlug: 'night-bites',
    title: '01. Night Bites',
    subtitle: 'Intimacy Chocolates',
    priceRange: '₹199–₹499',
    items: [
      'Premium dark chocolates',
      'Flavoured chocolate bars',
      'Chocolate gift boxes',
      'Couple-themed chocolate collections',
      'Special occasion gift packs',
    ],
    image: '/src/assets/images/nc_night_bites_branded_1798364879053.jpg',
  },
  {
    slug: 'care',
    categorySlug: 'night-care',
    title: '02. Night Care',
    subtitle: 'Intimate Wellness',
    priceRange: '₹149–₹599',
    items: [
      'Water-based lubricants',
      'Intimate wash',
      'Intimate wipes',
      'Massage oils',
      'Personal hygiene products',
    ],
    image: '/src/assets/images/nc_care_lineup_1798364789232.jpg',
  },
  {
    slug: 'play',
    categorySlug: 'night-play',
    title: '03. Night Play',
    subtitle: 'Couple Games',
    priceRange: '₹199–₹699',
    items: [
      'Intimacy cards',
      'Couple question cards',
      'Romantic dice',
      'Date-night games',
      'Fantasy card collections',
    ],
    image: '/src/assets/images/nc_night_talk_branded_1798364853939.jpg',
  },
  {
    slug: 'desire',
    categorySlug: 'night-desire',
    title: '04. Night Desire',
    subtitle: 'Pleasure Products',
    priceRange: '₹499–₹2,499',
    items: [
      'Personal massagers',
      'Couples massagers',
      'Silicone wellness accessories',
      'Beginner-friendly pleasure kits',
    ],
    image: '/src/assets/images/nc_night_pulse_1798364790810.jpg',
  },
  {
    slug: 'boxes',
    categorySlug: 'night-boxes',
    title: '05. Night Boxes',
    subtitle: 'Curated Gift Kits',
    priceRange: '₹599–₹2,499',
    items: [
      'First Night Box',
      'Couple Connection Box',
      'Romantic Date Night Box',
      'Anniversary Box',
      'Self-Love Box',
      'Premium Fantasy Box',
    ],
    image: '/src/assets/images/nc_night_box_branded_1798364854067.jpg',
  },
];

export const CollectionsPage: React.FC = () => {
  const { route } = useStore();
  const initialCol = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get(
    'collection',
  );
  const [selected, setSelected] = useState<string>(initialCol || 'bites');
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const col = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get(
      'collection',
    );
    if (col && COLLECTIONS.some((c) => c.slug === col)) setSelected(col);
  }, [route]);

  const activeCol = COLLECTIONS.find((c) => c.slug === selected) || COLLECTIONS[0];

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?category=${encodeURIComponent(activeCol.categorySlug)}`)
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [activeCol.categorySlug]);

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh]">
      <section className="bg-[#24140F] text-[#FFFCF8] py-14 lg:py-20 px-5 lg:px-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#C69A63] font-medium">
            Brand Architecture
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium mt-3">
            Five Night Candy Pillars
          </h1>
          <p className="text-sm sm:text-base text-[#E9DFD3]/85 mt-4 leading-relaxed">
            Built around intimacy chocolates, wellness, couple play, pleasure essentials, and
            curated gift boxes — launching with eight signature products.
          </p>
        </div>
      </section>

      {/* Five Pillar Selector Cards */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {COLLECTIONS.map((col) => {
            const isActive = col.slug === selected;
            return (
              <button
                key={col.slug}
                type="button"
                onClick={() => setSelected(col.slug)}
                className={`group relative h-64 overflow-hidden text-left border-2 transition-all ${
                  isActive ? 'border-[#C69A63] shadow-lg' : 'border-transparent hover:border-[#E9DFD3]'
                }`}
              >
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24140F]/92 via-[#24140F]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFFCF8]">
                  <p className="text-[11px] text-[#C69A63] font-semibold tabular-nums">
                    {col.priceRange}
                  </p>
                  <h2 className="font-serif text-xl font-medium mt-0.5">{col.title}</h2>
                  <p className="text-xs text-[#E9DFD3]/90">{col.subtitle}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#C69A63] font-semibold">
                    {isActive ? 'Viewing' : 'Explore'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Category Details & Products */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10 border-t border-[#E9DFD3]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs tracking-[0.16em] uppercase text-[#9A6F40] font-semibold tabular-nums">
              Suggested Range · {activeCol.priceRange}
            </p>
            <h2 className="font-serif text-3xl text-[#24140F]">
              {activeCol.title} — {activeCol.subtitle}
            </h2>
            <ul className="space-y-2 pt-2 text-sm text-[#593522]">
              {activeCol.items.map((line) => (
                <li key={line} className="pb-2 border-b border-[#E9DFD3]/70">
                  {line}
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-[#593522]/70 pt-2">
              Conceptual products and proposed retail prices. Final specifications, costs and
              regulatory suitability must be confirmed before launch.
            </p>
          </div>

          <div className="lg:col-span-8">
            <h3 className="text-xs tracking-[0.14em] uppercase font-semibold text-[#24140F] mb-5">
              In the Launch Collection
            </h3>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-[320px] bg-[#F8F3EC] animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <p className="text-sm text-[#593522] py-12">
                No launch products assigned to this category yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
