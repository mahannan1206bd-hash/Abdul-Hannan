import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, isPermissionOrOfflineError, OperationType } from './firebase';
import {
  ADMIN_EMAIL,
  PRODUCT_LIMITS,
  type AffiliatePlatform,
  type ClickLogEntry,
  type CurrencyCode,
  type Product,
  type ProductFormInput,
} from './types';
import { STARTER_PRODUCTS } from '../data/starterProducts';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : 'Untitled Product',
    platform: (['amazon', 'jvzoo', 'warriorplus', 'other'].includes(String(data.platform))
      ? data.platform
      : 'other') as AffiliatePlatform,
    category: typeof data.category === 'string' ? data.category : 'General',
    price: typeof data.price === 'number' ? data.price : 0,
    originalPrice: typeof data.originalPrice === 'number' ? data.originalPrice : null,
    currency: (['USD', 'BDT', 'EUR', 'GBP'].includes(String(data.currency))
      ? data.currency
      : 'USD') as CurrencyCode,
    affiliateUrl: typeof data.affiliateUrl === 'string' ? data.affiliateUrl : 'https://example.com',
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    shortDescription: typeof data.shortDescription === 'string' ? data.shortDescription : '',
    fullDescription: typeof data.fullDescription === 'string' ? data.fullDescription : '',
    pros: Array.isArray(data.pros) ? data.pros.filter((v): v is string => typeof v === 'string').slice(0, PRODUCT_LIMITS.prosMax) : [],
    cons: Array.isArray(data.cons) ? data.cons.filter((v): v is string => typeof v === 'string').slice(0, PRODUCT_LIMITS.consMax) : [],
    rating: typeof data.rating === 'number' ? Math.max(0, Math.min(5, data.rating)) : 4.5,
    featured: Boolean(data.featured),
    active: Boolean(data.active),
    clickCount: typeof data.clickCount === 'number' ? data.clickCount : 0,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function sanitizeProductPayload(input: ProductFormInput) {
  const pros = input.pros
    .map((p) => p.trim().slice(0, PRODUCT_LIMITS.bulletMax))
    .filter(Boolean)
    .slice(0, PRODUCT_LIMITS.prosMax);
  const cons = input.cons
    .map((c) => c.trim().slice(0, PRODUCT_LIMITS.bulletMax))
    .filter(Boolean)
    .slice(0, PRODUCT_LIMITS.consMax);

  return {
    title: input.title.trim().slice(0, PRODUCT_LIMITS.titleMax),
    platform: input.platform,
    category: input.category.trim().slice(0, PRODUCT_LIMITS.categoryMax),
    price: Number(input.price),
    originalPrice: input.originalPrice === null ? null : Number(input.originalPrice),
    currency: input.currency,
    affiliateUrl: input.affiliateUrl.trim().slice(0, PRODUCT_LIMITS.urlMax),
    imageUrl: input.imageUrl.trim().slice(0, PRODUCT_LIMITS.urlMax),
    shortDescription: input.shortDescription.trim().slice(0, PRODUCT_LIMITS.shortDescMax),
    fullDescription: input.fullDescription.trim().slice(0, PRODUCT_LIMITS.fullDescMax),
    pros,
    cons,
    rating: Math.max(0, Math.min(5, Number(input.rating))),
    featured: Boolean(input.featured),
    active: Boolean(input.active),
  };
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function fetchPublicProducts(): Promise<{
  products: Product[];
  rulesMissingOrOffline: boolean;
}> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('active', '==', true),
      limit(100),
    );
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      mapDocToProduct(d.id, d.data() as Record<string, unknown>),
    );
    items.sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
      return bTime - aTime;
    });
    return { products: items, rulesMissingOrOffline: false };
  } catch (error) {
    if (isPermissionOrOfflineError(error)) {
      return { products: [], rulesMissingOrOffline: true };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(200));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      mapDocToProduct(d.id, d.data() as Record<string, unknown>),
    );
    items.sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
      return bTime - aTime;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(input: ProductFormInput, ownerId: string): Promise<string> {
  const path = 'products';
  try {
    const clean = sanitizeProductPayload(input);
    const ref = await addDoc(collection(db, path), {
      ...clean,
      clickCount: 0,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(
  productId: string,
  input: ProductFormInput,
  currentClickCount: number,
): Promise<void> {
  const path = `products/${productId}`;
  try {
    const clean = sanitizeProductPayload(input);
    await updateDoc(doc(db, 'products', productId), {
      ...clean,
      clickCount: currentClickCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductActive(productId: string, nextActive: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      active: nextActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProducts(ownerId: string): Promise<number> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    STARTER_PRODUCTS.forEach((item, idx) => {
      const ref = doc(db, 'products', `starter_${idx + 1}_${Date.now()}`);
      batch.set(ref, {
        title: item.title,
        platform: item.platform,
        category: item.category,
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        currency: item.currency,
        affiliateUrl: item.affiliateUrl,
        imageUrl: item.imageUrl ?? '',
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription ?? '',
        pros: item.pros ?? [],
        cons: item.cons ?? [],
        rating: item.rating,
        featured: item.featured,
        active: item.active,
        clickCount: 0,
        ownerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return STARTER_PRODUCTS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function logAffiliateClick(product: Product): Promise<void> {
  if (product.isDemo) return;
  try {
    await addDoc(collection(db, 'clickLogs'), {
      productId: product.id,
      platform: product.platform,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking outbound click log; never interrupt the shopper's click-through.
  }
}

export async function fetchRecentClickLogs(): Promise<ClickLogEntry[]> {
  const path = 'clickLogs';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        productId: typeof data.productId === 'string' ? data.productId : '',
        platform: (['amazon', 'jvzoo', 'warriorplus', 'other'].includes(String(data.platform))
          ? data.platform
          : 'other') as AffiliatePlatform,
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
