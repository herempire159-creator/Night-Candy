import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  banners,
  categories,
  coupons,
  orderItems,
  orders,
  products,
  reviews,
} from './schema.ts';

const IMG = {
  heroBox: '/src/assets/images/hero_luxury_box_1798303649379.jpg',
  truffles: '/src/assets/images/product_signature_truffles_1798303649597.jpg',
  darkBar: '/src/assets/images/product_dark_bar_70_1798303650535.jpg',
  hazelnut: '/src/assets/images/product_hazelnut_crunch_1798303650568.jpg',
  giftBox: '/src/assets/images/product_luxury_gift_box_1798303651154.jpg',
  darkSquares: '/src/assets/images/crop_dark_squares.jpg',
  trufflesMacro: '/src/assets/images/crop_truffles_macro.jpg',
  rubyAssortment: '/src/assets/images/crop_ruby_assortment.jpg',
  rubyHero: '/src/assets/images/crop_ruby_hero.jpg',
  subscribeDark: '/src/assets/images/crop_subscribe_dark.jpg',
  pralineChamomile: '/src/assets/images/crop_praline_chamomile.jpg',
  hazelnutMacro: '/src/assets/images/crop_hazelnut_macro.jpg',
  ribbonBow: '/src/assets/images/crop_ribbon_bow.jpg',
  occasionWide: '/src/assets/images/crop_occasion_wide.jpg',
};

let seedPromise: Promise<void> | null = null;
let seededOnce = false;

