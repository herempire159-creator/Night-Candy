import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { and, desc, asc, eq, ilike, or, gte, lte, sql } from 'drizzle-orm';
import { z } from 'zod';
import QRCode from 'qrcode';
import { db } from './src/db/index.ts';
import {
  banners,
  cartItems,
  categories,
  contactMessages,
  coupons,
  newsletterSubscribers,
  orderItems,
  orders,
  products,
  reviews,
  users,
  wishlistItems,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seedData.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  requireFirebaseAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  buildOtpAuthUri,
  checkMfaLockout,
  clearMfaFailures,
  consumeBackupCode,
  decryptSecret,
  encryptSecret,
  formatSecretForDisplay,
  generateBackupCodes,
  generateTotpSecret,
  recordMfaFailure,
  signMfaSessionToken,
  verifyTotpCode,
} from './src/lib/totp.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT']) || 3000;

app.use(express.json({ limit: '5mb' }));

// Helper to safely map DB errors
function sendDbError(res: express.Response, err: unknown, fallback = 'An unexpected error occurred.') {
  console.error(fallback, err);
  res.status(500).json({ error: fallback });
}

// ---------- PUBLIC STOREFRONT & CATALOG ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/storefront', async (_req, res) => {
  try {
    await ensureSeeded();
    const [allBanners, allCategories, bestSellers, featuredProducts] = await Promise.all([
      db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sortOrder)),
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
      db
        .select()
        .from(products)
        .where(eq(products.isBestSeller, true))
        .orderBy(desc(products.reviewCount))
        .limit(8),
      db
        .select()
        .from(products)
        .where(eq(products.isFeatured, true))
        .orderBy(desc(products.createdAt))
        .limit(8),
    ]);
    res.json({
      banners: allBanners,
      categories: allCategories,
      bestSellers,
      featuredProducts,
      stripeConfigured: Boolean(process.env['STRIPE_SECRET_KEY']),
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to load storefront data.');
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder));
    res.json({ categories: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load categories.');
  }
});

app.get('/api/products', async (req, res) => {
  try {
    await ensureSeeded();
    const {
      category,
      collection,
      chocolateType,
      search,
      minPrice,
      maxPrice,
      minRating,
      bestSeller,
      sale,
      newArrival,
      sort,
    } = req.query as Record<string, string | undefined>;

    const conditions = [];
    if (category && category !== 'all') {
      conditions.push(eq(products.categorySlug, category));
    }
    if (collection && collection !== 'all') {
      conditions.push(eq(products.collection, collection));
    }
    if (chocolateType && chocolateType !== 'all') {
      conditions.push(eq(products.chocolateType, chocolateType));
    }
    if (bestSeller === 'true') {
      conditions.push(eq(products.isBestSeller, true));
    }
    if (sale === 'true') {
      conditions.push(eq(products.isOnSale, true));
    }
    if (newArrival === 'true') {
      conditions.push(eq(products.isNewArrival, true));
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      conditions.push(gte(products.priceCents, Math.round(Number(minPrice) * 100)));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      conditions.push(lte(products.priceCents, Math.round(Number(maxPrice) * 100)));
    }
    if (minRating && !Number.isNaN(Number(minRating))) {
      conditions.push(gte(sql`CAST(${products.ratingAvg} AS NUMERIC)`, Number(minRating)));
    }
    if (search && search.trim().length > 0) {
      const q = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(products.name, q),
          ilike(products.subtitle, q),
          ilike(products.description, q),
          ilike(products.categorySlug, q),
        ),
      );
    }

    let orderClause = desc(products.isFeatured);
    switch (sort) {
      case 'price_asc':
        orderClause = asc(products.priceCents);
        break;
      case 'price_desc':
        orderClause = desc(products.priceCents);
        break;
      case 'popularity':
        orderClause = desc(products.reviewCount);
        break;
      case 'newest':
        orderClause = desc(products.createdAt);
        break;
      case 'rating':
        orderClause = desc(sql`CAST(${products.ratingAvg} AS NUMERIC)`);
        break;
      default:
        orderClause = desc(products.isBestSeller);
        break;
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(products)
            .where(and(...conditions))
            .orderBy(orderClause, asc(products.id))
        : await db.select().from(products).orderBy(orderClause, asc(products.id));

    res.json({ products: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load products.');
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const { slug } = req.params;
    const isNumeric = /^\d+$/.test(slug);
    const [product] = await db
      .select()
      .from(products)
      .where(isNumeric ? eq(products.id, Number(slug)) : eq(products.slug, slug))
      .limit(1);

    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const [productReviews, relatedRows, bundleRows] = await Promise.all([
      db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, product.id))
        .orderBy(desc(reviews.createdAt)),
      db
        .select()
        .from(products)
        .where(and(eq(products.categorySlug, product.categorySlug), sql`${products.id} <> ${product.id}`))
        .limit(4),
      db
        .select()
        .from(products)
        .where(and(eq(products.isBestSeller, true), sql`${products.id} <> ${product.id}`))
        .limit(3),
    ]);

    res.json({
      product,
      reviews: productReviews,
      relatedProducts: relatedRows.length >= 2 ? relatedRows : bundleRows,
      frequentlyBoughtTogether: bundleRows.slice(0, 2),
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to load product details.');
  }
});

// Reviews
const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(''),
  comment: z.string().trim().min(5).max(1200),
  authorName: z.string().trim().min(2).max(80).optional(),
});

