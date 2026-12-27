import React, { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { SafeImage } from './SafeImage.tsx';
import { formatPrice, type ProductDTO } from '../shared/types.ts';

export const SearchModal: React.FC = () => {
  const { searchModalOpen, setSearchModalOpen, navigate } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchModalOpen) return;
    const handle = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(query.trim())}&sort=popularity`,
        );
        if (res.ok) {
          const data = await res.json();
          setResults((data.products || []).slice(0, 6));
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(handle);
  }, [query, searchModalOpen]);

  if (!searchModalOpen) return null;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : '/shop');
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="absolute inset-0 bg-[#24140F]/65 backdrop-blur-[2px]"
        onClick={() => setSearchModalOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-[#FFFCF8] border border-[#E9DFD3] shadow-2xl animate-fade-in">
        <form
          onSubmit={submitSearch}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#E9DFD3]"
        >
          <Search className="w-5 h-5 text-[#9A6F40] shrink-0" strokeWidth={1.6} />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Night Bites, Night Glide, Night Talk, Night Pulse..."
            className="flex-1 bg-transparent text-base text-[#24140F] placeholder:text-[#593522]/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label="Close search"
            className="p-1 text-[#593522] hover:text-[#24140F]"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-5 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <p className="text-sm text-[#593522]/70 text-center py-6">Searching collection...</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-[#593522]/70 text-center py-6">
              No items matched "{query}". Try searching for Night Bites, Glide, Talk, Dice, Pulse,
              or Night Box.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#9A6F40] font-medium">
                <span>{query.trim() ? 'Matching Products' : 'Launch Collection'}</span>
                <button
                  type="button"
                  onClick={submitSearch}
                  className="inline-flex items-center gap-1 hover:text-[#24140F]"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => navigate(`/product/${prod.slug}`)}
                    className="flex items-center gap-3 p-2 border border-[#E9DFD3]/70 hover:border-[#C69A63] bg-[#F8F3EC]/40 hover:bg-[#F8F3EC] text-left transition-colors"
                  >
                    <SafeImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-14 h-14 object-cover bg-[#F8F3EC] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#24140F] truncate">{prod.name}</p>
                      <p className="text-xs text-[#593522]/75 truncate">{prod.subtitle}</p>
                      <p className="text-xs font-bold text-[#9A6F40] mt-0.5 tabular-nums">
                        {formatPrice(prod.priceCents)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
