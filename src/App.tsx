import React, { useState, useEffect } from 'react';
import { ProductCategory, Product, AdminProfile, CategoryInfo } from './types/bakery';
import { subscribeAdminAuth, signOutAdmin } from './firebase/authService';
import { fetchCategories } from './firebase/dbService';

// Public Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TodaysMenu } from './components/TodaysMenu';
import { Introduction } from './components/Introduction';
import { Categories } from './components/Categories';
import { FeaturedProducts } from './components/FeaturedProducts';
import { CustomCakes } from './components/CustomCakes';
import { WhyChooseUs } from './components/WhyChooseUs';
import { OurStory } from './components/OurStory';
import { HowToOrder } from './components/HowToOrder';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

// Admin Components
import { AdminLogin } from './admin/AdminLogin';
import { AdminLayout, AdminTab } from './admin/AdminLayout';
import { Dashboard } from './admin/Dashboard';
import { DailyMenuManager } from './admin/DailyMenuManager';
import { ProductsManager } from './admin/ProductsManager';
import { CategoriesManager } from './admin/CategoriesManager';
import { MenuScheduler } from './admin/MenuScheduler';
import { ContactSettingsManager } from './admin/ContactSettingsManager';
import { ContentManager } from './admin/ContentManager';

export const App: React.FC = () => {
  // Routing state
  const [isAdminView, setIsAdminView] = useState(() => {
    return window.location.pathname.startsWith('/admin') || window.location.hash === '#admin';
  });
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [currentAdminProfile, setCurrentAdminProfile] = useState<AdminProfile | null>(null);

  // Public state
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const loadPublicCategories = async () => {
    try {
      setCategoriesLoading(true);
      const cats = await fetchCategories(false);
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdminView) {
      loadPublicCategories();
    }
  }, [isAdminView]);

  // Subscribe to authentication state
  useEffect(() => {
    const unsubscribe = subscribeAdminAuth((profile) => {
      setCurrentAdminProfile(profile);
    });
    return () => unsubscribe();
  }, []);

  // Handle browser back/forward and URL paths
  useEffect(() => {
    const handlePopState = () => {
      const isAdm = window.location.pathname.startsWith('/admin') || window.location.hash === '#admin';
      setIsAdminView(isAdm);
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const handleNavigateToAdmin = () => {
    window.history.pushState(null, '', '/admin');
    setIsAdminView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToPublicSite = () => {
    window.history.pushState(null, '', '/');
    setIsAdminView(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setCurrentAdminProfile(null);
  };

  // Render Admin Portal if in admin mode
  if (isAdminView) {
    if (!currentAdminProfile) {
      return (
        <AdminLogin
          onLoginSuccess={(profile) => setCurrentAdminProfile(profile)}
          onBackToPublicSite={handleBackToPublicSite}
        />
      );
    }

    return (
      <AdminLayout
        currentProfile={currentAdminProfile}
        currentTab={adminTab}
        onSelectTab={(tab) => setAdminTab(tab)}
        onLogout={handleLogout}
        onBackToPublicSite={handleBackToPublicSite}
      >
        {adminTab === 'dashboard' && (
          <Dashboard
            onSelectTab={(t) => setAdminTab(t)}
            adminEmail={currentAdminProfile.email}
            adminUid={currentAdminProfile.uid}
          />
        )}
        {adminTab === 'daily-menu' && <DailyMenuManager />}
        {adminTab === 'products' && <ProductsManager />}
        {adminTab === 'categories' && <CategoriesManager />}
        {adminTab === 'schedule' && <MenuScheduler onSelectTab={(t) => setAdminTab(t)} />}
        {adminTab === 'contact' && <ContactSettingsManager />}
        {adminTab === 'content' && <ContentManager />}
      </AdminLayout>
    );
  }

  // Render Public Boutique Bakery Website
  return (
    <div className="flex flex-col min-h-screen selection:bg-brand-biscuit selection:text-brand-dark">
      {/* Sticky Navigation with Admin Link */}
      <Navbar onNavigateToAdmin={handleNavigateToAdmin} />

      {/* Main Content Sections */}
      <main className="flex-grow">
        <Hero />
        {/* Dynamic Today's Menu Section */}
        <TodaysMenu />
        <Introduction />
        <Categories
          categories={categories}
          loading={categoriesLoading}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
        />
        <FeaturedProducts
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          onOpenProductModal={(product) => setActiveModalProduct(product)}
        />
        <CustomCakes />
        <WhyChooseUs />
        <OurStory />
        <HowToOrder />
        <ContactSection />
      </main>

      {/* Footer with Admin Link */}
      <Footer />

      {/* Floating Sticky WhatsApp Button */}
      <FloatingWhatsApp />

      {/* Product Details Modal */}
      <ProductModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
      />
    </div>
  );
};

export default App;