app.post('/api/products/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product identifier.' });
      return;
    }
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid rating (1–5) and review comment.' });
      return;
    }

    const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const authorName = parsed.data.authorName || req.dbUser?.displayName || 'Night Candy Guest';

    const [created] = await db
      .insert(reviews)
      .values({
        productId,
        userId: req.dbUser!.id,
        authorName,
        rating: parsed.data.rating,
        title: parsed.data.title ?? '',
        comment: parsed.data.comment,
        verifiedPurchase: true,
      })
      .returning();

    // Update product rating aggregate
    const stats = await db
      .select({
        avg: sql<string>`ROUND(AVG(${reviews.rating})::numeric, 2)::text`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    const newCount = Math.max(product.reviewCount + 1, stats[0]?.count ?? 1);
    const newAvg = stats[0]?.avg ?? String(parsed.data.rating);

    await db
      .update(products)
      .set({ ratingAvg: newAvg, reviewCount: newCount })
      .where(eq(products.id, productId));

    res.status(201).json({ review: created });
  } catch (err) {
    sendDbError(res, err, 'Failed to submit review.');
  }
});

// Coupons validation
app.post('/api/coupons/validate', async (req, res) => {
  try {
    await ensureSeeded();
    const code = String(req.body?.code ?? '').trim().toUpperCase();
    const subtotalCents = Number(req.body?.subtotalCents ?? 0);
    if (!code) {
      res.status(400).json({ error: 'Please enter a coupon code.' });
      return;
    }

    const [coupon] = await db
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, code), eq(coupons.active, true)))
      .limit(1);

    if (!coupon) {
      res.status(404).json({ error: 'Invalid or expired discount code.' });
      return;
    }
    if (subtotalCents < coupon.minOrderCents) {
      res.status(400).json({
        error: `Minimum order of $${(coupon.minOrderCents / 100).toFixed(2)} required for ${coupon.code}.`,
      });
      return;
    }

    const discountCents =
      coupon.discountType === 'percent'
        ? Math.round((subtotalCents * coupon.discountValue) / 100)
        : Math.min(coupon.discountValue, subtotalCents);

    res.json({
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountCents,
      },
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to validate discount code.');
  }
});

