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

export const NC_IMG = {
  heroBanner: '/src/assets/images/nc_hero_banner_1798364787380.jpg',
  heroDetail: '/src/assets/images/nc_hero_detail.jpg',
  nightBitesBox: '/src/assets/images/nc_night_bites_branded_1798364879053.jpg',
  nightBitesBar: '/src/assets/images/nc_night_bites_bar_1798364787431.jpg',
  careLineup: '/src/assets/images/nc_care_lineup_1798364789232.jpg',
  nightGlide: '/src/assets/images/nc_prod_glide.jpg',
  nightFresh: '/src/assets/images/nc_prod_fresh.jpg',
  nightTouch: '/src/assets/images/nc_prod_touch.jpg',
  nightTalk: '/src/assets/images/nc_night_talk_branded_1798364853939.jpg',
  nightDice: '/src/assets/images/nc_night_dice_branded_1798364831424.jpg',
  nightPulse: '/src/assets/images/nc_night_pulse_1798364790810.jpg',
  nightBox: '/src/assets/images/nc_night_box_branded_1798364854067.jpg',
  nightBoxAlt: '/src/assets/images/nc_night_box_1798364790235.jpg',
};

let seedPromise: Promise<void> | null = null;
let seededOnce = false;

export async function ensureSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      // Only seed automatically if database does not yet have our 5 Night Candy categories
      const existingCats = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
      if ((existingCats[0]?.count ?? 0) > 0) {
        seededOnce = true;
        return;
      }

      await db
        .insert(categories)
        .values([
          {
            slug: 'night-bites',
            name: 'Night Bites',
            description:
              'Intimacy Chocolates · ₹199–₹499. Premium dark chocolates, flavoured bars, couple collections, and special occasion packs.',
            imageUrl: NC_IMG.nightBitesBox,
            sortOrder: 1,
          },
          {
            slug: 'night-care',
            name: 'Night Care',
            description:
              'Intimate Wellness · ₹149–₹599. Water-based lubricants, intimate wash, wipes, massage oils, and personal hygiene.',
            imageUrl: NC_IMG.careLineup,
            sortOrder: 2,
          },
          {
            slug: 'night-play',
            name: 'Night Play',
            description:
              'Couple Games · ₹199–₹699. Intimacy cards, question decks, romantic dice, date-night games, and fantasy cards.',
            imageUrl: NC_IMG.nightTalk,
            sortOrder: 3,
          },
          {
            slug: 'night-desire',
            name: 'Night Desire',
            description:
              'Pleasure Products · ₹499–₹2,499. Personal massagers, couples massagers, silicone accessories, and starter kits.',
            imageUrl: NC_IMG.nightPulse,
            sortOrder: 4,
          },
          {
            slug: 'night-boxes',
            name: 'Night Boxes',
            description:
              'Curated Gift Kits · ₹599–₹2,499. First Night, Couple Connection, Romantic Date Night, Anniversary, Self-Love & Fantasy Boxes.',
            imageUrl: NC_IMG.nightBox,
            sortOrder: 5,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(products)
        .values([
          {
            slug: 'night-bites',
            name: 'Night Bites',
            subtitle: 'Chocolate Bar',
            categorySlug: 'night-bites',
            collection: 'bites',
            chocolateType: 'dark',
            priceCents: 29900,
            compareAtPriceCents: 39900,
            description:
              'Signature Night Candy intimacy chocolate crafted in rich dark couverture with embossed contour waves, finished with freeze-dried raspberry and edible gold accents. Wrapped in our signature matte espresso box stamped with the Night Candy emblem.',
            ingredients:
              'Single-origin dark chocolate (cocoa mass, cane sugar, cocoa butter, sunflower lecithin), freeze-dried raspberry, natural vanilla bean. Proposed launch concept — final ingredients and FSSAI specs to be confirmed prior to release.',
            weight: '100g',
            pieceCount: '1 Bar & Tasting Batons',
            imageUrl: NC_IMG.nightBitesBox,
            galleryJson: JSON.stringify([NC_IMG.nightBitesBox, NC_IMG.nightBitesBar]),
            stockQuantity: 120,
            ratingAvg: '4.94',
            reviewCount: 412,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'night-glide',
            name: 'Night Glide',
            subtitle: 'Water-Based Lubricant',
            categorySlug: 'night-care',
            collection: 'care',
            chocolateType: 'wellness',
            priceCents: 39900,
            compareAtPriceCents: 49900,
            description:
              'Silky, non-sticky water-based intimate lubricant housed in a minimalist frosted ivory pump bottle bearing the Night Candy logo. Formulated conceptually to be gentle, pH-friendly, and effortless to rinse.',
            ingredients:
              'Purified water, plant-derived glycerin, soothing botanicals (proposed formula). Sample testing, dermatological review, and regulatory compliance to be confirmed before launch.',
            weight: '100ml',
            pieceCount: '1 Pump Bottle',
            imageUrl: NC_IMG.nightGlide,
            galleryJson: JSON.stringify([NC_IMG.nightGlide, NC_IMG.careLineup]),
            stockQuantity: 95,
            ratingAvg: '4.90',
            reviewCount: 286,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'night-fresh',
            name: 'Night Fresh',
            subtitle: 'Intimate Wash',
            categorySlug: 'night-care',
            collection: 'care',
            chocolateType: 'wellness',
            priceCents: 29900,
            compareAtPriceCents: null,
            description:
              'Gentle daily intimate wash presented in a matte espresso pump bottle with the gold-foil Night Candy crescent emblem. Designed for everyday freshness and discreet bedside elegance.',
            ingredients:
              'Mild plant-based cleansers, aloe leaf extract, lactic acid pH balancer (proposed formula). Final specifications and dermatological suitability to be confirmed prior to launch.',
            weight: '100ml',
            pieceCount: '1 Pump Bottle',
            imageUrl: NC_IMG.nightFresh,
            galleryJson: JSON.stringify([NC_IMG.nightFresh, NC_IMG.careLineup]),
            stockQuantity: 110,
            ratingAvg: '4.88',
            reviewCount: 214,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'night-touch',
            name: 'Night Touch',
            subtitle: 'Massage Oil',
            categorySlug: 'night-care',
            collection: 'care',
            chocolateType: 'wellness',
            priceCents: 44900,
            compareAtPriceCents: null,
            description:
              'Warming botanical massage oil bottled in UV-protective amber glass with a precision dropper and cream Night Candy label. Smooth glide, light natural aroma, crafted for unhurried evenings together.',
            ingredients:
              'Sweet almond oil, golden jojoba oil, vitamin E, subtle vanilla & warm amber notes (proposed formula). Patch-test guidance and allergen details to be confirmed prior to launch.',
            weight: '100ml',
            pieceCount: '1 Dropper Bottle',
            imageUrl: NC_IMG.nightTouch,
            galleryJson: JSON.stringify([NC_IMG.nightTouch, NC_IMG.careLineup]),
            stockQuantity: 85,
            ratingAvg: '4.92',
            reviewCount: 308,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'night-talk',
            name: 'Night Talk',
            subtitle: 'Couple Conversation Cards',
            categorySlug: 'night-play',
            collection: 'play',
            chocolateType: 'games',
            priceCents: 29900,
            compareAtPriceCents: null,
            description:
              'Over 150 thoughtfully written prompts and playful challenges inside an embossed matte black Night Candy keepsake box. Deep burgundy rounded-corner cards invite honest conversation, laughter, and closer connection.',
            ingredients:
              '350gsm matte-laminated rounded cards with gold-foil embossed rigid box packaging.',
            weight: '260g',
            pieceCount: '150+ Cards',
            imageUrl: NC_IMG.nightTalk,
            galleryJson: JSON.stringify([NC_IMG.nightTalk]),
            stockQuantity: 140,
            ratingAvg: '4.95',
            reviewCount: 519,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'night-dice',
            name: 'Night Dice',
            subtitle: 'Couple Game',
            categorySlug: 'night-play',
            collection: 'play',
            chocolateType: 'games',
            priceCents: 19900,
            compareAtPriceCents: null,
            description:
              'Three glossy obsidian mystery dice paired with customizable kiss, caress, and whisper prompt tiles inside our striped Night Candy box wrapped with a champagne-gold sash.',
            ingredients:
              'Three matte/gloss resin dice with gold engraving, customizable prompt card set, striped rigid Night Candy presentation box.',
            weight: '120g',
            pieceCount: '3 Dice + Prompt Tiles',
            imageUrl: NC_IMG.nightDice,
            galleryJson: JSON.stringify([NC_IMG.nightDice]),
            stockQuantity: 165,
            ratingAvg: '4.89',
            reviewCount: 374,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: false,
            isFeatured: true,
          },
          {
            slug: 'night-pulse',
            name: 'Night Pulse',
            subtitle: 'Personal Massager',
            categorySlug: 'night-desire',
            collection: 'desire',
            chocolateType: 'pleasure',
            priceCents: 149900,
            compareAtPriceCents: 189900,
            description:
              'Sculptural, whisper-quiet personal wellness massager wrapped in velvet-matte cocoa-bronze silicone with a champagne-gold band. Presented inside a discreet linen-bound Night Candy keepsake box.',
            ingredients:
              'Body-safe matte silicone exterior, USB rechargeable (proposed specification). Final hardware testing, battery certification, and safety compliance to be confirmed before launch.',
            weight: '185g',
            pieceCount: '1 Device + Keepsake Box',
            imageUrl: NC_IMG.nightPulse,
            galleryJson: JSON.stringify([NC_IMG.nightPulse]),
            stockQuantity: 48,
            ratingAvg: '4.96',
            reviewCount: 247,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: true,
            isFeatured: true,
          },
          {
            slug: 'night-box',
            name: 'Night Box',
            subtitle: 'Curated Gift Kit',
            categorySlug: 'night-boxes',
            collection: 'boxes',
            chocolateType: 'kit',
            priceCents: 99900,
            compareAtPriceCents: 129900,
            description:
              'Our signature multi-tier sliding Night Candy gift box tied with a deep burgundy satin bow. Designed for First Night, Date Night, Anniversary, and Couple Connection gifting — featuring embossed I ♥ U chocolates, love notes, and keepsake packaging.',
            ingredients:
              'Curated multi-tier keepsake box with gold-foil Night Candy branding and assorted intimacy essentials. Exact contents, samples, and pricing to be confirmed before launch.',
            weight: '520g',
            pieceCount: 'Curated Multi-Tier Kit',
            imageUrl: NC_IMG.nightBox,
            galleryJson: JSON.stringify([NC_IMG.nightBox, NC_IMG.nightBoxAlt, NC_IMG.heroBanner]),
            stockQuantity: 64,
            ratingAvg: '4.98',
            reviewCount: 628,
            isBestSeller: true,
            isNewArrival: true,
            isOnSale: true,
            isFeatured: true,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(banners)
        .values([
          {
            slot: 'hero_1',
            eyebrow: 'NIGHT CANDY LAUNCH COLLECTION',
            headline: 'Made for Closer\nNights Together.',
            highlightText: 'Nights Together.',
            description:
              'Intimacy chocolates, wellness essentials, couple games, and curated gift boxes — discreetly delivered with our signature Night Candy packaging.',
            ctaText: 'SHOP LAUNCH COLLECTION',
            ctaLink: '/shop',
            secondaryCtaText: 'EXPLORE NIGHT BOXES',
            secondaryCtaLink: '/gift-boxes',
            imageUrl: NC_IMG.heroBanner,
            active: true,
            sortOrder: 1,
          },
          {
            slot: 'hero_2',
            eyebrow: 'NIGHT BITES · ₹199–₹499',
            headline: 'Artisan Dark\nIntimacy Chocolates.',
            highlightText: 'Intimacy Chocolates.',
            description:
              'Sculptural dark chocolate bars and gift boxes embossed with the Night Candy crest — crafted to linger.',
            ctaText: 'SHOP NIGHT BITES',
            ctaLink: '/shop?category=night-bites',
            secondaryCtaText: 'VIEW ALL CATEGORIES',
            secondaryCtaLink: '/collections',
            imageUrl: NC_IMG.nightBitesBox,
            active: true,
            sortOrder: 2,
          },
          {
            slot: 'hero_3',
            eyebrow: 'NIGHT BOXES · ₹599–₹2,499',
            headline: 'Every Special Night\nDeserves a Box.',
            highlightText: 'a Box.',
            description:
              'First Night, Date Night, Anniversary, Couple Connection & Self-Love kits tied in satin ribbon and shipped discreetly.',
            ctaText: 'SHOP NIGHT BOXES',
            ctaLink: '/gift-boxes',
            secondaryCtaText: 'COUPLE GAMES',
            secondaryCtaLink: '/shop?category=night-play',
            imageUrl: NC_IMG.nightBox,
            active: true,
            sortOrder: 3,
          },
          {
            slot: 'promo_left',
            eyebrow: '',
            headline: 'NIGHT CARE ESSENTIALS',
            highlightText: '',
            description: 'Night Glide, Night Fresh & Night Touch starting at ₹299.',
            ctaText: 'SHOP NIGHT CARE',
            ctaLink: '/shop?category=night-care',
            secondaryCtaText: '',
            secondaryCtaLink: '',
            imageUrl: NC_IMG.careLineup,
            active: true,
            sortOrder: 4,
          },
          {
            slot: 'promo_right',
            eyebrow: '',
            headline: 'CURATED FOR TWO',
            highlightText: '',
            description: 'Night Boxes for anniversaries, date nights & first nights.',
            ctaText: 'SHOP NIGHT BOXES',
            ctaLink: '/gift-boxes',
            secondaryCtaText: '',
            secondaryCtaLink: '',
            imageUrl: NC_IMG.nightBoxAlt,
            active: true,
            sortOrder: 5,
          },
        ])
        .onConflictDoNothing();

      await db
        .insert(coupons)
        .values([
          {
            code: 'NIGHT10',
            discountType: 'percent',
            discountValue: 10,
            minOrderCents: 0,
            active: true,
            usageCount: 84,
          },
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
            minOrderCents: 149900,
            active: true,
            usageCount: 38,
          },
          {
            code: 'FIRST150',
            discountType: 'fixed',
            discountValue: 15000,
            minOrderCents: 99900,
            active: true,
            usageCount: 19,
          },
        ])
        .onConflictDoNothing();

      const allProducts = await db.select().from(products);
      const bySlug = new Map(allProducts.map((p) => [p.slug, p]));

      const bites = bySlug.get('night-bites');
      const box = bySlug.get('night-box');
      const talk = bySlug.get('night-talk');
      const glide = bySlug.get('night-glide');
      const pulse = bySlug.get('night-pulse');

      const seedReviews = [
        bites && {
          productId: bites.id,
          authorName: 'Ananya Sharma',
          rating: 5,
          title: 'The packaging feels ultra-luxury',
          comment:
            'The embossed box and crimson centerpiece chocolate bar look extraordinary. Perfect for an anniversary surprise.',
          verifiedPurchase: true,
        },
        talk && {
          productId: talk.id,
          authorName: 'Rohan & Meera',
          rating: 5,
          title: 'Turned a quiet Friday into hours of conversation',
          comment:
            'Such tasteful cards and gorgeous matte feel. We loved how thoughtful and non-cheesy every question was.',
          verifiedPurchase: true,
        },
        box && {
          productId: box.id,
          authorName: 'Kabir Mehta',
          rating: 5,
          title: 'Unmatched presentation and discreet delivery',
          comment:
            'Arrived cleanly wrapped with no outside hints. Opening the sliding tiers with the Night Candy ribbon felt unforgettable.',
          verifiedPurchase: true,
        },
        glide && {
          productId: glide.id,
          authorName: 'Priya Nair',
          rating: 5,
          title: 'Minimalist bottle that actually belongs on a nightstand',
          comment:
            'Love the clean frosted design and subtle Night Candy emblem. Smooth, simple, and classy.',
          verifiedPurchase: true,
        },
        pulse && {
          productId: pulse.id,
          authorName: 'Neha Kapoor',
          rating: 5,
          title: 'Tasteful, quiet, beautifully boxed',
          comment:
            'Feels more like a luxury design object than a typical wellness product. Love the keepsake box.',
          verifiedPurchase: true,
        },
      ].filter((r): r is NonNullable<typeof r> => Boolean(r));

      if (seedReviews.length > 0) {
        await db.insert(reviews).values(seedReviews);
      }

      if (box && bites && talk) {
        const existingOrders = await db
          .select({ id: orders.id })
          .from(orders)
          .where(eq(orders.orderNumber, 'NC-1001'))
          .limit(1);

        if (existingOrders.length === 0) {
          const [order1] = await db
            .insert(orders)
            .values({
              orderNumber: 'NC-1001',
              customerEmail: 'ananya.demo@example.com',
              customerName: 'Ananya Sharma',
              customerPhone: '+91 98200 12345',
              shippingAddress: '14 Bandra West, Linking Road',
              shippingCity: 'Mumbai',
              shippingState: 'Maharashtra',
              shippingPostal: '400050',
              shippingCountry: 'India',
              deliveryMethod: 'express',
              paymentMethod: 'stripe_pending',
              paymentStatus: 'demo_pending',
              orderStatus: 'delivered',
              subtotalCents: 129800,
              discountCents: 13000,
              shippingCents: 0,
              totalCents: 116800,
              couponCode: 'NIGHT10',
              giftNote: 'Happy Anniversary!',
            })
            .returning();

          await db.insert(orderItems).values([
            {
              orderId: order1.id,
              productId: box.id,
              productName: box.name,
              productImage: box.imageUrl,
              unitPriceCents: box.priceCents,
              quantity: 1,
            },
            {
              orderId: order1.id,
              productId: bites.id,
              productName: bites.name,
              productImage: bites.imageUrl,
              unitPriceCents: bites.priceCents,
              quantity: 1,
            },
          ]);

          const [order2] = await db
            .insert(orders)
            .values({
              orderNumber: 'NC-1002',
              customerEmail: 'rohan.demo@example.com',
              customerName: 'Rohan Kulkarni',
              customerPhone: '+91 99001 54321',
              shippingAddress: '28 Indiranagar 100 Feet Road',
              shippingCity: 'Bengaluru',
              shippingState: 'Karnataka',
              shippingPostal: '560038',
              shippingCountry: 'India',
              deliveryMethod: 'standard',
              paymentMethod: 'cod',
              paymentStatus: 'pending',
              orderStatus: 'processing',
              subtotalCents: 49800,
              discountCents: 0,
              shippingCents: 7900,
              totalCents: 57700,
              couponCode: null,
              giftNote: 'Date night surprise.',
            })
            .returning();

          await db.insert(orderItems).values([
            {
              orderId: order2.id,
              productId: talk.id,
              productName: talk.name,
              productImage: talk.imageUrl,
              unitPriceCents: talk.priceCents,
              quantity: 1,
            },
            {
              orderId: order2.id,
              productId: bites.id,
              productName: bites.name,
              productImage: bites.imageUrl,
              unitPriceCents: bites.priceCents,
              quantity: 1,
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
