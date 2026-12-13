export type ProductCategory = string;

export type MenuItemStatus = 'available' | 'sold_out' | 'hidden';

export type DailyMenuStatus = 'draft' | 'published';

export type AdminRole = 'owner' | 'assistant';

export interface AdminProfile {
  uid: string;
  email: string;
  role: AdminRole;
  displayName?: string;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  slug?: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDescription: string;
  detailedDescription?: string;
  priceInInr?: number; // Configured price in Indian Rupees (e.g. 450)
  variantSize?: string; // Optional serving size/variant (e.g. "Box of 6", "1 Loaf", "500g")
  image: string;
  imageAlt: string;
  isFeatured?: boolean;
  isPublicCatalogue?: boolean; // Controls visibility in the public permanent catalogue
  isArchived?: boolean;        // Soft delete / archived flag
  leadTimeHours?: number;     // e.g. 24 or 48 hours notice
  badge?: string;             // e.g. "Signature Bake", "Customer Favorite"
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DailyMenuItem {
  id: string;                 // unique item id or productId
  productId: string;          // reference to permanent product catalogue
  productName: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDescription: string;
  priceInInr?: number;
  variantSize?: string;
  status: MenuItemStatus;     // 'available' | 'sold_out' | 'hidden'
  quantityNote?: string;      // Optional baker note (e.g. "Batch of 10 available")
  displayOrder?: number;
  image: string;
  imageAlt: string;
}

export interface DailyMenu {
  id: string;                 // usually matches date YYYY-MM-DD
  date: string;               // YYYY-MM-DD in Asia/Kolkata
  status: DailyMenuStatus;    // 'draft' | 'published'
  notes?: string;             // Daily baker theme or note (e.g. "Weekend Specials")
  capacityTargetNote?: string; // Notice on daily capacity target
  items: DailyMenuItem[];     // Any number of desserts (no fixed min or max)
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  slug?: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  itemCountHint: string;
  displayOrder?: number;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandConfig {
  name: string;
  descriptor: string;
  headline: string;
  tagline: string;
  locationCity: string;
  locationState: string;
  locationCountry: string;
  locationPickupNote: string;
  whatsappNumber: string; // e.g. "919876543210" without + sign
  displayPhone: string;   // e.g. "+91 98765 43210"
  instagramHandle: string;
  instagramUrl: string;
  emailPlaceholder?: string;
  defaultWhatsappMessage: string;
  customCakeWhatsappMessage: string;
  pickupOnlyNotice: string;
  disclaimerNotice: string;
  features: {
    customCakesEnabled: boolean;
    announcementBannerEnabled: boolean;
  };
}
