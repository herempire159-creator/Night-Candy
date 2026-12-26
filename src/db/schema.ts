import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default('').notNull(),
  photoUrl: text('photo_url').default('').notNull(),
  role: text('role').default('customer').notNull(), // 'customer' | 'admin'
  totpEnabled: boolean('totp_enabled').default(false).notNull(),
  totpSecretEnc: text('totp_secret_enc'),
  totpPendingSecretEnc: text('totp_pending_secret_enc'),
  totpVerifiedAt: timestamp('totp_verified_at'),
  backupCodesHashJson: text('backup_codes_hash_json').default('[]').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').default('').notNull(),
  imageUrl: text('image_url').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  subtitle: text('subtitle').default('').notNull(),
  categorySlug: text('category_slug').notNull(),
  collection: text('collection').default('luxury').notNull(), // 'luxury' | 'valentines' | 'birthday' | 'corporate' | 'festive' | 'dark'
  chocolateType: text('chocolate_type').default('assorted').notNull(), // 'dark' | 'milk' | 'white' | 'assorted'
  priceCents: integer('price_cents').notNull(),
  compareAtPriceCents: integer('compare_at_price_cents'),
  description: text('description').notNull(),
  ingredients: text('ingredients').default('').notNull(),
  weight: text('weight').default('').notNull(),
  pieceCount: text('piece_count').default('').notNull(),
  imageUrl: text('image_url').notNull(),
  galleryJson: text('gallery_json').default('[]').notNull(),
  stockQuantity: integer('stock_quantity').default(50).notNull(),
  ratingAvg: numeric('rating_avg', { precision: 3, scale: 2 }).default('4.90').notNull(),
  reviewCount: integer('review_count').default(0).notNull(),
  isBestSeller: boolean('is_best_seller').default(false).notNull(),
  isNewArrival: boolean('is_new_arrival').default(false).notNull(),
  isOnSale: boolean('is_on_sale').default(false).notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .references(() => products.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').default('').notNull(),
  comment: text('comment').notNull(),
  verifiedPurchase: boolean('verified_purchase').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    quantity: integer('quantity').default(1).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('cart_user_product_idx').on(table.userId, table.productId)],
);

export const wishlistItems = pgTable(
  'wishlist_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('wishlist_user_product_idx').on(table.userId, table.productId)],
);

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').default('percent').notNull(), // 'percent' | 'fixed'
  discountValue: integer('discount_value').notNull(), // percentage (e.g. 10) or cents (e.g. 500)
  minOrderCents: integer('min_order_cents').default(0).notNull(),
  active: boolean('active').default(true).notNull(),
  usageCount: integer('usage_count').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  customerEmail: text('customer_email').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').default('').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  shippingCity: text('shipping_city').notNull(),
  shippingState: text('shipping_state').default('').notNull(),
  shippingPostal: text('shipping_postal').notNull(),
  shippingCountry: text('shipping_country').default('United States').notNull(),
  deliveryMethod: text('delivery_method').default('standard').notNull(),
  paymentMethod: text('payment_method').default('stripe_pending').notNull(),
  paymentStatus: text('payment_status').default('demo_pending').notNull(),
  orderStatus: text('order_status').default('pending').notNull(), // 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  subtotalCents: integer('subtotal_cents').notNull(),
  discountCents: integer('discount_cents').default(0).notNull(),
  shippingCents: integer('shipping_cents').default(0).notNull(),
  totalCents: integer('total_cents').notNull(),
  couponCode: text('coupon_code'),
  giftNote: text('gift_note').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
  productName: text('product_name').notNull(),
  productImage: text('product_image').default('').notNull(),
  unitPriceCents: integer('unit_price_cents').notNull(),
  quantity: integer('quantity').notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').default('General Inquiry').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const banners = pgTable('banners', {
  id: serial('id').primaryKey(),
  slot: text('slot').notNull().unique(),
  eyebrow: text('eyebrow').default('').notNull(),
  headline: text('headline').notNull(),
  highlightText: text('highlight_text').default('').notNull(),
  description: text('description').default('').notNull(),
  ctaText: text('cta_text').default('Shop Now').notNull(),
  ctaLink: text('cta_link').default('/shop').notNull(),
  secondaryCtaText: text('secondary_cta_text').default('').notNull(),
  secondaryCtaLink: text('secondary_cta_link').default('').notNull(),
  imageUrl: text('image_url').notNull(),
  active: boolean('active').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));
