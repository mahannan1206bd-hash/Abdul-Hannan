export type AffiliatePlatform = 'amazon' | 'jvzoo' | 'warriorplus' | 'other';
export type CurrencyCode = 'USD' | 'BDT' | 'EUR' | 'GBP';
export type Language = 'bn' | 'en';

export interface Product {
  id: string;
  title: string;
  platform: AffiliatePlatform;
  category: string;
  price: number;
  originalPrice?: number | null;
  currency: CurrencyCode;
  affiliateUrl: string;
  imageUrl?: string;
  shortDescription: string;
  fullDescription?: string;
  pros?: string[];
  cons?: string[];
  rating: number;
  featured: boolean;
  active: boolean;
  clickCount: number;
  ownerId: string;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
  isDemo?: boolean;
}

export interface ProductFormInput {
  title: string;
  platform: AffiliatePlatform;
  category: string;
  price: number;
  originalPrice: number | null;
  currency: CurrencyCode;
  affiliateUrl: string;
  imageUrl: string;
  shortDescription: string;
  fullDescription: string;
  pros: string[];
  cons: string[];
  rating: number;
  featured: boolean;
  active: boolean;
}

export interface ClickLogEntry {
  id: string;
  productId: string;
  platform: AffiliatePlatform;
  createdAt: Date | null;
}

export const ADMIN_EMAIL = 'abdulhannanseoo@gmail.com';

// Verbatim constraints synchronized with firebase-blueprint.json & firestore.rules
export const PRODUCT_LIMITS = {
  titleMin: 2,
  titleMax: 140,
  categoryMin: 2,
  categoryMax: 60,
  priceMax: 10000000,
  urlMin: 8,
  urlMax: 1000,
  shortDescMin: 5,
  shortDescMax: 280,
  fullDescMax: 3000,
  prosMax: 8,
  consMax: 6,
  bulletMax: 120,
  idMax: 128,
} as const;

export const HTTPS_URL_PATTERN = /^https:\/\/[^\s]+$/;
export const IMAGE_URL_PATTERN = /^(|https:\/\/[^\s]+|\/src\/assets\/images\/[^\s]+)$/;
export const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const PLATFORM_LABELS: Record<AffiliatePlatform, string> = {
  amazon: 'Amazon',
  jvzoo: 'JVZoo',
  warriorplus: 'WarriorPlus',
  other: 'Partner',
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  BDT: '৳',
  EUR: '€',
  GBP: '£',
};

export function formatPrice(amount: number, currency: CurrencyCode): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? '$';
  if (currency === 'BDT') {
    return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
  }
  return `${symbol}${amount.toFixed(2)}`;
}

export function validateProductInput(input: ProductFormInput): string | null {
  const title = input.title.trim();
  if (title.length < PRODUCT_LIMITS.titleMin || title.length > PRODUCT_LIMITS.titleMax) {
    return `Title must be ${PRODUCT_LIMITS.titleMin}–${PRODUCT_LIMITS.titleMax} characters.`;
  }
  const category = input.category.trim();
  if (category.length < PRODUCT_LIMITS.categoryMin || category.length > PRODUCT_LIMITS.categoryMax) {
    return `Category must be ${PRODUCT_LIMITS.categoryMin}–${PRODUCT_LIMITS.categoryMax} characters.`;
  }
  if (!Number.isFinite(input.price) || input.price < 0 || input.price > PRODUCT_LIMITS.priceMax) {
    return 'Price must be a valid non-negative number.';
  }
  if (
    input.originalPrice !== null &&
    (!Number.isFinite(input.originalPrice) ||
      input.originalPrice < 0 ||
      input.originalPrice > PRODUCT_LIMITS.priceMax)
  ) {
    return 'Original price must be a valid non-negative number.';
  }
  const affUrl = input.affiliateUrl.trim();
  if (affUrl.length > PRODUCT_LIMITS.urlMax || !HTTPS_URL_PATTERN.test(affUrl)) {
    return 'Affiliate URL must start with https:// and contain no spaces.';
  }
  const imgUrl = input.imageUrl.trim();
  if (imgUrl.length > PRODUCT_LIMITS.urlMax || !IMAGE_URL_PATTERN.test(imgUrl)) {
    return 'Image URL must be empty, start with https://, or reference /src/assets/images/.';
  }
  const shortDesc = input.shortDescription.trim();
  if (shortDesc.length < PRODUCT_LIMITS.shortDescMin || shortDesc.length > PRODUCT_LIMITS.shortDescMax) {
    return `Short description must be ${PRODUCT_LIMITS.shortDescMin}–${PRODUCT_LIMITS.shortDescMax} characters.`;
  }
  if (input.fullDescription.trim().length > PRODUCT_LIMITS.fullDescMax) {
    return `Detailed description cannot exceed ${PRODUCT_LIMITS.fullDescMax} characters.`;
  }
  if (!Number.isFinite(input.rating) || input.rating < 0 || input.rating > 5) {
    return 'Rating must be between 0 and 5.';
  }
  return null;
}
