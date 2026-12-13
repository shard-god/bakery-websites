import { doc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config';
import { productsData, categoriesData, brandConfig } from '../data/bakeryData';
import { Product } from '../types/bakery';
import { getKolkataTodayString } from '../utils/dateUtils';

/**
 * 1-Click Seeding Tool for Admin Portal:
 * Seeds the connected Firebase Firestore database with demonstration products,
 * initial category structure, today's daily menu, and brand settings.
 */
export async function seedInitialFirestoreData(ownerUid: string, ownerEmail: string): Promise<{ success: boolean; message: string }> {
  if (!isFirebaseConfigured() || !db) {
    return {
      success: false,
      message: 'Firebase is not connected yet. Please add your credentials in .env first.'
    };
  }

  try {
    const now = new Date().toISOString();

    // 1. Provision initial Owner Admin Profile in admin_users
    await setDoc(doc(db, 'admin_users', ownerUid), {
      email: ownerEmail,
      role: 'owner',
      displayName: 'Bakery Owner',
      createdAt: now,
    }, { merge: true });

    // 2. Seed initial Brand Settings
    await setDoc(doc(db, 'site_settings', 'general'), brandConfig, { merge: true });

    // 2b. Seed initial Categories (deterministic IDs prevent duplicates)
    for (let cIdx = 0; cIdx < categoriesData.length; cIdx++) {
      const c = categoriesData[cIdx];
      await setDoc(doc(db, 'categories', c.id), {
        ...c,
        slug: c.id,
        displayOrder: cIdx,
        isArchived: false,
        createdAt: now,
        updatedAt: now,
      }, { merge: true });
    }

    // 3. Seed Products Catalogue
    for (let i = 0; i < productsData.length; i++) {
      const p = productsData[i];
      const productDoc: Product = {
        id: p.id,
        name: p.name,
        slug: p.id,
        category: p.category,
        categoryLabel: p.categoryLabel,
        shortDescription: p.shortDescription,
        detailedDescription: p.detailedDescription,
        priceInInr: [450, 550, 280, 320, 380, 240, 260, 480, 320, 290, 260][i % 11],
        variantSize: p.category === 'cupcakes' ? 'Box of 6' : p.category === 'cakes' ? '1 kg' : 'Standard',
        image: p.image,
        imageAlt: p.imageAlt,
        isFeatured: p.isFeatured || false,
        isPublicCatalogue: true,
        isArchived: false,
        leadTimeHours: p.leadTimeHours || 24,
        badge: p.badge,
        tags: p.tags || [],
        createdAt: now,
        updatedAt: now,
      };

      await setDoc(doc(db, 'products', p.id), productDoc, { merge: true });
    }

    // 4. Seed Today's Initial Daily Menu
    const today = getKolkataTodayString();
    await setDoc(doc(db, 'daily_menus', today), {
      date: today,
      status: 'published',
      notes: 'Handcrafted this morning in Chennai. Reserve your pickup slot on WhatsApp!',
      capacityTargetNote: 'Daily baking capacity: 3–4 signature selections',
      createdAt: now,
      updatedAt: now,
    }, { merge: true });

    const selectedProds = productsData.slice(0, 3);
    for (let j = 0; j < selectedProds.length; j++) {
      const sp = selectedProds[j];
      await setDoc(doc(db, 'daily_menus', today, 'items', sp.id), {
        id: `item-${sp.id}`,
        productId: sp.id,
        productName: sp.name,
        category: sp.category,
        categoryLabel: sp.categoryLabel,
        shortDescription: sp.shortDescription,
        priceInInr: [450, 550, 280][j % 3],
        variantSize: sp.category === 'cupcakes' ? 'Box of 6' : 'Standard',
        status: j === 1 ? 'sold_out' : 'available',
        displayOrder: j,
        image: sp.image,
        imageAlt: sp.imageAlt,
      }, { merge: true });
    }

    return {
      success: true,
      message: 'Initial bakery catalogue, settings, and today\'s menu seeded to Firestore successfully!'
    };
  } catch (err: any) {
    console.error('Seeding error:', err);
    return {
      success: false,
      message: `Seeding failed: ${err.message || 'Check Firestore security rules and network.'}`
    };
  }
}