// Newsletter
app.post('/api/newsletter', async (req, res) => {
  try {
    const email = z.string().email().safeParse(String(req.body?.email ?? '').trim().toLowerCase());
    if (!email.success) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    await db
      .insert(newsletterSubscribers)
      .values({ email: email.data })
      .onConflictDoNothing();
    res.status(201).json({ message: 'Welcome to Night Candy! Check your inbox for code NIGHT10.' });
  } catch (err) {
    sendDbError(res, err, 'Failed to subscribe to newsletter.');
  }
});

// Contact form
const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email(),
  subject: z.string().trim().max(150).optional().default('General Inquiry'),
  message: z.string().trim().min(10).max(2000),
});

app.post('/api/contact', async (req, res) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields with a valid message.' });
      return;
    }
    const [created] = await db
      .insert(contactMessages)
      .values(parsed.data)
      .returning();
    res.status(201).json({ message: 'Your inquiry has been received. Our concierge will respond within 24 hours.', id: created.id });
  } catch (err) {
    sendDbError(res, err, 'Failed to submit contact form.');
  }
});

// ---------- AUTH USER PROFILE, CART, WISHLIST ----------

app.get('/api/auth/me', requireFirebaseAuth, async (req: AuthRequest, res) => {
  res.json({
    user: req.dbUser,
    mfaRequired: Boolean(req.dbUser?.totpEnabled && !req.mfaVerified),
    mfaVerified: Boolean(req.mfaVerified),
  });
});

// Google Authenticator (TOTP) setup — generates secret & QR code for the signed-in user
app.post('/api/auth/mfa/setup', requireFirebaseAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    if (dbUser.totpEnabled) {
      res.status(400).json({ error: 'Google Authenticator is already enabled on this account.' });
      return;
    }
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri(dbUser.email, secret, 'Night Candy');
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
      errorCorrectionLevel: 'M',
      width: 240,
      margin: 2,
      color: { dark: '#24140F', light: '#FFFCF8' },
    });

    await db
      .update(users)
      .set({ totpPendingSecretEnc: encryptSecret(secret) })
      .where(eq(users.id, dbUser.id));

    res.json({
      qrDataUrl,
      manualKey: formatSecretForDisplay(secret),
      issuer: 'Night Candy',
      accountEmail: dbUser.email,
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to initialize Google Authenticator setup.');
  }
});

// Activate Google Authenticator after confirming a live 6-digit code
app.post('/api/auth/mfa/enable', requireFirebaseAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    const lockout = checkMfaLockout(dbUser.uid);
    if (lockout.locked) {
      res.status(429).json({
        error: `Too many failed attempts. Please wait ${lockout.retrySeconds} seconds and try again.`,
      });
      return;
    }

    const code = String(req.body?.code ?? '').trim();
    const [row] = await db.select().from(users).where(eq(users.id, dbUser.id)).limit(1);
    if (!row || !row.totpPendingSecretEnc) {
      res.status(400).json({ error: 'Please start Google Authenticator setup first.' });
      return;
    }

    const secret = decryptSecret(row.totpPendingSecretEnc);
    if (!verifyTotpCode(secret, code)) {
      const fail = recordMfaFailure(dbUser.uid);
      res.status(400).json({
        error: fail.locked
          ? 'Too many incorrect codes. Setup temporarily locked for 5 minutes.'
          : `Invalid 6-digit code. ${fail.remaining} attempts remaining.`,
      });
      return;
    }

    clearMfaFailures(dbUser.uid);
    const { plainCodes, hashes } = generateBackupCodes(8);

    await db
      .update(users)
      .set({
        totpEnabled: true,
        totpSecretEnc: row.totpPendingSecretEnc,
        totpPendingSecretEnc: null,
        totpVerifiedAt: new Date(),
        backupCodesHashJson: JSON.stringify(hashes),
      })
      .where(eq(users.id, dbUser.id));

    const mfaToken = signMfaSessionToken(dbUser.uid);
    res.json({
      enabled: true,
      mfaToken,
      backupCodes: plainCodes,
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to enable Google Authenticator.');
  }
});

