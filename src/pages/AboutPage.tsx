import React from 'react';
import { Award, HeartHandshake, Leaf, ShieldCheck } from 'lucide-react';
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
            src="/src/assets/images/hero_luxury_box_1798303649379.jpg"
            alt="Handcrafted Night Candy atelier chocolates"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#24140F]/80 to-[#24140F]" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#C69A63] font-medium">
            Our Heritage &amp; Atelier
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium mt-4 leading-tight">
            Crafted Slowly. Shared Unforgettably.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#E9DFD3]/90 leading-relaxed">
            Night Candy was founded on a quiet conviction: fine chocolate deserves the same devotion,
            terroir, and patience as a vintage cellar or haute patisserie.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="aspect-[4/3] overflow-hidden bg-[#F8F3EC] border border-[#E9DFD3]">
          <SafeImage
            src="/src/assets/images/crop_subscribe_dark.jpg"
            alt="Night Candy signature truffle assortment"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-5">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
            Our Story
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
            From Single-Origin Farms to Keepsake Boxes
          </h2>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            Every morning in our small-batch atelier, our chocolatiers roast single-origin cacao
            beans sourced directly from family cooperatives in Ecuador and Peru. We grind slowly
            using traditional granite melangers until every crystal melts effortlessly on the
            palate.
          </p>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            Whether it is a 70% dark chocolate bar enjoyed on a quiet evening or a 36-piece satin
            gift chest marking an anniversary, each creation is finished by hand and sealed to
            preserve peak aroma.
          </p>
        </div>
      </section>

      {/* Four Pillars */}
      <section id="ingredients" className="bg-[#F8F3EC] border-y border-[#E9DFD3] py-16 lg:py-20 px-5 lg:px-10">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
              Our Ingredients &amp; Craftsmanship
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Leaf,
                title: 'Ethically Sourced Cacao',
                desc: 'Direct-trade partnerships ensure fair pricing and shade-grown biodiversity across every harvest.',
              },
              {
                icon: HeartHandshake,
                title: 'Hand-Finished Truffles',
                desc: 'Every ganache is piped, dipped, dusted, and adorned individually with roasted nuts or gold leaf.',
              },
              {
                icon: Award,
                title: 'Pure Natural Flavors',
                desc: 'Whole Piedmont hazelnuts, Tahitian vanilla bean, Alpine dairy, and zero artificial preservatives.',
              },
              {
                icon: ShieldCheck,
                title: 'Chilled Fresh Delivery',
                desc: 'Insulated packaging keeps chocolates immaculate through every climate and season.',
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
            Our Commitment to Quality
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24140F]">
            Uncompromising Elegance in Every Detail
          </h2>
          <p className="text-[15px] leading-relaxed text-[#593522]">
            From the glossy snap of tempered dark couverture to the weight of our linen-bound gift
            boxes, we obsess over every sensory detail. Taste our signature creations today.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#321B14]"
            >
              Shop the Collection
            </button>
            <button
              type="button"
              onClick={() => navigate('/gift-boxes')}
              className="px-7 py-3.5 border border-[#24140F] text-[#24140F] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#24140F] hover:text-[#FFFCF8] transition-colors"
            >
              Explore Gift Boxes
            </button>
          </div>
        </div>
        <div className="aspect-[4/3] overflow-hidden bg-[#F8F3EC] border border-[#E9DFD3] order-1 lg:order-2">
          <SafeImage
            src="/src/assets/images/product_dark_bar_70_1798303650535.jpg"
            alt="Single-origin 70% dark chocolate bar"
            className="w-full h-full object-cover"
          />
        </div>
      </section>
    </div>
  );
};
