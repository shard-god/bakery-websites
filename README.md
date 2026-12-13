<<<<<<< HEAD
# UNUSUAL — Unusual Desserts (Chennai, Tamil Nadu)

A complete production-quality website and private admin management system for **UNUSUAL — Unusual Desserts**, a boutique small home bakery based in Chennai, Tamil Nadu, India.

---

## 🎂 Architecture Overview

The system provides **TWO connected experiences**:

1. **Public Boutique Bakery Website (`/`)**:
   - **Today's Menu**: Baked fresh today in Chennai (`Asia/Kolkata` local time). Only shows active published items. Automatically displays **SOLD OUT** badges once marked. Graceful message if today's menu is not yet published. Never shows stale previous days.
   - **Handcrafted Catalogue**: Grouped into Cakes, Cookies, Brownies, Cupcakes, and Breads.
   - **Custom Celebration Cakes**: Bespoke WhatsApp consultation planner (toggleable by admin).
   - **Our Story & Guiding Values**: Warm home-baking philosophy without fabricated claims.
   - **3-Step Order Flow**: Customer pickup only in Chennai via WhatsApp.
   - **Contact & FAQs**: Direct WhatsApp ordering with pre-filled message generator.

2. **Private Bakery Admin Portal (`/admin`)**:
   - **Secure Authentication**: Firebase Auth with role-based access control (`owner` and `assistant`).
   - **Dashboard**: High-level overview of today's menu, available counts, upcoming schedule, and fast 1-click **Sold Out** toggles.
   - **Daily Menu Management**: The core feature! Select any number of desserts (no fixed minimum or maximum) from the permanent catalogue, set prices in INR, reorder, add quantity notes, and publish live to the public site without code deployments.
   - **Permanent Reusable Catalogue**: Create, edit, and archive recipes with image uploads to Firebase Storage.
   - **Menu Scheduler**: Plan and schedule future menus using Chennai local time (`Asia/Kolkata`).
   - **Contact & Content Settings**: Update WhatsApp numbers, display phone, Instagram handle, and pickup guidance live.

---

## 🚀 Technology Stack

- **Frontend**: React + Vite + TypeScript
- **Styling**: Tailwind CSS (Warm Ivory `#F7F2EA`, Espresso `#3B2924`, Biscuit `#D8BFA7`, Muted Sage `#66705A`, Soft White `#FFFDF9`)
- **Icons**: Lucide React
- **Backend & Database**: Google Cloud Firestore
- **Authentication**: Firebase Authentication (Email & Password)
- **Image Storage**: Firebase Storage
- **Hosting**: Firebase Hosting (SPA configuration)
- **Timezone**: `Asia/Kolkata` (Chennai)

---

## 🛠️ How to Run Locally

### 1. Install dependencies:
```bash
npm install
```

### 2. Start local development server:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

- To access the public website: [http://localhost:5173/](http://localhost:5173/)
- To access the admin portal: [http://localhost:5173/admin](http://localhost:5173/admin) (or click the lock icon in the top header)

---

## ⚙️ Google Firebase Setup (Step-by-Step for Beginners)

The project includes an automatic **Setup & Demonstration Mode**, allowing you to test all admin features and daily menus immediately using local reactive storage even before connecting Firebase.

When you are ready to connect to your live Google Firebase project, follow these simple steps:

### Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and name it `unusual-desserts` (or your preferred name).
3. Disable Google Analytics (optional) and click **Create project**.

### Step 2: Register a Web App
1. On your Firebase project overview page, click the **Web icon (`</>`)** to add an app.
2. Enter the app nickname (e.g. `UNUSUAL Bakery Web`).
3. Check the box for **"Also set up Firebase Hosting"**.
4. Click **Register app**.
5. Copy the `firebaseConfig` keys into your `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY="AIzaSy..."
VITE_FIREBASE_AUTH_DOMAIN="unusual-desserts.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="unusual-desserts"
VITE_FIREBASE_STORAGE_BUCKET="unusual-desserts.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="123456789012"
VITE_FIREBASE_APP_ID="1:123456789012:web:..."
```

### Step 3: Enable Firebase Authentication
1. In the Firebase console sidebar, navigate to **Build > Authentication**.
2. Click **Get Started**, choose **Email/Password**, enable it, and click **Save**.
3. Under the **Users** tab, click **Add user** to create your two admin accounts:
   - Owner email (e.g., `owner@unusualdesserts.com`) with a strong password.
   - Assistant email (e.g., `assistant@unusualdesserts.com`) with a strong password.

### Step 4: Create Cloud Firestore Database
1. In the sidebar, navigate to **Build > Firestore Database**.
2. Click **Create database**, choose **Production mode**, and pick a region near India (e.g. `asia-south1` Mumbai).
3. Under the **Rules** tab, paste the contents of `firestore.rules` from this repository and click **Publish**.

### Step 5: Provision Admin Roles in Firestore
In Cloud Firestore, add a document in the `admin_users` collection for each user:
- **Collection**: `admin_users`
- **Document ID**: The user's UID (found in Authentication > Users)
- **Fields**:
  - `email` (string): `owner@unusualdesserts.com`
  - `role` (string): `owner` (or `assistant`)
  - `displayName` (string): `Bakery Owner`

*(Tip: You can also use the in-app **"Seed Initial Bakery Data to Firestore"** button directly on the Admin Dashboard to automatically provision initial data!)*

### Step 6: Enable Firebase Storage
1. In the sidebar, navigate to **Build > Storage**.
2. Click **Get Started**, accept defaults.
3. Under the **Rules** tab, paste the contents of `storage.rules` from this repository and click **Publish**.

---

## 🚢 Deploying to Firebase Hosting

To deploy your live website to Firebase Hosting:

1. Install Firebase CLI globally (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```
2. Log in to your Google account:
   ```bash
   firebase login
   ```
3. Link your project:
   ```bash
   firebase use unusual-desserts
   ```
4. Build the production website:
   ```bash
   npm run build
   ```
5. Deploy:
   ```bash
   firebase deploy --only hosting
   ```
Your website will be live at `https://unusual-desserts.web.app`!

---

## 🔒 Security Summary

- **No Public Admin Signups**: Admin registration is restricted.
- **Row-Level Security (`firestore.rules`)**:
  - Anonymous visitors can only view published daily menus and public catalogue products.
  - Only authorized users with a verified profile in `admin_users` can create, update, or delete products, menus, or settings.
  - Draft menus and hidden products remain completely private.
- **Storage Security (`storage.rules`)**:
  - Only authenticated admin users can upload images (restricted to images under 5MB).
- **Environment Safety**: Service accounts and secret keys are never exposed in frontend code.
=======
# bakery-websites
>>>>>>> 269044ca52bc63d64f3bc820886c541cfc876e14
