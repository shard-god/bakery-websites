import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config';
import { Product, DailyMenu, DailyMenuItem, BrandConfig } from '../types/bakery';
import { productsData, brandConfig as fallbackBrandConfig } from '../data/bakeryData';
import { getKolkataTodayString } from '../utils/dateUtils';

// Local storage keys for Setup/Demo Mode persistence
const STORAGE_KEY_PRODUCTS = 'unusual_bakery_products_v2';
const STORAGE_KEY_DAILY_MENUS = 'unusual_bakery_daily_menus_v2';
const STORAGE_KEY_SETTINGS = 'unusual_bakery_settings_v2';

// In-memory / initial seed data helper
function initializeLocalDemoStore() {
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
    
    // Choose 3 distinct products for today's initial menu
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

// Initialize on module load
if (typeof window !== 'undefined') {
  initializeLocalDemoStore();
}

/* =========================================================================
   PRODUCTS REPOSITORY
   ========================================================================= */

export async function fetchPublicProducts(): Promise<Product[]> {
  if (isFirebaseConfigured() && db) {
    try {
      const q = query(
        collection(db, 'products'),
        where('isPublicCatalogue', '==', true),
        where('isArchived', '==', false)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
    } catch (err) {
      console.warn('Error fetching products from Firestore, falling back to local demo:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  const prods: Product[] = raw ? JSON.parse(raw) : [];
  return prods.filter(p => p.isPublicCatalogue && !p.isArchived);
}

export async function fetchAllProductsForAdmin(): Promise<Product[]> {
  if (isFirebaseConfigured() && db) {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
    } catch (err) {
      console.warn('Error fetching all products from Firestore:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveProduct(product: Partial<Product> & { name: string; category: any }): Promise<Product> {
  const now = new Date().toISOString();
  const id = product.id || `prod_${Date.now()}`;
  const slug = product.slug || product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const fullProduct: Product = {
    id,
    name: product.name,
    slug,
    category: product.category,
    categoryLabel: product.categoryLabel || product.category.toUpperCase(),
    shortDescription: product.shortDescription || '',
    detailedDescription: product.detailedDescription || '',
    priceInInr: product.priceInInr,
    variantSize: product.variantSize,
    image: product.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
    imageAlt: product.imageAlt || product.name,
    isFeatured: !!product.isFeatured,
    isPublicCatalogue: product.isPublicCatalogue !== false,
    isArchived: !!product.isArchived,
    leadTimeHours: product.leadTimeHours || 24,
    badge: product.badge,
    tags: product.tags || [],
    createdAt: product.createdAt || now,
    updatedAt: now,
  };

  if (isFirebaseConfigured() && db) {
    try {
      await setDoc(doc(db, 'products', id), fullProduct, { merge: true });
    } catch (err) {
      console.error('Error saving product to Firestore:', err);
    }
  }

  // Update local store as well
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

export async function archiveProduct(productId: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    try {
      await updateDoc(doc(db, 'products', productId), {
        isArchived: true,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Error archiving product in Firestore:', err);
    }
  }

  const all = await fetchAllProductsForAdmin();
  const updated = all.map(p => p.id === productId ? { ...p, isArchived: true, updatedAt: new Date().toISOString() } : p);
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(updated));
}

/* =========================================================================
   DAILY MENU REPOSITORY
   Supports any number of desserts (no fixed minimum or maximum)
   ========================================================================= */

export async function fetchPublishedDailyMenu(dateStr: string): Promise<DailyMenu | null> {
  if (isFirebaseConfigured() && db) {
    try {
      const menuDoc = await getDoc(doc(db, 'daily_menus', dateStr));
      if (!menuDoc.exists()) return null;
      const data = menuDoc.data();
      if (data.status !== 'published') return null;

      // Fetch items subcollection
      const itemsSnapshot = await getDocs(
        query(collection(db, 'daily_menus', dateStr, 'items'), orderBy('displayOrder', 'asc'))
      );

      const items: DailyMenuItem[] = itemsSnapshot.docs
        .map(d => ({ id: d.id, ...d.data() } as DailyMenuItem))
        .filter(it => it.status !== 'hidden'); // Do not show hidden items to the public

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
    } catch (err) {
      console.warn('Error fetching daily menu from Firestore, using local store:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return null;
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  const found = menus[dateStr];
  if (!found || found.status !== 'published') return null;

  return {
    ...found,
    items: found.items.filter(it => it.status !== 'hidden')
  };
}

export async function fetchDailyMenuForAdmin(dateStr: string): Promise<DailyMenu | null> {
  if (isFirebaseConfigured() && db) {
    try {
      const menuDoc = await getDoc(doc(db, 'daily_menus', dateStr));
      if (!menuDoc.exists()) return null;
      const data = menuDoc.data();

      const itemsSnapshot = await getDocs(
        query(collection(db, 'daily_menus', dateStr, 'items'), orderBy('displayOrder', 'asc'))
      );
      const items: DailyMenuItem[] = itemsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as DailyMenuItem));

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
    } catch (err) {
      console.warn('Error fetching admin menu from Firestore:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return null;
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  return menus[dateStr] || null;
}

export async function fetchAllMenusForAdmin(): Promise<DailyMenu[]> {
  if (isFirebaseConfigured() && db) {
    try {
      const snapshot = await getDocs(query(collection(db, 'daily_menus'), orderBy('date', 'desc')));
      const menus: DailyMenu[] = [];
      for (const d of snapshot.docs) {
        const data = d.data();
        const itemsSnapshot = await getDocs(
          query(collection(db, 'daily_menus', d.id, 'items'), orderBy('displayOrder', 'asc'))
        );
        const items = itemsSnapshot.docs.map(it => ({ id: it.id, ...it.data() } as DailyMenuItem));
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
      return menus;
    } catch (err) {
      console.warn('Error fetching all menus from Firestore:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY_DAILY_MENUS);
  if (!raw) return [];
  const menus: Record<string, DailyMenu> = JSON.parse(raw);
  return Object.values(menus).sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveDailyMenu(menu: DailyMenu): Promise<DailyMenu> {
  const now = new Date().toISOString();
  const updatedMenu: DailyMenu = {
    ...menu,
    updatedAt: now,
    createdAt: menu.createdAt || now
  };

  if (isFirebaseConfigured() && db) {
    try {
      // Save main menu doc
      await setDoc(doc(db, 'daily_menus', menu.date), {
        date: menu.date,
        status: menu.status,
        notes: menu.notes || '',
        capacityTargetNote: menu.capacityTargetNote || '',
        createdAt: updatedMenu.createdAt,
        updatedAt: now,
      });

      // Update items subcollection
      const itemsColRef = collection(db, 'daily_menus', menu.date, 'items');
      for (const item of menu.items) {
        await setDoc(doc(itemsColRef, item.productId), item, { merge: true });
      }
    } catch (err) {
      console.error('Error saving daily menu to Firestore:', err);
    }
  }

  // Update local storage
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
    try {
      const itemRef = doc(db, 'daily_menus', dateStr, 'items', productId);
      await updateDoc(itemRef, { status: newStatus });
    } catch (err) {
      console.error('Error updating item status in Firestore:', err);
    }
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
    try {
      await setDoc(doc(db, 'site_settings', 'general'), merged, { merge: true });
    } catch (err) {
      console.error('Error writing settings to Firestore:', err);
    }
  }

  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(merged));
  return merged;
}
