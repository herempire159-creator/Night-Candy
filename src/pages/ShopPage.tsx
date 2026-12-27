import React, { useEffect, useState } from 'react';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { CategoryDTO, ProductDTO } from '../shared/types.ts';

export const ShopPage: React.FC = () => {
  const { route, navigate } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryString = route.includes('?') ? route.split('?')[1] : '';
  const initialParams = new URLSearchParams(queryString);

  const [category, setCategory] = useState(initialParams.get('category') || 'all');
  const [chocolateType, setChocolateType] = useState(initialParams.get('chocolateType') || 'all');
  const [maxPrice, setMaxPrice] = useState(Number(initialParams.get('maxPrice')) || 2500);
  const [minRating, setMinRating] = useState(Number(initialParams.get('minRating')) || 0);
  const [bestSellerOnly, setBestSellerOnly] = useState(initialParams.get('bestSeller') === 'true');
  const [saleOnly, setSaleOnly] = useState(initialParams.get('sale') === 'true');
  const [newOnly, setNewOnly] = useState(initialParams.get('newArrival') === 'true');
  const [search, setSearch] = useState(initialParams.get('search') || '');
  const [sort, setSort] = useState(initialParams.get('sort') || 'featured');
  const [visibleCount, setVisibleCount] = useState(9);

  // Sync filters when header links change query string
  useEffect(() => {
    const p = new URLSearchParams(route.includes('?') ? route.split('?')[1] : '');
    setCategory(p.get('category') || 'all');
    setChocolateType(p.get('chocolateType') || 'all');
    setBestSellerOnly(p.get('bestSeller') === 'true');
    setSaleOnly(p.get('sale') === 'true');
    setNewOnly(p.get('newArrival') === 'true');
    setSearch(p.get('search') || '');
  }, [route]);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (chocolateType !== 'all') params.set('chocolateType', chocolateType);
    if (maxPrice < 2500) params.set('maxPrice', String(maxPrice));
    if (minRating > 0) params.set('minRating', String(minRating));
    if (bestSellerOnly) params.set('bestSeller', 'true');
    if (saleOnly) params.set('sale', 'true');
    if (newOnly) params.set('newArrival', 'true');
    if (search.trim()) params.set('search', search.trim());
    params.set('sort', sort);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setProducts(d.products || []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, chocolateType, maxPrice, minRating, bestSellerOnly, saleOnly, newOnly, search, sort]);

  const resetFilters = () => {
    setCategory('all');
    setChocolateType('all');
    setMaxPrice(2500);
    setMinRating(0);
    setBestSellerOnly(false);
    setSaleOnly(false);
    setNewOnly(false);
    setSearch('');
    setSort('featured');
    navigate('/shop');
  };

  const activeCategoryName =
    category === 'all'
      ? saleOnly
        ? 'Seasonal Offers'
        : bestSellerOnly
          ? 'Launch Collection'
          : newOnly
            ? 'New Arrivals'
            : 'All Night Candy Products'
      : categories.find((c) => c.slug === category)?.name || category.replace(/-/g, ' ');

  const FilterPanel = () => (
    <div className="space-y-7">
      <div className="flex items-center justify-between border-b border-[#E9DFD3] pb-3">
        <span className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase font-semibold text-[#24140F]">
          <Filter className="w-3.5 h-3.5 text-[#9A6F40]" />
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs text-[#9A6F40] hover:text-[#24140F] underline underline-offset-4"
        >
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs tracking-[0.12em] uppercase font-semibold text-[#24140F] mb-3">
          Category
        </h3>
        <div className="space-y-1.5 text-sm">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`block w-full text-left py-1 px-2 transition-colors ${
              category === 'all'
                ? 'bg-[#24140F] text-[#FFFCF8] font-medium'
                : 'text-[#593522] hover:bg-[#F8F3EC]'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`block w-full text-left py-1 px-2 transition-colors ${
                category === c.slug
                  ? 'bg-[#24140F] text-[#FFFCF8] font-medium'
                  : 'text-[#593522] hover:bg-[#F8F3EC]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Line */}
      <div>
        <h3 className="text-xs tracking-[0.12em] uppercase font-semibold text-[#24140F] mb-3">
          Product Line
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'dark', label: 'Chocolates' },
            { key: 'wellness', label: 'Wellness' },
            { key: 'games', label: 'Games' },
            { key: 'pleasure', label: 'Pleasure' },
            { key: 'kit', label: 'Gift Kits' },
          ].map((type) => (
            <button
              key={type.key}
              type="button"
              onClick={() => setChocolateType(type.key)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                chocolateType === type.key
                  ? 'bg-[#24140F] text-[#FFFCF8] border-[#24140F]'
                  : 'border-[#E9DFD3] text-[#593522] hover:border-[#C69A63]'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex justify-between text-xs font-semibold text-[#24140F] mb-2">
          <span className="tracking-[0.12em] uppercase">Max Price</span>
          <span className="tabular-nums text-[#9A6F40]">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={200}
          max={2500}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C69A63]"
        />
        <div className="flex justify-between text-[11px] text-[#593522]/70 tabular-nums mt-1">
          <span>₹200</span>
          <span>₹2,500+</span>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs tracking-[0.12em] uppercase font-semibold text-[#24140F] mb-2.5">
          Minimum Rating
        </h3>
        <div className="space-y-1.5 text-sm">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.5+ Stars', value: 4.5 },
            { label: '4.9+ Stars', value: 4.9 },
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-[#593522] cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={minRating === opt.value}
                onChange={() => setMinRating(opt.value)}
                className="accent-[#24140F]"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#E9DFD3]">
        <label className="flex items-center gap-2 text-sm text-[#593522] cursor-pointer">
          <input
            type="checkbox"
            checked={bestSellerOnly}
            onChange={(e) => setBestSellerOnly(e.target.checked)}
            className="accent-[#24140F]"
          />
          Best Sellers Only
        </label>
        <label className="flex items-center gap-2 text-sm text-[#593522] cursor-pointer">
          <input
            type="checkbox"
            checked={saleOnly}
            onChange={(e) => setSaleOnly(e.target.checked)}
            className="accent-[#9E3E30]"
          />
          On Sale
        </label>
        <label className="flex items-center gap-2 text-sm text-[#593522] cursor-pointer">
          <input
            type="checkbox"
            checked={newOnly}
            onChange={(e) => setNewOnly(e.target.checked)}
            className="accent-[#24140F]"
          />
          New Arrivals
        </label>
      </div>
    </div>
  );

  return (
    <div className="bg-[#FFFCF8] min-h-[75vh]">
      {/* Page Banner */}
      <section className="bg-[#F8F3EC] border-b border-[#E9DFD3] py-10 lg:py-14 px-5 lg:px-10">
        <div className="max-w-[1440px] mx-auto">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-medium">
            Night Candy Boutique
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#24140F] mt-2 capitalize">
            {activeCategoryName}
          </h1>
          {search && (
            <p className="text-sm text-[#593522] mt-2">
              Showing results for &ldquo;{search}&rdquo;
            </p>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-10 lg:py-14 flex flex-col lg:flex-row gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-32">
            <FilterPanel />
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E9DFD3]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-[#E9DFD3] text-xs uppercase tracking-[0.12em] font-medium text-[#24140F]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
              <span className="text-sm text-[#593522] tabular-nums">
                {products.length} {products.length === 1 ? 'product' : 'products'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="sort-select" className="text-xs uppercase tracking-[0.1em] text-[#593522]">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 bg-[#FFFCF8] border border-[#E9DFD3] text-sm text-[#24140F] focus:outline-none focus:border-[#C69A63]"
              >
                <option value="featured">Featured</option>
                <option value="popularity">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[340px] bg-[#F8F3EC] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center bg-[#F8F3EC]/50 border border-[#E9DFD3]">
              <h2 className="font-serif text-2xl text-[#24140F]">No matching items found</h2>
              <p className="text-sm text-[#593522]/80 mt-2">
                Try broadening your price range or clearing a category filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-7 py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
              >
                View All Products
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.slice(0, visibleCount).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {visibleCount < products.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((v) => v + 6)}
                    className="px-8 py-3.5 border border-[#24140F] text-[#24140F] hover:bg-[#24140F] hover:text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium transition-colors"
                  >
                    Load More Products
                  </button>
                </div>
              )}
              <p className="mt-10 text-[12px] text-[#593522]/70">
                Conceptual products and proposed retail prices. Product samples, specifications,
                costs and regulatory suitability must be confirmed before launch.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <div
            className="absolute inset-0 bg-[#24140F]/55"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] h-full bg-[#FFFCF8] p-6 overflow-y-auto shadow-2xl">
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </aside>
        </div>
      )}
    </div>
  );
};