// Verify 6-digit Google Authenticator code or one-time recovery code during login
app.post('/api/auth/mfa/verify', requireFirebaseAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    const lockout = checkMfaLockout(dbUser.uid);
    if (lockout.locked) {
      res.status(429).json({
        error: `Too many failed attempts. Please wait ${lockout.retrySeconds} seconds before trying again.`,
      });
      return;
    }

    const code = String(req.body?.code ?? '').trim();
    const useBackupCode = Boolean(req.body?.useBackupCode);

    const [row] = await db.select().from(users).where(eq(users.id, dbUser.id)).limit(1);
    if (!row || !row.totpEnabled || !row.totpSecretEnc) {
      res.status(400).json({ error: 'Google Authenticator is not enabled for this account.' });
      return;
    }

    let valid = false;
    if (useBackupCode) {
      const result = consumeBackupCode(row.backupCodesHashJson, code);
      if (result.valid) {
        valid = true;
        await db
          .update(users)
          .set({ backupCodesHashJson: result.remainingHashesJson, totpVerifiedAt: new Date() })
          .where(eq(users.id, dbUser.id));
      }
    } else {
      const secret = decryptSecret(row.totpSecretEnc);
      valid = verifyTotpCode(secret, code);
      if (valid) {
        await db
          .update(users)
          .set({ totpVerifiedAt: new Date() })
          .where(eq(users.id, dbUser.id));
      }
    }

    if (!valid) {
      const fail = recordMfaFailure(dbUser.uid);
      res.status(401).json({
        error: fail.locked
          ? 'Too many incorrect codes. Verification locked for 5 minutes.'
          : `Invalid ${useBackupCode ? 'recovery code' : '6-digit code'}. ${fail.remaining} attempts remaining.`,
      });
      return;
    }

    clearMfaFailures(dbUser.uid);
    const mfaToken = signMfaSessionToken(dbUser.uid);
    res.json({ verified: true, mfaToken });
  } catch (err) {
    sendDbError(res, err, 'Failed to verify authentication code.');
  }
});

// Disable Google Authenticator (requires current 6-digit code or backup code)
app.post('/api/auth/mfa/disable', requireFirebaseAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;
    const lockout = checkMfaLockout(dbUser.uid);
    if (lockout.locked) {
      res.status(429).json({
        error: `Too many failed attempts. Please wait ${lockout.retrySeconds} seconds.`,
      });
      return;
    }

    const code = String(req.body?.code ?? '').trim();
    const useBackupCode = Boolean(req.body?.useBackupCode);
    const [row] = await db.select().from(users).where(eq(users.id, dbUser.id)).limit(1);
    if (!row || !row.totpEnabled || !row.totpSecretEnc) {
      res.status(400).json({ error: 'Google Authenticator is not currently enabled.' });
      return;
    }

    let valid = false;
    if (useBackupCode) {
      valid = consumeBackupCode(row.backupCodesHashJson, code).valid;
    } else {
      valid = verifyTotpCode(decryptSecret(row.totpSecretEnc), code);
    }

    if (!valid) {
      const fail = recordMfaFailure(dbUser.uid);
      res.status(401).json({
        error: fail.locked
          ? 'Too many incorrect codes. Locked for 5 minutes.'
          : `Invalid code. ${fail.remaining} attempts remaining.`,
      });
      return;
    }

    clearMfaFailures(dbUser.uid);
    await db
      .update(users)
      .set({
        totpEnabled: false,
        totpSecretEnc: null,
        totpPendingSecretEnc: null,
        totpVerifiedAt: null,
        backupCodesHashJson: '[]',
      })
      .where(eq(users.id, dbUser.id));

    res.json({ enabled: false });
  } catch (err) {
    sendDbError(res, err, 'Failed to disable Google Authenticator.');
  }
});

