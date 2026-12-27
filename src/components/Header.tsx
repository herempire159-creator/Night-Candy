import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Menu,
  RefreshCw,
  Search,
  ShoppingBag,
  Tag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { useStore } from '../context/StoreContext.tsx';

const ANNOUNCEMENTS = [
  { icon: Truck, text: 'FREE DISCREET SHIPPING OVER ₹999', highlight: '' },
  { icon: Tag, text: '10% OFF FIRST ORDER | CODE: ', highlight: 'NIGHT10' },
  { icon: RefreshCw, text: 'DISCREET & SECURE PACKAGING', highlight: '' },
];

const DROPDOWN_MENUS = {
  shop: [
    { label: 'All 8 Launch Products', href: '/shop' },
    { label: 'Night Bites – Chocolates (₹199–₹499)', href: '/shop?category=night-bites' },
    { label: 'Night Care – Wellness (₹149–₹599)', href: '/shop?category=night-care' },
    { label: 'Night Play – Couple Games (₹199–₹699)', href: '/shop?category=night-play' },
    { label: 'Night Desire – Pleasure (₹499–₹2,499)', href: '/shop?category=night-desire' },
    { label: 'Night Boxes – Gift Kits (₹599–₹2,499)', href: '/shop?category=night-boxes' },
  ],
  collections: [
    { label: 'Night Bites – Intimacy Chocolates', href: '/collections?collection=bites' },
    { label: 'Night Care – Intimate Wellness', href: '/collections?collection=care' },
    { label: 'Night Play – Couple Games', href: '/collections?collection=play' },
    { label: 'Night Desire – Pleasure Products', href: '/collections?collection=desire' },
    { label: 'Night Boxes – Curated Gift Kits', href: '/collections?collection=boxes' },
  ],
  gifts: [
    { label: 'All Night Boxes', href: '/gift-boxes' },
    { label: 'First Night Box', href: '/gift-boxes?theme=first-night' },
    { label: 'Couple Connection Box', href: '/gift-boxes?theme=couple-connection' },
    { label: 'Romantic Date Night Box', href: '/gift-boxes?theme=date-night' },
    { label: 'Anniversary Box', href: '/gift-boxes?theme=anniversary' },
    { label: 'Self-Love Box', href: '/gift-boxes?theme=self-love' },
    { label: 'Premium Fantasy Box', href: '/gift-boxes?theme=fantasy' },
  ],
  occasions: [
    { label: 'First Night & Honeymoon', href: '/gift-boxes?theme=first-night' },
    { label: 'Romantic Date Night', href: '/gift-boxes?theme=date-night' },
    { label: 'Anniversaries', href: '/gift-boxes?theme=anniversary' },
    { label: 'Self-Love Nights', href: '/gift-boxes?theme=self-love' },
  ],
};

