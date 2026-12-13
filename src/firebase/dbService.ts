import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config';
import { Product, DailyMenu, DailyMenuItem, BrandConfig, CategoryInfo } from '../types/bakery';
import { productsData, categoriesData, brandConfig as fallbackBrandConfig } from '../data/bakeryData';
import { getKolkataTodayString } from '../utils/dateUtils';

// Local storage keys for Setup/Demo Mode persistence
const STORAGE_KEY_PRODUCTS = 'unusual_bakery_products_v2';
const STORAGE_KEY_CATEGORIES = 'unusual_bakery_categories_v1';
const STORAGE_KEY_DAILY_MENUS = 'unusual_bakery_daily_menus_v2';
const STORAGE_KEY_SETTINGS = 'unusual_bakery_settings_v2';

/**
 * Removes any properties with `undefined` values before writing to Firestore.
 * Firestore throws `Unsupported field value: undefined` if any field is `undefined`.
 */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

// In-memory / initial seed data helper (used only in Setup/Demo Mode when Firebase is not configured)
function initializeLocalDemoStore() {
  if (!localStorage.getItem(STORAGE_KEY_CATEGORIES)) {
    const now = new Date().toISOString();
    const initialCategories: CategoryInfo[] = categoriesData.map((c, idx) => ({
      ...c,
      slug: c.id,
      displayOrder: idx,
      isArchived: false,
      createdAt: now,
      updatedAt: now,
    }));
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(initialCategories));
  }

  if (!localStorage.getItem(STORAGE_KEY_PRODUCTS)) {
    const initialProducts: Product[] = productsData.map((p, idx) => ({
      ...p,
      slug: p.id,
      priceInInr: [450, 550, 280, 320, 380, 240, 260, 480, 320, 290, 260][idx % 11],
      variantSize: p.category === 'cupcakes' ? 'Box of 6' : p.category === 'cakes' ? '1 kg' : 'Standard',
      isPublicCatalogue: true,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(initialProducts));
  }

  if (!localStorage.getItem(STORAGE_KEY_DAILY_MENUS)) {
    const today = getKolkataTodayString();
    const allProds: Product[] = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS) || '[]');

    const selected = allProds.slice(0, 3);
    const initialTodayMenu: DailyMenu = {
      id: today,
      date: today,
      status: 'published',
      notes: 'Freshly baked today in small batches. Order early for scheduled pickup!',
      capacityTargetNote: 'Daily baking capacity: 3–4 signature selections',
      items: selected.map((prod, index) => ({
        id: `item-${prod.id}`,
        productId: prod.id,
        productName: prod.name,
        category: prod.category,
        categoryLabel: prod.categoryLabel,
        shortDescription: prod.shortDescription,
        priceInInr: prod.priceInInr,
        variantSize: prod.variantSize,
        status: index === 1 ? 'sold_out' : 'available',
        quantityNote: index === 0 ? 'Batch of 8 loaves baked this morning' : undefined,
        displayOrder: index,
        image: prod.image,
        imageAlt: prod.imageAlt
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const initialMenus: Record<string, DailyMenu> = {
      [today]: initialTodayMenu
    };
    localStorage.setItem(STORAGE_KEY_DAILY_MENUS, JSON.stringify(initialMenus));
  }

  if (!localStorage.getItem(STORAGE_KEY_SETTINGS)) {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(fallbackBrandConfig));
  }
}

// Initialize demo store only when Firebase is NOT configured
if (typeof window !== 'undefined' && !isFirebaseConfigured()) {
  initializeLocalDemoStore();
}

/* =========================================================================
   CATEGORIES REPOSITORY (Dynamic, Unlimited Categories)
   ========================================================================= */

function getDefaultCategories(): CategoryInfo[] {
  return categoriesData.map((c, idx) => ({
    ...c,
    slug: c.id,
    displayOrder: idx,
    isArchived: false,
  }));
}

export async function fetchCategories(includeArchived = false): Promise<CategoryInfo[]> {
  let list: CategoryInfo[] = [];

  if (isFirebaseConfigured() && db) {
    const snapshot = await getDocs(collection(db, 'categories'));
    if (snapshot.empty) {
      // Graceful read fallback for public visitors before admin initializes categories
      list = getDefaultCategories();
    } else {
      list = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as CategoryInfo));
    }
  } else {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    list = raw ? JSON.parse(raw) : getDefaultCategories();
  }

  return list
    .filter(c => includeArchived || !c.isArchived)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

/**
 * Idempotently ensures the 5 default categories exist in Firestore when an admin
 * opens category or product management for the first time. Uses deterministic IDs
 * so duplicate categories are never created.
 */
export async function ensureDefaultCategoriesInFirestore(): Promise<CategoryInfo[]> {
  if (!isFirebaseConfigured() || !db) {
    return fetchCategories(true);
  }

  const snapshot = await getDocs(collection(db, 'categories'));
  if (snapshot.empty) {
    const now = new Date().toISOString();
    const defaults = getDefaultCategories();
    for (const cat of defaults) {
      const docData: CategoryInfo = {
        ...cat,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'categories', cat.id), stripUndefined(docData as unknown as Record<string, unknown>), { merge: true });
    }
    return defaults;
  }

  return snapshot.docs
    .map(d => ({ ...d.data(), id: d.id } as CategoryInfo))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export async function saveCategory(
  category: Partial<CategoryInfo> & { name: string }
): Promise<CategoryInfo> {
  const trimmedName = category.name.trim();
  if (!trimmedName) {
    throw new Error('Category name is required.');
  }

  // Ensure default categories exist before saving so we don't lose the initial 5
  const existing = isFirebaseConfigured() && db
    ? await ensureDefaultCategoriesInFirestore()
    : await fetchCategories(true);

  const normalizedNewName = trimmedName.toLowerCase();
  const duplicate = existing.find(
    c => c.id !== category.id && c.name.trim().toLowerCase() === normalizedNewName
  );
  if (duplicate) {
    throw new Error(`A category named "${duplicate.name}" already exists.`);
  }

  const now = new Date().toISOString();
  const slug = trimmedName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  let id = category.id;
  if (!id) {
    const baseId = slug || `cat_${Date.now()}`;
    const idTaken = existing.some(c => c.id === baseId);
    id = idTaken ? `${baseId}_${Date.now().toString(36)}` : baseId;
  }

  const maxOrder = existing.reduce((max, c) => Math.max(max, c.displayOrder ?? 0), -1);
  const existingCat = existing.find(c => c.id === id);

  const fullCategory: CategoryInfo = {
    id,
    name: trimmedName,
    slug: category.slug || slug || id,
    tagline: (category.tagline || 'Handcrafted Collection').trim(),
    description: (category.description || 'Small-batch desserts crafted to order in Chennai.').trim(),
    image: category.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
    imageAlt: (category.imageAlt || trimmedName).trim(),
    itemCountHint: (category.itemCountHint || 'Small-Batch Bakes').trim(),
    displayOrder: category.displayOrder ?? existingCat?.displayOrder ?? maxOrder + 1,
    isArchived: !!category.isArchived,
    createdAt: category.createdAt || existingCat?.createdAt || now,
    updatedAt: now,
  };

  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'categories', id), stripUndefined(fullCategory as unknown as Record<string, unknown>));

    // If category was renamed, sync categoryLabel on existing products referencing this category
    if (existingCat && existingCat.name !== trimmedName) {
      const prodsSnap = await getDocs(query(collection(db, 'products'), where('category', '==', id)));
      for (const pDoc of prodsSnap.docs) {
        await updateDoc(pDoc.ref, { categoryLabel: trimmedName, updatedAt: now });
      }
    }
    return fullCategory;
  }

  // Setup / Demo Mode
  const all = await fetchCategories(true);
  const idx = all.findIndex(c => c.id === id);
  if (idx >= 0) {
    all[idx] = fullCategory;
  } else {
    all.push(fullCategory);
  }
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(all));

  if (existingCat && existingCat.name !== trimmedName) {
    const prods = await fetchAllProductsForAdmin();
    const updatedProds = prods.map(p =>
      p.category === id ? { ...p, categoryLabel: trimmedName, updatedAt: now } : p
    );
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(updatedProds));
  }

  return fullCategory;
}