app.get('/api/cart', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        product: products,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, req.dbUser!.id))
      .orderBy(asc(cartItems.createdAt));

    res.json({ items: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load shopping bag.');
  }
});

app.post('/api/cart/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      items: z.array(
        z.object({
          productId: z.number().int().positive(),
          quantity: z.number().int().min(1).max(99),
        }),
      ),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid cart items.' });
      return;
    }

    const userId = req.dbUser!.id;
    await db.transaction(async (tx) => {
      await tx.delete(cartItems).where(eq(cartItems.userId, userId));
      for (const item of parsed.data.items) {
        const [exists] = await tx
          .select({ id: products.id })
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1);
        if (exists) {
          await tx
            .insert(cartItems)
            .values({ userId, productId: item.productId, quantity: item.quantity })
            .onConflictDoUpdate({
              target: [cartItems.userId, cartItems.productId],
              set: { quantity: item.quantity },
            });
        }
      }
    });

    res.json({ ok: true });
  } catch (err) {
    sendDbError(res, err, 'Failed to sync shopping bag.');
  }
});

app.get('/api/wishlist', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.userId, req.dbUser!.id));
    res.json({ productIds: rows.map((r) => r.productId) });
  } catch (err) {
    sendDbError(res, err, 'Failed to load wishlist.');
  }
});

app.post('/api/wishlist/toggle', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.body?.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const userId = req.dbUser!.id;
    const existing = await db
      .select()
      .from(wishlistItems)
      .where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing[0].id));
      res.json({ saved: false });
      return;
    }

    await db.insert(wishlistItems).values({ userId, productId }).onConflictDoNothing();
    res.json({ saved: true });
  } catch (err) {
    sendDbError(res, err, 'Failed to update wishlist.');
  }
});

// ---------- CHECKOUT & ORDERS ----------

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().trim().max(40).optional().default(''),
  shippingAddress: z.string().trim().min(4).max(200),
  shippingCity: z.string().trim().min(2).max(100),
  shippingState: z.string().trim().max(80).optional().default(''),
  shippingPostal: z.string().trim().min(2).max(25),
  shippingCountry: z.string().trim().max(80).optional().default('India'),
  deliveryMethod: z.enum(['standard', 'express', 'chilled_next_day']).default('standard'),
  paymentMethod: z.enum(['stripe_pending', 'cod']).default('stripe_pending'),
  couponCode: z.string().trim().max(40).optional().nullable(),
  giftNote: z.string().trim().max(400).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1),
});

