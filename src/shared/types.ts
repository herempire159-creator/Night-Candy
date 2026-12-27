export interface CategoryDTO {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ProductDTO {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  categorySlug: string;
  collection: string;
  chocolateType: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  description: string;
  ingredients: string;
  weight: string;
  pieceCount: string;
  imageUrl: string;
  galleryJson: string;
  stockQuantity: number;
  ratingAvg: string;
  reviewCount: number;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isOnSale: boolean;
  isFeatured: boolean;
  createdAt?: string;
}

export interface BannerDTO {
  id: number;
  slot: string;
  eyebrow: string;
  headline: string;
  highlightText: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
}

export interface ReviewDTO {
  id: number;
  productId: number;
  userId: number | null;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItemDTO {
  productId: number;
  quantity: number;
  product: ProductDTO;
}

export interface CouponDTO {
  id: number;
  code: string;
  discountType: string;
  discountValue: number;
  minOrderCents: number;
  active: boolean;
  usageCount: number;
  createdAt?: string;
}

export interface OrderItemDTO {
  id: number;
  orderId: number;
  productId: number | null;
  productName: string;
  productImage: string;
  unitPriceCents: number;
  quantity: number;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPostal: string;
  shippingCountry: string;
  deliveryMethod: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode: string | null;
  giftNote: string;
  createdAt: string;
  items?: OrderItemDTO[];
}

export interface UserProfileDTO {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: string;
  totpEnabled?: boolean;
  totpVerifiedAt?: string | null;
  backupCodesRemaining?: number;
}

export function formatPrice(paise: number): string {
  const rupees = paise / 100;
  const hasDecimals = Math.abs(rupees % 1) > 0.001;
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  })}`;
}

export function parseGallery(galleryJson: string, fallback: string): string[] {
  try {
    const parsed = JSON.parse(galleryJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((u): u is string => typeof u === 'string' && u.length > 0);
    }
  } catch {
    // Fallback below
  }
  return [fallback];
}