export async function reorderCategories(orderedCategories: CategoryInfo[]): Promise<void> {
  const now = new Date().toISOString();
  const reindexed = orderedCategories.map((c, idx) => ({
    ...c,
    displayOrder: idx,
    updatedAt: now,
  }));

  if (isFirebaseConfigured() && db) {
    await ensureDefaultCategoriesInFirestore();
    for (const cat of reindexed) {
      await setDoc(doc(db, 'categories', cat.id), stripUndefined(cat as unknown as Record<string, unknown>), { merge: true });
    }
    return;
  }

  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(reindexed));
}

export async function archiveCategory(categoryId: string, archive = true): Promise<void> {
  if (archive) {
    const allProducts = await fetchAllProductsForAdmin();
    const dependentActiveProducts = allProducts.filter(
      p => !p.isArchived && p.category.trim().toLowerCase() === categoryId.trim().toLowerCase()
    );
    if (dependentActiveProducts.length > 0) {
      throw new Error(
        `Cannot archive this category because ${dependentActiveProducts.length} active product(s) are still assigned to it. Please reassign or archive those products first.`
      );
    }
  }

  const now = new Date().toISOString();

  if (isFirebaseConfigured() && db) {
    await ensureDefaultCategoriesInFirestore();
    await updateDoc(doc(db, 'categories', categoryId), {
      isArchived: archive,
      updatedAt: now,
    });
    return;
  }

  const all = await fetchCategories(true);
  const updated = all.map(c => c.id === categoryId ? { ...c, isArchived: archive, updatedAt: now } : c);
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(updated));
}