app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required shipping details.' });
      return;
    }

    const input = parsed.data;
    const stripeConfigured = Boolean(process.env['STRIPE_SECRET_KEY']);

    const createdOrder = await db.transaction(async (tx) => {
      let subtotalCents = 0;
      const lineItems: Array<{
        productId: number;
        productName: string;
        productImage: string;
        unitPriceCents: number;
        quantity: number;
      }> = [];

      for (const reqItem of input.items) {
        const [prod] = await tx
          .select()
          .from(products)
          .where(eq(products.id, reqItem.productId))
          .limit(1);

        if (!prod) {
          throw new Error(`PRODUCT_MISSING:${reqItem.productId}`);
        }
        if (prod.stockQuantity < reqItem.quantity) {
          throw new Error(`OUT_OF_STOCK:${prod.name}`);
        }

        subtotalCents += prod.priceCents * reqItem.quantity;
        lineItems.push({
          productId: prod.id,
          productName: prod.name,
          productImage: prod.imageUrl,
          unitPriceCents: prod.priceCents,
          quantity: reqItem.quantity,
        });

        await tx
          .update(products)
          .set({ stockQuantity: sql`${products.stockQuantity} - ${reqItem.quantity}` })
          .where(eq(products.id, prod.id));
      }

      let discountCents = 0;
      let appliedCoupon: string | null = null;
      if (input.couponCode) {
        const normalizedCode = input.couponCode.trim().toUpperCase();
        const [coupon] = await tx
          .select()
          .from(coupons)
          .where(and(eq(coupons.code, normalizedCode), eq(coupons.active, true)))
          .limit(1);
        if (coupon && subtotalCents >= coupon.minOrderCents) {
          discountCents =
            coupon.discountType === 'percent'
              ? Math.round((subtotalCents * coupon.discountValue) / 100)
              : Math.min(coupon.discountValue, subtotalCents);
          appliedCoupon = coupon.code;
          await tx
            .update(coupons)
            .set({ usageCount: sql`${coupons.usageCount} + 1` })
            .where(eq(coupons.id, coupon.id));
        }
      }

      let shippingCents = 0;
      if (input.deliveryMethod === 'standard') {
        shippingCents = subtotalCents >= 99900 ? 0 : 7900;
      } else if (input.deliveryMethod === 'express') {
        shippingCents = 14900;
      } else {
        shippingCents = 24900;
      }

      const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);
      const orderNumber = `NC-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: req.dbUser?.id ?? null,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          shippingCity: input.shippingCity,
          shippingState: input.shippingState,
          shippingPostal: input.shippingPostal,
          shippingCountry: input.shippingCountry,
          deliveryMethod: input.deliveryMethod,
          paymentMethod: input.paymentMethod,
          paymentStatus:
            input.paymentMethod === 'cod'
              ? 'pending_cod'
              : stripeConfigured
                ? 'awaiting_stripe'
                : 'demo_pending_no_charge',
          orderStatus: 'pending',
          subtotalCents,
          discountCents,
          shippingCents,
          totalCents,
          couponCode: appliedCoupon,
          giftNote: input.giftNote,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          lineItems.map((li) => ({
            orderId: order.id,
            ...li,
          })),
        )
        .returning();

      if (req.dbUser) {
        await tx.delete(cartItems).where(eq(cartItems.userId, req.dbUser.id));
      }

      return { ...order, items: insertedItems };
    });

    res.status(201).json({
      order: createdOrder,
      stripeConfigured,
      notice:
        input.paymentMethod === 'cod'
          ? 'Order placed for Cash on Delivery.'
          : stripeConfigured
            ? 'Order created and ready for Stripe Checkout redirect.'
            : 'Demo Order Recorded: No payment card was collected or charged. Configure STRIPE_SECRET_KEY to enable live payments.',
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('OUT_OF_STOCK:')) {
      res.status(400).json({ error: `Insufficient inventory for ${msg.slice('OUT_OF_STOCK:'.length)}.` });
      return;
    }
    if (msg.startsWith('PRODUCT_MISSING:')) {
      res.status(400).json({ error: 'One or more products in your bag are no longer available.' });
      return;
    }
    sendDbError(res, err, 'Failed to create order.');
  }
});

app.get('/api/orders/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userOrders = await db
      .select()
      .from(orders)
      .where(
        or(
          eq(orders.userId, req.dbUser!.id),
          eq(orders.customerEmail, req.dbUser!.email),
        ),
      )
      .orderBy(desc(orders.createdAt));

    const enriched = await Promise.all(
      userOrders.map(async (ord) => {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, ord.id));
        return { ...ord, items };
      }),
    );

    res.json({ orders: enriched });
  } catch (err) {
    sendDbError(res, err, 'Failed to load order history.');
  }
});

app.get('/api/orders/track/:orderNumber', async (req, res) => {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const [order] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        orderStatus: orders.orderStatus,
        paymentStatus: orders.paymentStatus,
        deliveryMethod: orders.deliveryMethod,
        shippingCity: orders.shippingCity,
        shippingCountry: orders.shippingCountry,
        totalCents: orders.totalCents,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!order) {
      res.status(404).json({ error: 'Order not found. Please check your order number.' });
      return;
    }
    const items = await db
      .select({
        productName: orderItems.productName,
        quantity: orderItems.quantity,
        unitPriceCents: orderItems.unitPriceCents,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    res.json({ order: { ...order, items } });
  } catch (err) {
    sendDbError(res, err, 'Failed to track order.');
  }
});

// ---------- ADMIN DASHBOARD API (ROLE-PROTECTED) ----------

app.get('/api/admin/analytics', requireAdmin, async (_req, res) => {
  try {
    const [orderStats, productStats, customerCount, subCount, recentOrders, catRevenue] =
      await Promise.all([
        db
          .select({
            totalOrders: sql<number>`COUNT(*)::int`,
            revenueCents: sql<number>`COALESCE(SUM(${orders.totalCents}), 0)::int`,
            pendingOrders: sql<number>`COUNT(*) FILTER (WHERE ${orders.orderStatus} = 'pending')::int`,
          })
          .from(orders),
        db
          .select({
            totalProducts: sql<number>`COUNT(*)::int`,
            lowStock: sql<number>`COUNT(*) FILTER (WHERE ${products.stockQuantity} < 35)::int`,
          })
          .from(products),
        db.select({ count: sql<number>`COUNT(*)::int` }).from(users),
        db.select({ count: sql<number>`COUNT(*)::int` }).from(newsletterSubscribers),
        db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
        db
          .select({
            category: products.categorySlug,
            stock: sql<number>`SUM(${products.stockQuantity})::int`,
            avgPrice: sql<number>`ROUND(AVG(${products.priceCents})::numeric / 100, 2)::float`,
            count: sql<number>`COUNT(*)::int`,
          })
          .from(products)
          .groupBy(products.categorySlug),
      ]);

    res.json({
      totalRevenueCents: orderStats[0]?.revenueCents ?? 0,
      totalOrders: orderStats[0]?.totalOrders ?? 0,
      pendingOrders: orderStats[0]?.pendingOrders ?? 0,
      totalProducts: productStats[0]?.totalProducts ?? 0,
      lowStockProducts: productStats[0]?.lowStock ?? 0,
      totalCustomers: customerCount[0]?.count ?? 0,
      newsletterCount: subCount[0]?.count ?? 0,
      recentOrders,
      categoryBreakdown: catRevenue,
    });
  } catch (err) {
    sendDbError(res, err, 'Failed to load analytics.');
  }
});

const productUpsertSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(80).optional().default(''),
  categorySlug: z.string().trim().min(2).max(60),
  collection: z.string().trim().max(60).optional().default('luxury'),
  chocolateType: z
    .enum(['dark', 'milk', 'white', 'assorted', 'wellness', 'games', 'pleasure', 'kit'])
    .default('assorted'),
  priceCents: z.number().int().positive(),
  compareAtPriceCents: z.number().int().positive().nullable().optional(),
  description: z.string().trim().min(5).max(2000),
  ingredients: z.string().trim().max(1000).optional().default(''),
  weight: z.string().trim().max(40).optional().default(''),
  pieceCount: z.string().trim().max(40).optional().default(''),
  imageUrl: z.string().trim().min(1),
  stockQuantity: z.number().int().min(0).default(50),
  isBestSeller: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isOnSale: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
});

app.get('/api/admin/products', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(products).orderBy(desc(products.id));
    res.json({ products: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load products.');
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const parsed = productUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product fields.' });
      return;
    }
    const slug =
      parsed.data.slug ||
      `${parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const [created] = await db
      .insert(products)
      .values({
        ...parsed.data,
        slug,
        galleryJson: JSON.stringify([parsed.data.imageUrl]),
      })
      .returning();
    res.status(201).json({ product: created });
  } catch (err) {
    sendDbError(res, err, 'Failed to create product.');
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const parsed = productUpsertSchema.partial().safeParse(req.body);
    if (!parsed.success || !Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid product update payload.' });
      return;
    }
    const [updated] = await db
      .update(products)
      .set(parsed.data)
      .where(eq(products.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  } catch (err) {
    sendDbError(res, err, 'Failed to update product.');
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(products).where(eq(products.id, id));
    res.json({ ok: true });
  } catch (err) {
    sendDbError(res, err, 'Failed to delete product.');
  }
});

// Admin orders
app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const enriched = await Promise.all(
      rows.map(async (ord) => {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, ord.id));
        return { ...ord, items };
      }),
    );
    res.json({ orders: enriched });
  } catch (err) {
    sendDbError(res, err, 'Failed to load orders.');
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      orderStatus: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || !Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: parsed.data.orderStatus })
      .where(eq(orders.id, id))
      .returning();
    res.json({ order: updated });
  } catch (err) {
    sendDbError(res, err, 'Failed to update order status.');
  }
});

