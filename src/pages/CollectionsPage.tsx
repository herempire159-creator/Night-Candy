import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductDTO } from '../shared/types.ts';

const COLLECTIONS = [
  {
    slug: 'luxury',
    title: 'Luxury Collection',
    subtitle: 'Signature keepsake boxes crafted with edible gold and rare ganaches.',
    image: '/src/assets/images/hero_luxury_box_1798303649379.jpg',
  },
  {
    slug: 'valentines',
    title: "Valentine's Collection",
    subtitle: 'Ruby-glazed hearts, champagne truffles, and romantic pairings.',
    image: '/src/assets/images/crop_ruby_hero.jpg',
  },
  {
    slug: 'birthday',
    title: 'Birthday Collection',
    subtitle: 'Celebration assortments wrapped in satin ribbons and custom notes.',
    image: '/src/assets/images/crop_occasion_wide.jpg',
  },
  {
    slug: 'corporate',
    title: 'Corporate Gifting',
    subtitle: 'Executive chests for client appreciation and milestone celebrations.',
    image: '/src/assets/images/crop_ribbon_bow.jpg',
  },
  {
    slug: 'festive',
    title: 'Festive Collection',
    subtitle: 'Seasonal spice infusions, roasted nuts, and generous sharing hampers.',
    image: '/src/assets/images/crop_praline_chamomile.jpg',
  },
  {
    slug: 'dark',
    title: 'Premium Dark Chocolates',
    subtitle: 'Single-origin 70% to 85% cacao bars with deep aromatic complexity.',
    image: '/src/assets/images/product_dark_bar_70_1798303650535.jpg',
  },
];

export const CollectionsPage: React.FC = () => {
  const { route } = useStore();
  const initialCol = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get(
    'collection',
  );
  const [selected, setSelected] = useState<string>(initialCol || 'luxury');
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const col = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '').get(
      'collection',
    );
    if (col) setSelected(col);
  }, [route]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?collection=${encodeURIComponent(selected)}`)
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selected]);

  const activeCol = COLLECTIONS.find((c) => c.slug === selected) || COLLECTIONS[0];

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh]">
      <section className="bg-[#24140F] text-[#FFFCF8] py-14 lg:py-20 px-5 lg:px-10">
        <div className="max-w-[1440px] mx-auto text-center max-w-2xl">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#C69A63] font-medium">
            Curated Editions
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium mt-3">
            Night Candy Collections
          </h1>
          <p className="text-sm sm:text-base text-[#E9DFD3]/85 mt-4 leading-relaxed">
            Six signature themes crafted by our master chocolatiers for every season, milestone, and
            palate.
          </p>
        </div>
      </section>

      {/* Collection Selector Cards */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COLLECTIONS.map((col) => {
            const isActive = col.slug === selected;
            return (
              <button
                key={col.slug}
                type="button"
                onClick={() => setSelected(col.slug)}
                className={`group relative h-52 overflow-hidden text-left border-2 transition-all ${
                  isActive ? 'border-[#C69A63] shadow-lg' : 'border-transparent hover:border-[#E9DFD3]'
                }`}
              >
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24140F]/90 via-[#24140F]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFFCF8]">
                  <h2 className="font-serif text-2xl font-medium">{col.title}</h2>
                  <p className="text-xs text-[#E9DFD3]/85 mt-1 line-clamp-2">{col.subtitle}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#C69A63] font-semibold">
                    {isActive ? 'Viewing Collection' : 'Explore'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Collection Products */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10 border-t border-[#E9DFD3]">
        <div className="mb-8">
          <h2 className="font-serif text-3xl text-[#24140F]">{activeCol.title}</h2>
          <p className="text-sm text-[#593522] mt-1">{activeCol.subtitle}</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[320px] bg-[#F8F3EC] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-sm text-[#593522] py-12">
            No items currently assigned to this collection.
          </p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