/* =========================================================================
   PRODUCTS REPOSITORY
   ========================================================================= */

export async function fetchPublicProducts(): Promise<Product[]> {
  if (isFirebaseConfigured() && db) {
    const q = query(
      collection(db, 'products'),
      where('isPublicCatalogue', '==', true),
      where('isArchived', '==', false)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map(d => ({ ...d.data(), id: d.id } as Product))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  const prods: Product[] = raw ? JSON.parse(raw) : [];
  return prods.filter(p => p.isPublicCatalogue && !p.isArchived);
}

export async function fetchAllProductsForAdmin(): Promise<Product[]> {
  if (isFirebaseConfigured() && db) {
    const snapshot = await getDocs(collection(db, 'products'));
    return snapshot.docs
      .map(d => ({ ...d.data(), id: d.id } as Product))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveProduct(product: Partial<Product> & { name: string; category: Product['category'] }): Promise<Product> {
  const now = new Date().toISOString();
  const id = product.id || `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const generatedSlug = product.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = product.slug || generatedSlug || id;

  const fullProduct: Product = {
    id,
    name: product.name.trim(),
    slug,
    category: product.category,
    categoryLabel: product.categoryLabel || product.category,
    shortDescription: (product.shortDescription || '').trim(),
    detailedDescription: (product.detailedDescription || '').trim(),
    priceInInr: product.priceInInr !== undefined && !Number.isNaN(product.priceInInr) ? product.priceInInr : undefined,
    variantSize: product.variantSize?.trim() || undefined,
    image: product.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
    imageAlt: (product.imageAlt || product.name).trim(),
    isFeatured: !!product.isFeatured,
    isPublicCatalogue: product.isPublicCatalogue !== false,
    isArchived: !!product.isArchived,
    leadTimeHours: product.leadTimeHours || 24,
    badge: product.badge?.trim() || undefined,
    tags: product.tags || [],
    createdAt: product.createdAt || now,
    updatedAt: now,
  };

  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'products', id), stripUndefined(fullProduct as unknown as Record<string, unknown>));
    return fullProduct;
  }

  // Setup / Demo Mode persistence
  const all = await fetchAllProductsForAdmin();
  const index = all.findIndex(p => p.id === id);
  if (index >= 0) {
    all[index] = fullProduct;
  } else {
    all.unshift(fullProduct);
  }
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(all));

  return fullProduct;
}

export async function archiveProduct(productId: string, isArchived = true): Promise<void> {
  const now = new Date().toISOString();

  if (isFirebaseConfigured() && db) {
    await updateDoc(doc(db, 'products', productId), {
      isArchived,
      updatedAt: now
    });
    return;
  }

  const all = await fetchAllProductsForAdmin();
  const updated = all.map(p => p.id === productId ? { ...p, isArchived, updatedAt: now } : p);
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(updated));
}

/* =========================================================================
   DAILY MENU REPOSITORY
   Supports any number of desserts (no fixed minimum or maximum)
   ========================================================================= */

export async function fetchPublishedDailyMenu(dateStr: string): Promise<DailyMenu | null> {
  if (isFirebaseConfigured() && db) {
    const menuDoc = await getDoc(doc(db, 'daily_menus', dateStr));
    if (!menuDoc.exists()) return null;
    const data = menuDoc.data();
    if (data.status !== 'published') return null;

    // Query only non-hidden items so Firestore security rules allow public reads
    // without requiring a composite index on (status, displayOrder).
    const itemsSnapshot = await getDocs(
      query(
        collection(db, 'daily_menus', dateStr, 'items'),
        where('status', 'in', ['available', 'sold_out'])
      )
    );

    const items: DailyMenuItem[] = itemsSnapshot.docs
      .map(d => ({ ...d.data(), id: d.id } as DailyMenuItem))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

    return {
      id: dateStr,
      date: dateStr,
      status: 'published',
      notes: data.notes,
      capacityTargetNote: data.capacityTargetNote,
      items,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return null;
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  const found = menus[dateStr];
  if (!found || found.status !== 'published') return null;

  return {
    ...found,
    items: found.items
      .filter(it => it.status !== 'hidden')
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
  };
}

export async function fetchDailyMenuForAdmin(dateStr: string): Promise<DailyMenu | null> {
  if (isFirebaseConfigured() && db) {
    const menuDoc = await getDoc(doc(db, 'daily_menus', dateStr));
    if (!menuDoc.exists()) return null;
    const data = menuDoc.data();

    const itemsSnapshot = await getDocs(collection(db, 'daily_menus', dateStr, 'items'));
    const items: DailyMenuItem[] = itemsSnapshot.docs
      .map(d => ({ ...d.data(), id: d.id } as DailyMenuItem))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

    return {
      id: dateStr,
      date: dateStr,
      status: data.status,
      notes: data.notes,
      capacityTargetNote: data.capacityTargetNote,
      items,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return null;
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  return menus[dateStr] || null;
}

export async function fetchAllMenusForAdmin(): Promise<DailyMenu[]> {
  if (isFirebaseConfigured() && db) {
    const snapshot = await getDocs(collection(db, 'daily_menus'));
    const menus: DailyMenu[] = [];
    for (const d of snapshot.docs) {
      const data = d.data();
      const itemsSnapshot = await getDocs(collection(db, 'daily_menus', d.id, 'items'));
      const items = itemsSnapshot.docs
        .map(it => ({ ...it.data(), id: it.id } as DailyMenuItem))
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      menus.push({
        id: d.id,
        date: d.id,
        status: data.status,
        notes: data.notes,
        capacityTargetNote: data.capacityTargetNote,
        items,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt
      });
    }
    return menus.sort((a, b) => b.date.localeCompare(a.date));
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return [];
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  return Object.values(menus).sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveDailyMenu(menu: DailyMenu): Promise<DailyMenu> {
  const now = new Date().toISOString();
  const normalizedItems = menu.items.map((item, index) => ({
    ...item,
    displayOrder: index,
  }));

  const updatedMenu: DailyMenu = {
    ...menu,
    items: normalizedItems,
    updatedAt: now,
    createdAt: menu.createdAt || now
  };

  if (isFirebaseConfigured() && db) {
    // 1. Save main menu document
    await setDoc(doc(db, 'daily_menus', menu.date), stripUndefined({
      date: menu.date,
      status: menu.status,
      notes: menu.notes || '',
      capacityTargetNote: menu.capacityTargetNote || '',
      createdAt: updatedMenu.createdAt,
      updatedAt: now,
    }));

    // 2. Sync items subcollection: delete removed items, upsert current items
    const itemsColRef = collection(db, 'daily_menus', menu.date, 'items');
    const existingItemsSnap = await getDocs(itemsColRef);
    const currentIds = new Set(normalizedItems.map(it => it.productId));

    for (const existingDoc of existingItemsSnap.docs) {
      if (!currentIds.has(existingDoc.id)) {
        await deleteDoc(existingDoc.ref);
      }
    }

    for (const item of normalizedItems) {
      await setDoc(
        doc(itemsColRef, item.productId),
        stripUndefined(item as unknown as Record<string, unknown>)
      );
    }

    return updatedMenu;
  }

  // Setup / Demo Mode persistence
  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  const menus: Record<string, DailyMenu> = raw ? JSON.parse(raw) : {};
  menus[menu.date] = updatedMenu;
  localStorage.setItem(STORAGE_KEY_DAILY_MENUS, JSON.stringify(menus));

  return updatedMenu;
}

export async function updateMenuItemStatus(
  dateStr: string,
  productId: string,
  newStatus: 'available' | 'sold_out' | 'hidden'
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    const itemRef = doc(db, 'daily_menus', dateStr, 'items', productId);
    await updateDoc(itemRef, { status: newStatus });
    return;
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return;
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  if (menus[dateStr]) {
    menus[dateStr].items = menus[dateStr].items.map(it =>
      it.productId === productId ? { ...it, status: newStatus } : it
    );
    localStorage.setItem(STORAGE_KEY_DAILY_MENUS, JSON.stringify(menus));
  }
}

/* =========================================================================
   SETTINGS & CONTENT REPOSITORY
   ========================================================================= */

export async function fetchBrandSettings(): Promise<BrandConfig> {
  if (isFirebaseConfigured() && db) {
    try {
      const snap = await getDoc(doc(db, 'site_settings', 'general'));
      if (snap.exists()) {
        return { ...fallbackBrandConfig, ...snap.data() } as BrandConfig;
      }
    } catch (err) {
      console.warn('Error reading settings from Firestore:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
  return raw ? JSON.parse(raw) : fallbackBrandConfig;
}

export async function saveBrandSettings(settings: Partial<BrandConfig>): Promise<BrandConfig> {
  const current = await fetchBrandSettings();
  const merged: BrandConfig = { ...current, ...settings };

  if (isFirebaseConfigured() && db) {
    await setDoc(doc(db, 'site_settings', 'general'), stripUndefined(merged as unknown as Record<string, unknown>), { merge: true });
    return merged;
  }

  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(merged));
  return merged;
}