// Admin customers
app.get('/api/admin/customers', requireAdmin, async (_req, res) => {
  try {
    const [custRows, subsRows] = await Promise.all([
      db.select().from(users).orderBy(desc(users.createdAt)),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)),
    ]);
    res.json({ customers: custRows, subscribers: subsRows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load customers.');
  }
});

// Admin coupons
app.get('/api/admin/coupons', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
    res.json({ coupons: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load coupons.');
  }
});

app.post('/api/admin/coupons', requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      code: z.string().trim().min(3).max(30),
      discountType: z.enum(['percent', 'fixed']),
      discountValue: z.number().int().positive(),
      minOrderCents: z.number().int().min(0).default(0),
      active: z.boolean().default(true),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid coupon details.' });
      return;
    }
    const [created] = await db
      .insert(coupons)
      .values({ ...parsed.data, code: parsed.data.code.toUpperCase() })
      .returning();
    res.status(201).json({ coupon: created });
  } catch (err) {
    sendDbError(res, err, 'Coupon code may already exist.');
  }
});

app.patch('/api/admin/coupons/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const active = Boolean(req.body?.active);
    const [updated] = await db.update(coupons).set({ active }).where(eq(coupons.id, id)).returning();
    res.json({ coupon: updated });
  } catch (err) {
    sendDbError(res, err, 'Failed to update coupon.');
  }
});

