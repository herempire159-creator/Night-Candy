import React, { useEffect, useState } from 'react';
import { Gift, Package, Sparkles, Briefcase } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { ProductDTO } from '../shared/types.ts';

const GIFT_FILTERS = [
  { key: 'all', label: 'All Gifts', icon: Gift },
  { key: 'gift-boxes', label: 'Luxury Boxes', icon: Package },
  { key: 'chocolate-baskets', label: 'Hampers & Baskets', icon: Sparkles },
  { key: 'personalized', label: 'Personalized', icon: Gift },
  { key: 'corporate-gifts', label: 'Corporate Packages', icon: Briefcase },
];

export const GiftBoxesPage: React.FC = () => {
  const { navigate } = useStore();
  const [filter, setFilter] = useState('all');
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products?sort=popularity')
      .then((r) => r.json())
      .then((d) => {
        const all: ProductDTO[] = d.products || [];
        const giftSlugs = ['gift-boxes', 'chocolate-baskets', 'personalized', 'corporate-gifts', 'truffles'];
        setProducts(all.filter((p) => giftSlugs.includes(p.categorySlug)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const displayed =
    filter === 'all' ? products : products.filter((p) => p.categorySlug === filter);

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh]">
      {/* Hero Banner */}
      <section className="relative bg-[#E9DFD3] text-[#24140F] overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#9A6F40] font-semibold">
              The Art of Gifting
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium mt-3 leading-tight">
              Luxury Gift Boxes &amp; Curated Hampers
            </h1>
            <p className="text-[15px] text-[#593522] mt-4 leading-relaxed max-w-lg">
              Every Night Candy gift arrives wrapped in linen-textured keepsake boxes, tied with
              satin bronze ribbon, and accompanied by a complimentary printed message card.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setFilter('corporate-gifts')}
                className="px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14]"
              >
                Corporate Gifting
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-7 py-3 border border-[#24140F] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#24140F] hover:text-[#FFFCF8] transition-colors"
              >
                Request Custom Order
              </button>
            </div>
          </div>
          <div className="aspect-[16/10] overflow-hidden border border-[#24140F]/10 shadow-md">
            <SafeImage
              src="/src/assets/images/crop_occasion_wide.jpg"
              alt="Night Candy luxury praline gift box"
              className="w-full h-full object-cover object-right-bottom"
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10">
        <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-[#E9DFD3]">
          {GIFT_FILTERS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs tracking-[0.1em] uppercase font-medium border transition-colors ${
                filter === key
                  ? 'bg-[#24140F] text-[#FFFCF8] border-[#24140F]'
                  : 'bg-[#FFFCF8] text-[#593522] border-[#E9DFD3] hover:border-[#C69A63]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-[320px] bg-[#F8F3EC] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {displayed.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
