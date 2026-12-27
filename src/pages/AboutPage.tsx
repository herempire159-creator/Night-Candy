import React from 'react';
import { Award, HeartHandshake, Lock, Package } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { useStore } from '../context/StoreContext.tsx';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="bg-[#FFFCF8]">
      {/* Hero */}
      <section className="relative bg-[#24140F] text-[#FFFCF8] py-20 lg:py-28 px-5 lg:px-10 overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src="/src/assets/images/nc_hero_banner_1798364787380.jpg"
            alt="Night Candy launch collection packaging"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#24140F]/80 to-[#24140F]" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#C69A63] font-medium">
            Our Brand Positioning
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium mt-4 leading-tight">
            Elevated Intimacy, Thoughtfully Packaged.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#E9DFD3]/90 leading-relaxed">
            Night Candy brings together five purposeful categories — intimacy chocolates, wellness,
            couple games, pleasure accessories, and curated gift kits — starting with a focused
            8-product launch collection.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="aspect-[4/3] overflow-hidden bg-[#F8F3EC] border border-[#E9DFD3]">
          <SafeImage
            src="/src/assets/images/nc_night_box_branded_1798364854067.jpg"
            alt="Night Candy multi-tier keepsake gift box"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-5">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
            Launch Philosophy
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
            Eight Recognisable Essentials, Not Thirty Cluttered SKUs
          </h2>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            Rather than overwhelming new customers with dozens of generic items, Night Candy is
            designed to launch with eight memorable products dressed in unmistakable espresso,
            cream, and champagne-gold packaging stamped with our crescent-moon chocolate emblem.
          </p>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            Every box feels gift-worthy — whether opened on a first night, an anniversary, or a
            quiet evening in.
          </p>
          <p className="text-xs text-[#593522]/70">
            Conceptual products and proposed retail prices. Product samples, specifications, costs
            and regulatory suitability must be confirmed before launch.
          </p>
        </div>
      </section>

      {/* Four Pillars */}
      <section id="ingredients" className="bg-[#F8F3EC] border-y border-[#E9DFD3] py-16 lg:py-20 px-5 lg:px-10">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
              Built on Design, Trust &amp; Discretion
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                title: 'Signature Packaging',
                desc: 'Unified deep espresso, ivory, and champagne-gold foil branding featuring the Night Candy emblem.',
              },
              {
                icon: HeartHandshake,
                title: 'Modern Intimacy',
                desc: 'Thoughtful, tasteful products designed to make connection feel natural, playful, and refined.',
              },
              {
                icon: Lock,
                title: 'Discreet Outer Boxes',
                desc: 'Ships in plain unmarked outer packaging so every order arrives privately at your doorstep.',
              },
              {
                icon: Package,
                title: 'Gift-Ready Kits',
                desc: 'Ribbon-tied Night Boxes curated for First Nights, Anniversaries, Date Nights, and Self-Love.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#FFFCF8] border border-[#E9DFD3] p-6 space-y-3">
                <Icon className="w-6 h-6 text-[#9A6F40]" strokeWidth={1.5} />
                <h3 className="font-serif text-xl text-[#24140F]">{title}</h3>
                <p className="text-sm text-[#593522] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship CTA */}
      <section id="craftsmanship" className="max-w-[1440px] mx-auto px-5 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-5 order-2 lg:order-1">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
            Launch Collection
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
            Explore All Five Categories Today
          </h2>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            From Night Bites dark chocolate at ₹299 to Night Pulse at ₹1,499 and our curated Night
            Box at ₹999 — discover the complete launch lineup.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14]"
            >
              Shop Launch Collection
            </button>
            <button
              type="button"
              onClick={() => navigate('/gift-boxes')}
              className="px-7 py-3.5 border border-[#24140F] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#24140F] hover:text-[#FFFCF8] transition-colors"
            >
              Explore Night Boxes
            </button>
          </div>
        </div>
        <div className="aspect-[4/3] overflow-hidden bg-[#F8F3EC] border border-[#E9DFD3] order-1 lg:order-2">
          <SafeImage
            src="/src/assets/images/nc_night_bites_branded_1798364879053.jpg"
            alt="Night Bites dark intimacy chocolate box"
            className="w-full h-full object-cover"
          />
        </div>
      </section>
    </div>
  );
};