app.delete('/api/admin/coupons/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(coupons).where(eq(coupons.id, id));
    res.json({ ok: true });
  } catch (err) {
    sendDbError(res, err, 'Failed to delete coupon.');
  }
});

// Admin reviews
app.get('/api/admin/reviews', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: reviews.id,
        productId: reviews.productId,
        productName: products.name,
        authorName: reviews.authorName,
        rating: reviews.rating,
        title: reviews.title,
        comment: reviews.comment,
        verifiedPurchase: reviews.verifiedPurchase,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .leftJoin(products, eq(reviews.productId, products.id))
      .orderBy(desc(reviews.createdAt));
    res.json({ reviews: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load reviews.');
  }
});

app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(reviews).where(eq(reviews.id, id));
    res.json({ ok: true });
  } catch (err) {
    sendDbError(res, err, 'Failed to delete review.');
  }
});

// Admin banners
app.get('/api/admin/banners', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(banners).orderBy(asc(banners.sortOrder));
    res.json({ banners: rows });
  } catch (err) {
    sendDbError(res, err, 'Failed to load banners.');
  }
});

app.put('/api/admin/banners/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      eyebrow: z.string().max(80).optional(),
      headline: z.string().min(2).max(160).optional(),
      highlightText: z.string().max(80).optional(),
      description: z.string().max(400).optional(),
      ctaText: z.string().max(60).optional(),
      ctaLink: z.string().max(160).optional(),
      active: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || !Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid banner payload.' });
      return;
    }
    const [updated] = await db
      .update(banners)
      .set(parsed.data)
      .where(eq(banners.id, id))
      .returning();
    res.json({ banner: updated });
  } catch (err) {
    sendDbError(res, err, 'Failed to update banner.');
  }
});

// ---------- SERVER + VITE SETUP ----------

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Night Candy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