export async function ensureSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingCats = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
      if ((existingCats[0]?.count ?? 0) > 0) {
        seededOnce = true;
        return;
      }

      await db
        .insert(categories)
        .values([
          {
            slug: 'chocolate-bars',
            name: 'Chocolate Bars',
            description: 'Single-origin dark, silky milk, and roasted nut bars.',
            imageUrl: IMG.darkBar,
            sortOrder: 1,
          },
          {
            slug: 'truffles',
            name: 'Truffles',
            description: 'Hand-rolled ganache truffles dusted in cocoa and gold leaf.',
            imageUrl: IMG.trufflesMacro,
            sortOrder: 2,
          },
          {
            slug: 'gift-boxes',
            name: 'Gift Boxes',
            description: 'Ribbon-tied keepsake boxes for unforgettable celebrations.',
            imageUrl: IMG.giftBox,
            sortOrder: 3,
          },
          {
            slug: 'dark-chocolate',
            name: 'Dark Chocolate',
            description: 'Rich single-estate 70% to 85% cacao bars and squares.',
            imageUrl: IMG.darkSquares,
            sortOrder: 4,
          },
          {
            slug: 'milk-chocolate',
            name: 'Milk Chocolate',
            description: 'Velvety Alpine milk assortments and praline classics.',
            imageUrl: IMG.hazelnutMacro,
            sortOrder: 5,
          },
          {
            slug: 'chocolate-baskets',
            name: 'Chocolate Baskets',
            description: 'Abundant curated hampers packed with bestselling favorites.',
            imageUrl: IMG.pralineChamomile,
            sortOrder: 6,
          },
          {
            slug: 'personalized',
            name: 'Personalized',
            description: 'Custom monogram sleeves and handwritten occasion notes.',
            imageUrl: IMG.rubyAssortment,
            sortOrder: 7,
          },
          {
            slug: 'corporate-gifts',
            name: 'Corporate Gifts',
            description: 'Tailored client appreciation boxes and executive hampers.',
            imageUrl: IMG.ribbonBow,
            sortOrder: 8,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(products)
        .values([
          {
            slug: 'signature-truffle-box',
            name: 'Signature Truffle Box',
            subtitle: '16 Pieces',
            categorySlug: 'truffles',
            collection: 'luxury',
            chocolateType: 'assorted',
            priceCents: 2499,
            compareAtPriceCents: 2999,
            description:
              'Our flagship keepsake assortment featuring sixteen hand-rolled Belgian ganache truffles infused with Tahitian vanilla, dark espresso, salted caramel, roasted pistachio, and delicate edible gold shimmer.',
            ingredients:
              'Dark chocolate (cocoa mass, cane sugar, cocoa butter, sunflower lecithin), heavy cream, Piedmont hazelnuts, roasted pistachios, fleur de sel, espresso extract, natural vanilla bean.',
            weight: '220g',
            pieceCount: '16 Pieces',
            imageUrl: IMG.truffles,
            galleryJson: JSON.stringify([IMG.truffles, IMG.trufflesMacro, IMG.rubyAssortment]),
            stockQuantity: 84,
            ratingAvg: '4.92',
            reviewCount: 1256,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'dark-chocolate-bar-70',
            name: 'Dark Chocolate Bar',
            subtitle: '70% Cocoa',
            categorySlug: 'dark-chocolate',
            collection: 'dark',
            chocolateType: 'dark',
            priceCents: 899,
            compareAtPriceCents: null,
            description:
              'Crafted from single-origin Ecuadorian Arriba cacao beans roasted in small batches. Notes of dark cherry, toasted almond, and warm cedar unfold with an unmistakable velvety snap.',
            ingredients:
              'Organic Ecuadorian cacao mass, unrefined cane sugar, pure cocoa butter, whole vanilla bean.',
            weight: '100g',
            pieceCount: '1 Bar (12 Squares)',
            imageUrl: IMG.darkBar,
            galleryJson: JSON.stringify([IMG.darkBar, IMG.darkSquares]),
            stockQuantity: 160,
            ratingAvg: '4.88',
            reviewCount: 842,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'milk-chocolate-assortment',
            name: 'Milk Chocolate Assortment',
            subtitle: '24 Pieces',
            categorySlug: 'milk-chocolate',
            collection: 'birthday',
            chocolateType: 'milk',
            priceCents: 2999,
            compareAtPriceCents: null,
            description:
              'Twenty-four silky milk chocolate pralines and ganaches crafted with slow-simmered caramel, buttered hazelnut gianduja, toasted feuilletine, and whipped honey cream.',
            ingredients:
              'Whole milk powder, cocoa butter, cane sugar, cocoa mass, hazelnut paste, caramel, sea salt, natural vanilla.',
            weight: '320g',
            pieceCount: '24 Pieces',
            imageUrl: IMG.rubyAssortment,
            galleryJson: JSON.stringify([IMG.rubyAssortment, IMG.heroBox, IMG.truffles]),
            stockQuantity: 62,
            ratingAvg: '4.91',
            reviewCount: 1125,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'hazelnut-crunch-bar',
            name: 'Hazelnut Crunch Bar',
            subtitle: 'Milk Chocolate',
            categorySlug: 'chocolate-bars',
            collection: 'luxury',
            chocolateType: 'milk',
            priceCents: 999,
            compareAtPriceCents: 1199,
            description:
              'Generous whole roasted Piedmont hazelnuts folded into velvety 38% milk chocolate with crisp caramelized wafer shards for an unforgettable crunch in every square.',
            ingredients:
              'Milk chocolate (sugar, cocoa butter, whole milk powder, cocoa mass), whole roasted hazelnuts (26%), crispy crepe dentelle.',
            weight: '120g',
            pieceCount: '1 Thick Bar',
            imageUrl: IMG.hazelnut,
            galleryJson: JSON.stringify([IMG.hazelnut, IMG.hazelnutMacro]),
            stockQuantity: 112,
            ratingAvg: '4.86',
            reviewCount: 753,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'luxury-gift-box-36',
            name: 'Luxury Gift Box',
            subtitle: '36 Pieces',
            categorySlug: 'gift-boxes',
            collection: 'corporate',
            chocolateType: 'assorted',
            priceCents: 4999,
            compareAtPriceCents: 5800,
            description:
              'Our grand double-tier gift box wrapped in signature dark espresso linen paper and finished with a hand-tied bronze satin ribbon. Curated with 36 master chocolatier creations.',
            ingredients:
              'Assorted dark, milk, and white Belgian couverture, Piedmont hazelnuts, Valencia almonds, Madagascar vanilla, raspberry puree, salted caramel, edible 24k gold dust.',
            weight: '480g',
            pieceCount: '36 Pieces',
            imageUrl: IMG.giftBox,
            galleryJson: JSON.stringify([IMG.giftBox, IMG.ribbonBow, IMG.heroBox]),
            stockQuantity: 45,
            ratingAvg: '4.96',
            reviewCount: 2031,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'chocolate-covered-almonds',
            name: 'Chocolate Covered Almonds',
            subtitle: '200g',
            categorySlug: 'chocolate-baskets',
            collection: 'festive',
            chocolateType: 'dark',
            priceCents: 1299,
            compareAtPriceCents: null,
            description:
              'Slow-roasted California almonds tumbled through multiple layers of rich 64% dark chocolate and delicately dusted with unsweetened Dutch-process cocoa powder.',
            ingredients:
              'Roasted whole almonds, dark chocolate (cocoa mass, cane sugar, cocoa butter), cocoa powder, subtle sea salt.',
            weight: '200g',
            pieceCount: 'Approx. 45 Pieces',
            imageUrl: IMG.trufflesMacro,
            galleryJson: JSON.stringify([IMG.trufflesMacro, IMG.darkSquares]),
            stockQuantity: 98,
            ratingAvg: '4.85',
            reviewCount: 642,
            isBestSeller: true,
            isNewArrival: false,
            isOnSale: false,
            isFeatured: false,
          },
          {
            slug: 'valentines-heart-collection',
            name: "Valentine's Heart Collection",
            subtitle: '20 Pieces',
            categorySlug: 'personalized',
            collection: 'valentines',
            chocolateType: 'assorted',
            priceCents: 3899,
            compareAtPriceCents: 4400,
            description:
              'A romantic ensemble featuring our glossy ruby-glazed raspberry heart centerpiece surrounded by champagne truffles, rosewater dark ganaches, and gold-leaf pralines.',
            ingredients:
              'Dark and milk chocolate couverture, raspberry coulis, Marc de Champagne cream, rose essence, hazelnut praline.',
            weight: '275g',
            pieceCount: '20 Pieces',
            imageUrl: IMG.rubyHero,
            galleryJson: JSON.stringify([IMG.rubyHero, IMG.heroBox, IMG.rubyAssortment]),
            stockQuantity: 36,
            ratingAvg: '4.94',
            reviewCount: 418,
            isBestSeller: false,
            isNewArrival: true,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'chamomile-praline-hamper',
            name: 'Chamomile Praline Gift Hamper',
            subtitle: '28 Pieces',
            categorySlug: 'chocolate-baskets',
            collection: 'birthday',
            chocolateType: 'assorted',
            priceCents: 5499,
            compareAtPriceCents: null,
            description:
              'Presented with dried botanical chamomile accents and a champagne silk bow, this celebration hamper pairs honey-infused milk pralines with gold-dusted walnut medallions.',
            ingredients:
              'Assorted dark and milk chocolate, wildflower honey, California walnuts, toasted hazelnuts, organic chamomile infusion.',
            weight: '390g',
            pieceCount: '28 Pieces',
            imageUrl: IMG.pralineChamomile,
            galleryJson: JSON.stringify([IMG.pralineChamomile, IMG.occasionWide, IMG.giftBox]),
            stockQuantity: 28,
            ratingAvg: '4.95',
            reviewCount: 312,
            isBestSeller: false,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'single-origin-85-noir',
            name: 'Single-Origin 85% Noir Squares',
            subtitle: '85% Cocoa',
            categorySlug: 'dark-chocolate',
            collection: 'dark',
            chocolateType: 'dark',
            priceCents: 1499,
            compareAtPriceCents: null,
            description:
              'Intense, velvety tasting squares crafted from rare Peruvian Marañón canyon cacao. Low sugar with bold notes of roasted espresso, blackberry, and warm spice.',
            ingredients: 'Single-origin Peruvian cacao mass, organic cane sugar, pure cocoa butter.',
            weight: '150g',
            pieceCount: '18 Squares',
            imageUrl: IMG.darkSquares,
            galleryJson: JSON.stringify([IMG.darkSquares, IMG.darkBar]),
            stockQuantity: 75,
            ratingAvg: '4.89',
            reviewCount: 289,
            isBestSeller: false,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: false,
          },
          {
            slug: 'executive-corporate-chest',
            name: 'Executive Corporate Gift Box',
            subtitle: '48 Pieces',
            categorySlug: 'corporate-gifts',
            collection: 'corporate',
            chocolateType: 'assorted',
            priceCents: 7499,
            compareAtPriceCents: 8900,
            description:
              'Designed for client appreciation, boardroom gifting, and milestone celebrations. Double-wrapped in espresso linen with customizable ribbon and embossed message card.',
            ingredients:
              'Dark, milk, and white Belgian chocolate assortment with signature nuts, caramel, espresso, and fruit ganache fillings.',
            weight: '640g',
            pieceCount: '48 Pieces',
            imageUrl: IMG.ribbonBow,
            galleryJson: JSON.stringify([IMG.ribbonBow, IMG.giftBox, IMG.heroBox]),
            stockQuantity: 40,
            ratingAvg: '4.97',
            reviewCount: 534,
            isBestSeller: false,
            isNewArrival: false,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'piedmont-gianduja-slab',
            name: 'Piedmont Gianduja Tasting Slab',
            subtitle: 'Milk & Hazelnut',
            categorySlug: 'milk-chocolate',
            collection: 'festive',
            chocolateType: 'milk',
            priceCents: 1699,
            compareAtPriceCents: null,
            description:
              'Stone-ground roasted hazelnuts blended smoothly with warm milk chocolate and crisp caramelized crunch, hand-cut into generous sharable tasting slabs.',
            ingredients: 'Milk chocolate, roasted Piedmont hazelnuts (34%), caramelized sugar crisp, sea salt.',
            weight: '180g',
            pieceCount: '2 Tasting Slabs',
            imageUrl: IMG.hazelnutMacro,
            galleryJson: JSON.stringify([IMG.hazelnutMacro, IMG.hazelnut]),
            stockQuantity: 66,
            ratingAvg: '4.87',
            reviewCount: 204,
            isBestSeller: false,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: false,
          },
          {
            slug: 'grand-atelier-reserve',
            name: 'Grand Atelier Reserve Box',
            subtitle: '24 Pieces',
            categorySlug: 'gift-boxes',
            collection: 'luxury',
            chocolateType: 'assorted',
            priceCents: 4499,
            compareAtPriceCents: null,
            description:
              'An intimate tasting journey showcasing our master chocolatier’s seasonal creations, including aged rum dark ganache, caramelized white chocolate, and gold-leaf truffle pearls.',
            ingredients:
              'Couverture dark, milk, and caramelized white chocolate, cream, butter, spices, tree nuts, real fruit reductions.',
            weight: '340g',
            pieceCount: '24 Pieces',
            imageUrl: IMG.subscribeDark,
            galleryJson: JSON.stringify([IMG.subscribeDark, IMG.heroBox, IMG.truffles]),
            stockQuantity: 52,
            ratingAvg: '4.93',
            reviewCount: 387,
            isBestSeller: false,
            isNewArrival: false,
            isOnSale: false,
            isFeatured: true,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(banners)
        .values([
          {
            slot: 'hero_1',
            eyebrow: 'INDULGE IN LUXURY',
            headline: 'Made with Passion,\nShared with Love.',
            highlightText: 'Love.',
            description:
              'Premium handcrafted chocolates made with the finest ingredients for unforgettable moments.',
            ctaText: 'SHOP NOW',
            ctaLink: '/shop',
            secondaryCtaText: 'EXPLORE COLLECTIONS',
            secondaryCtaLink: '/collections',
            imageUrl: IMG.heroBox,
            active: true,
            sortOrder: 1,
          },
          {
            slot: 'hero_2',
            eyebrow: 'SINGLE-ORIGIN CRAFT',
            headline: 'The Art of\nFine Chocolate.',
            highlightText: 'Fine Chocolate.',
            description:
              'Discover small-batch Ecuadorian cacao bars and velvety gold-dusted ganache truffles.',
            ctaText: 'SHOP DARK CHOCOLATE',
            ctaLink: '/shop?category=dark-chocolate',
            secondaryCtaText: 'OUR STORY',
            secondaryCtaLink: '/about',
            imageUrl: IMG.subscribeDark,
            active: true,
            sortOrder: 2,
          },
          {
            slot: 'hero_3',
            eyebrow: 'BESPOKE GIFTING',
            headline: 'Every Moment Deserves\nSomething Special.',
            highlightText: 'Something Special.',
            description:
              'Curated keepsake gift boxes tied with satin ribbons for birthdays, anniversaries, and clients.',
            ctaText: 'SHOP GIFT BOXES',
            ctaLink: '/gift-boxes',
            secondaryCtaText: 'CORPORATE GIFTS',
            secondaryCtaLink: '/shop?category=corporate-gifts',
            imageUrl: IMG.occasionWide,
            active: true,
            sortOrder: 3,
          },
          {
            slot: 'promo_left',
            eyebrow: '',
            headline: 'SUBSCRIBE & SAVE',
            highlightText: '',
            description: 'Get 10% off your first box and exclusive seasonal perks.',
            ctaText: 'EXPLORE SUBSCRIPTIONS',
            ctaLink: '/collections?collection=luxury',
            secondaryCtaText: '',
            secondaryCtaLink: '',
            imageUrl: IMG.subscribeDark,
            active: true,
            sortOrder: 4,
          },
          {
            slot: 'promo_right',
            eyebrow: '',
            headline: 'PERFECT FOR EVERY OCCASION',
            highlightText: '',
            description: 'Birthdays, Anniversaries, Holidays & More.',
            ctaText: 'SHOP GIFT BOXES',
            ctaLink: '/gift-boxes',
            secondaryCtaText: '',
            secondaryCtaLink: '',
            imageUrl: IMG.occasionWide,
            active: true,
            sortOrder: 5,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(coupons)
        .values([
          {
            code: 'CHOCO10',
            discountType: 'percent',
            discountValue: 10,
            minOrderCents: 0,
            active: true,
            usageCount: 142,
          },
          {
            code: 'LUXURY20',
            discountType: 'percent',
            discountValue: 20,
            minOrderCents: 5000,
            active: true,
            usageCount: 38,
          },
          {
            code: 'SWEET15',
            discountType: 'fixed',
            discountValue: 1500,
            minOrderCents: 7500,
            active: true,
            usageCount: 19,
          },
        ])
        .onConflictDoNothing();

      const allProducts = await db.select().from(products);
      const bySlug = new Map(allProducts.map((p) => [p.slug, p]));

      const truffleBox = bySlug.get('signature-truffle-box');
      const darkBar = bySlug.get('dark-chocolate-bar-70');
      const giftBox36 = bySlug.get('luxury-gift-box-36');
      const hazelnut = bySlug.get('hazelnut-crunch-bar');

      const seedReviews = [
        truffleBox && {
          productId: truffleBox.id,
          authorName: 'Camille Laurent',
          rating: 5,
          title: 'Unmatched ganache texture',
          comment:
            'Every single truffle melts effortlessly. The presentation feels like stepping into a boutique chocolatier in Paris.',
          verifiedPurchase: true,
        },
        truffleBox && {
          productId: truffleBox.id,
          authorName: 'Daniel Mercer',
          rating: 5,
          title: 'Arrived chilled and immaculate',
          comment:
            'Ordered for our anniversary dinner. The packaging, bronze ribbon, and flavor balance exceeded every expectation.',
          verifiedPurchase: true,
        },
        darkBar && {
          productId: darkBar.id,
          authorName: 'Sofia Chen',
          rating: 5,
          title: 'Clean, complex 70% finish',
          comment:
            'Rich cocoa depth without bitterness. I keep two bars in the pantry at all times.',
          verifiedPurchase: true,
        },
        giftBox36 && {
          productId: giftBox36.id,
          authorName: 'Marcus Holloway',
          rating: 5,
          title: 'Best client gift we have sent',
          comment:
            'Ordered twelve boxes for our leadership team. Multiple clients emailed personally to ask where they came from.',
          verifiedPurchase: true,
        },
        hazelnut && {
          productId: hazelnut.id,
          authorName: 'Hannah Brooks',
          rating: 5,
          title: 'Whole hazelnuts in every bite',
          comment:
            'The crunch paired with silky milk chocolate is extraordinary. Gone far too quickly!',
          verifiedPurchase: true,
        },
      ].filter((r): r is NonNullable<typeof r> => Boolean(r));

      if (seedReviews.length > 0) {
        await db.insert(reviews).values(seedReviews);
      }

      if (truffleBox && giftBox36 && darkBar) {
        const existingOrders = await db
          .select({ id: orders.id })
          .from(orders)
          .where(eq(orders.orderNumber, 'CL-1001'))
          .limit(1);

        if (existingOrders.length === 0) {
          const [order1] = await db
            .insert(orders)
            .values({
              orderNumber: 'CL-1001',
              customerEmail: 'eleanor@example.com',
              customerName: 'Eleanor Vance',
              customerPhone: '+1 (555) 234-8910',
              shippingAddress: '412 Madison Ave, Apt 8B',
              shippingCity: 'New York',
              shippingState: 'NY',
              shippingPostal: '10017',
              shippingCountry: 'United States',
              deliveryMethod: 'express',
              paymentMethod: 'stripe_pending',
              paymentStatus: 'demo_pending',
              orderStatus: 'delivered',
              subtotalCents: 7498,
              discountCents: 750,
              shippingCents: 0,
              totalCents: 6748,
              couponCode: 'CHOCO10',
              giftNote: 'Happy Anniversary!',
            })
            .returning();

          await db.insert(orderItems).values([
            {
              orderId: order1.id,
              productId: giftBox36.id,
              productName: giftBox36.name,
              productImage: giftBox36.imageUrl,
              unitPriceCents: giftBox36.priceCents,
              quantity: 1,
            },
            {
              orderId: order1.id,
              productId: truffleBox.id,
              productName: truffleBox.name,
              productImage: truffleBox.imageUrl,
              unitPriceCents: truffleBox.priceCents,
              quantity: 1,
            },
          ]);

          const [order2] = await db
            .insert(orders)
            .values({
              orderNumber: 'CL-1002',
              customerEmail: 'james.wright@example.com',
              customerName: 'James Wright',
              customerPhone: '+1 (555) 892-3312',
              shippingAddress: '88 Newbury Street',
              shippingCity: 'Boston',
              shippingState: 'MA',
              shippingPostal: '02116',
              shippingCountry: 'United States',
              deliveryMethod: 'standard',
              paymentMethod: 'cod',
              paymentStatus: 'pending',
              orderStatus: 'processing',
              subtotalCents: 5396,
              discountCents: 0,
              shippingCents: 0,
              totalCents: 5396,
              couponCode: null,
              giftNote: 'Enjoy these artisan bars.',
            })
            .returning();

          await db.insert(orderItems).values([
            {
              orderId: order2.id,
              productId: darkBar.id,
              productName: darkBar.name,
              productImage: darkBar.imageUrl,
              unitPriceCents: darkBar.priceCents,
              quantity: 6,
            },
          ]);
        }
      }

      seededOnce = true;
    } catch (error) {
      seedPromise = null;
      console.error('Database seeding failed:', error);
      throw new Error('Failed to initialize catalog data.', { cause: error });
    }
  })();

  return seedPromise;
}
