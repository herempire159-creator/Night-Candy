import React, { useState } from 'react';
import {
  Instagram,
  Facebook,
  Youtube,
  Share2,
  Truck,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { useStore } from '../context/StoreContext.tsx';

export const Footer: React.FC = () => {
  const { navigate } = useStore();
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-[#24140F] text-[#E9DFD3]">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="lg:col-span-3 space-y-5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A63]"
            >
              <BrandLogo variant="light" />
            </button>
            <p className="text-[13px] leading-relaxed text-[#E9DFD3]/75 max-w-[260px]">
              Intimacy chocolates, wellness essentials, couple games, and curated romantic gift kits
              — crafted for closer nights and delivered discreetly.
            </p>
            <div className="flex items-center gap-4 pt-1">
              {[
                { label: 'Instagram', icon: Instagram },
                { label: 'Facebook', icon: Facebook },
                { label: 'Pinterest', icon: Share2 },
                { label: 'YouTube', icon: Youtube },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => navigate('/contact')}
                  aria-label={`Night Candy ${label}`}
                  className="w-8 h-8 border border-[#E9DFD3]/20 flex items-center justify-center text-[#E9DFD3]/80 hover:text-[#C69A63] hover:border-[#C69A63] transition-colors"
                >
                  <Icon className="w-4 h-4" strokeWidth={1.6} />
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] tracking-[0.16em] uppercase font-sans font-semibold text-[#C69A63] mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#E9DFD3]/80">
              {[
                ['All Launch Products', '/shop'],
                ['Night Bites (Chocolates)', '/shop?category=night-bites'],
                ['Night Care (Wellness)', '/shop?category=night-care'],
                ['Night Play (Couple Games)', '/shop?category=night-play'],
                ['Night Desire (Pleasure)', '/shop?category=night-desire'],
                ['Night Boxes (Gift Kits)', '/gift-boxes'],
                ['Sale', '/shop?sale=true'],
              ].map(([label, href]) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => navigate(href)}
                    className="hover:text-[#FFFCF8] transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] tracking-[0.16em] uppercase font-sans font-semibold text-[#C69A63] mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#E9DFD3]/80">
              {[
                ['FAQs', '/contact#faq'],
                ['Shipping & Delivery', '/contact#shipping'],
                ['Returns & Refunds', '/contact#returns'],
                ['Track Your Order', '/account'],
                ['Payment Methods', '/contact#faq'],
                ['Contact Us', '/contact'],
              ].map(([label, href]) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => navigate(href)}
                    className="hover:text-[#FFFCF8] transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: About Us */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] tracking-[0.16em] uppercase font-sans font-semibold text-[#C69A63] mb-4">
              About Us
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#E9DFD3]/80">
              {[
                ['Our Story', '/about'],
                ['Ingredients', '/about#ingredients'],
                ['Sustainability', '/about#craftsmanship'],
                ['Reviews', '/shop?bestSeller=true'],
                ['Collections', '/collections'],
                ['Careers', '/contact'],
              ].map(([label, href]) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => navigate(href)}
                    className="hover:text-[#FFFCF8] transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Promises (Matches screenshot right column) */}
          <div className="lg:col-span-3 space-y-5 lg:pl-4 lg:border-l lg:border-[#E9DFD3]/10">
            {[
              { icon: Truck, title: 'FREE SHIPPING', sub: 'On orders over ₹999' },
              { icon: RefreshCw, title: 'DISCREET DELIVERY', sub: 'Plain outer packaging' },
              { icon: ShieldCheck, title: 'SAFE & PRIVATE', sub: 'No card data stored' },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-start gap-3.5">
                <Icon className="w-5 h-5 text-[#C69A63] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="text-[12px] tracking-[0.12em] font-semibold text-[#FFFCF8]">
                    {title}
                  </div>
                  <div className="text-[12px] text-[#E9DFD3]/70 mt-0.5">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Payment Strip */}
      <div className="border-t border-[#E9DFD3]/12">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#E9DFD3]/65">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <span>© {new Date().getFullYear()} Night Candy. All Rights Reserved.</span>
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="hover:text-[#FFFCF8] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="hover:text-[#FFFCF8] transition-colors"
            >
              Terms &amp; Conditions
            </button>
          </div>

          <div className="flex items-center gap-2">
            {['UPI', 'VISA', 'Mastercard', 'RuPay', 'COD'].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 text-[10px] font-semibold tracking-wider border border-[#E9DFD3]/20 text-[#E9DFD3]/85 bg-[#321B14]"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#24140F]/70 p-4">
          <div className="bg-[#FFFCF8] text-[#24140F] max-w-lg w-full border border-[#E9DFD3] shadow-2xl p-6 sm:p-8 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#E9DFD3]">
              <h3 className="font-serif text-2xl font-medium">
                {policyModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="p-1.5 text-[#593522] hover:text-[#24140F]"
                aria-label="Close policy dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 text-sm leading-relaxed text-[#593522] space-y-3">
              {policyModal === 'privacy' ? (
                <>
                  <p>
                    Night Candy respects your privacy. We collect only the contact and shipping
                    details required to fulfill your chocolate orders and optional newsletter
                    subscriptions.
                  </p>
                  <p>
                    We never store payment card numbers on our servers. All online card processing
                    is delegated to PCI-compliant external payment providers when live keys are
                    configured.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All Night Candy launch products and retail prices shown here are conceptual.
                    Product samples, specifications, costs, and regulatory suitability must be
                    confirmed prior to commercial release.
                  </p>
                  <p>
                    Orders over ₹999 qualify for complimentary discreet standard shipping in plain
                    unmarked outer packaging.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