export const Header: React.FC = () => {
  const {
    navigate,
    route,
    cartCount,
    setCartDrawerOpen,
    setSearchModalOpen,
    userProfile,
    setAuthModalOpen,
    isAdmin,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIndex((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const handleLink = (href: string) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
    navigate(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* SECTION 1: Slim Dark Chocolate Announcement Bar */}
      <div className="bg-[#24140F] text-[#F8F3EC] text-[10px] sm:text-[11px] tracking-[0.12em]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-10 h-9 flex items-center justify-center md:justify-between">
          {/* Desktop: All three evenly distributed */}
          <div className="hidden md:flex w-full items-center justify-between gap-4">
            {ANNOUNCEMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="inline-flex items-center gap-2 whitespace-nowrap">
                  <Icon className="w-3.5 h-3.5 text-[#C69A63] shrink-0" strokeWidth={1.6} />
                  <span>
                    {item.text}
                    {item.highlight && (
                      <strong className="text-[#C69A63] font-semibold">{item.highlight}</strong>
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mobile: Rotating single announcement */}
          <div className="flex md:hidden items-center justify-center gap-2 whitespace-nowrap truncate">
            {(() => {
              const item = ANNOUNCEMENTS[announcementIndex];
              const Icon = item.icon;
              return (
                <>
                  <Icon className="w-3.5 h-3.5 text-[#C69A63] shrink-0" strokeWidth={1.6} />
                  <span className="truncate">
                    {item.text}
                    {item.highlight && (
                      <strong className="text-[#C69A63] font-semibold">{item.highlight}</strong>
                    )}
                  </span>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* SECTION 2: Cream Main Navigation Header */}
      <div
        className={`bg-[#FFFCF8]/98 backdrop-blur-sm border-b border-[#E9DFD3] transition-shadow duration-200 ${
          scrolled ? 'shadow-sm' : ''
        }`}
        onMouseLeave={() => setActiveDropdown(null)}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-10 h-[68px] sm:h-[78px] flex items-center justify-between gap-4">
          {/* Mobile Menu Toggle + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#24140F] hover:text-[#C69A63] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleLink('/')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A63]"
              aria-label="Night Candy Home"
            >
              <BrandLogo variant="dark" />
            </button>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-[12px] tracking-[0.1em] font-medium text-[#24140F]"
            aria-label="Primary Navigation"
          >
            {/* SHOP */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('shop')}
            >
              <button
                type="button"
                onClick={() => handleLink('/shop')}
                className={`inline-flex items-center gap-1 whitespace-nowrap uppercase hover:text-[#9A6F40] transition-colors ${
                  route.startsWith('/shop') ? 'text-[#9A6F40]' : ''
                }`}
              >
                Shop
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {activeDropdown === 'shop' && (
                <div className="absolute left-0 top-full w-72 bg-[#FFFCF8] border border-[#E9DFD3] shadow-lg py-2 z-50 animate-fade-in">
                  {DROPDOWN_MENUS.shop.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLink(link.href)}
                      className="block w-full text-left px-5 py-2.5 text-[13px] tracking-normal text-[#321B14] hover:bg-[#F8F3EC] hover:text-[#24140F] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* COLLECTIONS */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('collections')}
            >
              <button
                type="button"
                onClick={() => handleLink('/collections')}
                className={`inline-flex items-center gap-1 whitespace-nowrap uppercase hover:text-[#9A6F40] transition-colors ${
                  route.startsWith('/collections') ? 'text-[#9A6F40]' : ''
                }`}
              >
                Collections
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {activeDropdown === 'collections' && (
                <div className="absolute left-0 top-full w-60 bg-[#FFFCF8] border border-[#E9DFD3] shadow-lg py-2 z-50 animate-fade-in">
                  {DROPDOWN_MENUS.collections.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLink(link.href)}
                      className="block w-full text-left px-5 py-2.5 text-[13px] tracking-normal text-[#321B14] hover:bg-[#F8F3EC] hover:text-[#24140F] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* GIFT BOXES */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('gifts')}
            >
              <button
                type="button"
                onClick={() => handleLink('/gift-boxes')}
                className={`inline-flex items-center gap-1 whitespace-nowrap uppercase hover:text-[#9A6F40] transition-colors ${
                  route.startsWith('/gift-boxes') ? 'text-[#9A6F40]' : ''
                }`}
              >
                Gift Boxes
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {activeDropdown === 'gifts' && (
                <div className="absolute left-0 top-full w-56 bg-[#FFFCF8] border border-[#E9DFD3] shadow-lg py-2 z-50 animate-fade-in">
                  {DROPDOWN_MENUS.gifts.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLink(link.href)}
                      className="block w-full text-left px-5 py-2.5 text-[13px] tracking-normal text-[#321B14] hover:bg-[#F8F3EC] hover:text-[#24140F] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* OCCASIONS */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('occasions')}
            >
              <button
                type="button"
                onClick={() => handleLink('/collections')}
                className="inline-flex items-center gap-1 whitespace-nowrap uppercase hover:text-[#9A6F40] transition-colors"
              >
                Occasions
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {activeDropdown === 'occasions' && (
                <div className="absolute left-0 top-full w-56 bg-[#FFFCF8] border border-[#E9DFD3] shadow-lg py-2 z-50 animate-fade-in">
                  {DROPDOWN_MENUS.occasions.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLink(link.href)}
                      className="block w-full text-left px-5 py-2.5 text-[13px] tracking-normal text-[#321B14] hover:bg-[#F8F3EC] hover:text-[#24140F] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleLink('/about')}
              className={`whitespace-nowrap uppercase hover:text-[#9A6F40] transition-colors ${
                route.startsWith('/about') ? 'text-[#9A6F40]' : ''
              }`}
            >
              About Us
            </button>

            <button
              type="button"
              onClick={() => handleLink('/shop?sale=true')}
              className="whitespace-nowrap uppercase text-[#9E3E30] font-semibold hover:text-[#7D2E23] transition-colors"
            >
              Sale
            </button>
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="p-2 text-[#24140F] hover:text-[#9A6F40] transition-colors"
              aria-label="Search Night Candy products"
            >
              <Search className="w-5 h-5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => (userProfile ? handleLink('/account') : setAuthModalOpen(true))}
              className="p-2 text-[#24140F] hover:text-[#9A6F40] transition-colors inline-flex items-center gap-1.5"
              aria-label={userProfile ? 'My Account' : 'Sign In / Sign Up'}
              title={userProfile ? userProfile.displayName || userProfile.email : 'Sign In / Sign Up with Google'}
            >
              <User className="w-5 h-5" strokeWidth={1.6} />
              <span className="hidden xl:inline text-[11px] uppercase tracking-[0.08em] font-medium whitespace-nowrap">
                {userProfile
                  ? (userProfile.displayName || userProfile.email.split('@')[0]).split(' ')[0]
                  : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative p-2 text-[#24140F] hover:text-[#9A6F40] transition-colors"
              aria-label={`Shopping bag with ${cartCount} items`}
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#24140F] text-[#FFFCF8] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="absolute inset-0 bg-[#24140F]/55 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[300px] max-w-[85vw] h-full bg-[#FFFCF8] border-r border-[#E9DFD3] flex flex-col shadow-xl animate-fade-in overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E9DFD3]">
              <BrandLogo variant="dark" showSubtitle={false} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#24140F]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col p-5 gap-1 text-sm text-[#24140F]">
              {[
                { label: 'Home', href: '/' },
                { label: 'Launch Collection (8 Items)', href: '/shop' },
                { label: 'Night Bites – Chocolates', href: '/shop?category=night-bites' },
                { label: 'Night Care – Wellness', href: '/shop?category=night-care' },
                { label: 'Night Play – Couple Games', href: '/shop?category=night-play' },
                { label: 'Night Desire – Pleasure', href: '/shop?category=night-desire' },
                { label: 'Night Boxes – Gift Kits', href: '/gift-boxes' },
                { label: 'Collections', href: '/collections' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact Us', href: '/contact' },
                { label: 'Sale', href: '/shop?sale=true', isSale: true },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.href)}
                  className={`text-left py-3 px-2 border-b border-[#E9DFD3]/60 font-medium ${
                    item.isSale ? 'text-[#9E3E30]' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {userProfile ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleLink('/account')}
                    className="text-left py-3 px-2 border-b border-[#E9DFD3]/60 text-[#593522]"
                  >
                    My Account & Orders
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleLink('/admin')}
                      className="text-left py-3 px-2 text-[#9A6F40] font-semibold"
                    >
                      Admin Dashboard
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="mt-4 w-full py-3 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
                >
                  Sign In / Register
                </button>
              )}
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
};
