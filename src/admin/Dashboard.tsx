import React, { useEffect, useState } from 'react';
import { DailyMenu } from '../types/bakery';
import { fetchDailyMenuForAdmin, fetchAllProductsForAdmin, fetchAllMenusForAdmin, updateMenuItemStatus } from '../firebase/dbService';
import { seedInitialFirestoreData } from '../firebase/seedData';
import { isFirebaseConfigured } from '../firebase/config';
import { getKolkataTodayString, formatKolkataDisplayDate, formatKolkataShortDate } from '../utils/dateUtils';
import { AdminTab } from './AdminLayout';
import {
  UtensilsCrossed,
  Package,
  Calendar,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Database,
  RefreshCw,
  Plus
} from 'lucide-react';

interface DashboardProps {
  onSelectTab: (tab: AdminTab) => void;
  adminEmail: string;
  adminUid: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectTab, adminEmail, adminUid }) => {
  const [todayMenu, setTodayMenu] = useState<DailyMenu | null>(null);
  const [productsCount, setProductsCount] = useState<number>(0);
  const [upcomingMenus, setUpcomingMenus] = useState<DailyMenu[]>([]);
  const [, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<string | null>(null);

  const todayStr = getKolkataTodayString();
  const formattedToday = formatKolkataDisplayDate(todayStr);
  const isConfigured = isFirebaseConfigured();

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [menu, allProds, allMenus] = await Promise.all([
        fetchDailyMenuForAdmin(todayStr),
        fetchAllProductsForAdmin(),
        fetchAllMenusForAdmin()
      ]);

      setTodayMenu(menu);
      setProductsCount(allProds.filter(p => !p.isArchived).length);

      // Find upcoming future menus
      const future = allMenus.filter(m => m.date > todayStr);
      setUpcomingMenus(future);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [todayStr]);

  const handleToggleSoldOut = async (productId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'sold_out' ? 'available' : 'sold_out';
    await updateMenuItemStatus(todayStr, productId, nextStatus as any);
    await loadDashboardData();
  };

  const handleSeedFirebase = async () => {
    setSeeding(true);
    setSeedResult(null);
    const result = await seedInitialFirestoreData(adminUid, adminEmail);
    setSeedResult(result.message);
    setSeeding(false);
    await loadDashboardData();
  };

  const availableCount = todayMenu?.items.filter(it => it.status === 'available').length || 0;
  const soldOutCount = todayMenu?.items.filter(it => it.status === 'sold_out').length || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Welcome & Chennai Date Banner */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-brand-sage">
            <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Chennai Bakery Operations</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
            Today's Oven Overview
          </h1>
          <p className="text-xs sm:text-sm text-brand-espresso/75">
            {formattedToday} (Asia/Kolkata)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onSelectTab('daily-menu')}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all"
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-brand-biscuit" />
            <span>Manage Today's Menu</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Card 1: Today's Menu Status */}
        <div className="bg-brand-cream p-6 rounded-3xl border editorial-border shadow-soft-sm space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-brand-sage">
            <span>Today's Status</span>
            <UtensilsCrossed className="w-4 h-4 text-brand-caramel" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-xl sm:text-2xl font-display font-bold ${
                todayMenu?.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                {todayMenu ? (todayMenu.status === 'published' ? 'Published Live' : 'Draft Only') : 'Not Created'}
              </span>
            </div>
            <p className="text-xs text-brand-espresso/70 mt-1">
              {todayMenu?.items.length || 0} desserts selected for today
            </p>
          </div>
        </div>

        {/* Card 2: Availability */}
        <div className="bg-brand-cream p-6 rounded-3xl border editorial-border shadow-soft-sm space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-brand-sage">
            <span>Live Availability</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-display font-bold text-brand-dark">
                {availableCount}
              </span>
              <span className="text-xs text-brand-sage">available</span>
              {soldOutCount > 0 && (
                <span className="text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                  {soldOutCount} Sold Out
                </span>
              )}
            </div>
            <p className="text-xs text-brand-espresso/70 mt-1">
              One-click instant status updates below
            </p>
          </div>
        </div>

        {/* Card 3: Permanent Catalog */}
        <div className="bg-brand-cream p-6 rounded-3xl border editorial-border shadow-soft-sm space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-brand-sage">
            <span>Catalogue</span>
            <Package className="w-4 h-4 text-brand-caramel" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-display font-bold text-brand-dark">
              {productsCount}
            </div>
            <p className="text-xs text-brand-espresso/70 mt-1">
              Permanent reusable recipes saved
            </p>
          </div>
        </div>

      </div>

      {/* Quick Action: Fast Sold Out Toggles for Today's Menu */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b editorial-border">
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark">
              Quick Live Availability Controls
            </h2>
            <p className="text-xs text-brand-espresso/75 mt-0.5">
              Instantly toggle items between Available and Sold Out during the day.
            </p>
          </div>

          <button
            onClick={() => onSelectTab('daily-menu')}
            className="text-xs font-semibold text-brand-espresso hover:text-brand-caramel flex items-center space-x-1"
          >
            <span>Edit Full Menu</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayMenu && todayMenu.items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayMenu.items.map((item) => {
              const isSoldOut = item.status === 'sold_out';
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-brand-ivory border editorial-border flex items-center justify-between gap-3 shadow-soft-sm"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-brand-dark truncate">{item.productName}</p>
                      <p className="text-[11px] text-brand-sage">{item.categoryLabel} • {item.priceInInr ? `₹${item.priceInInr}` : 'Price on request'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleSoldOut(item.productId, item.status)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-colors shrink-0 ${
                      isSoldOut
                        ? 'bg-red-700 text-white hover:bg-red-800'
                        : 'bg-emerald-700 text-white hover:bg-emerald-800'
                    }`}
                  >
                    {isSoldOut ? 'Sold Out' : 'Available'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center bg-brand-ivory rounded-2xl border editorial-border space-y-3">
            <p className="text-xs text-brand-sage">No items added to today's menu yet.</p>
            <button
              onClick={() => onSelectTab('daily-menu')}
              className="inline-flex items-center space-x-1.5 bg-brand-espresso text-brand-cream px-4 py-2 rounded-full text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Today's Menu</span>
            </button>
          </div>
        )}
      </div>

      {/* Upcoming Scheduled Menus Preview & Firebase Setup Box */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Upcoming Menus List */}
        <div className="bg-brand-cream rounded-3xl p-6 border editorial-border shadow-soft-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b editorial-border">
            <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-brand-caramel" />
              <span>Upcoming Scheduled Menus</span>
            </h3>
            <button
              onClick={() => onSelectTab('schedule')}
              className="text-xs font-semibold text-brand-espresso hover:text-brand-caramel flex items-center space-x-1"
            >
              <span>Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingMenus.length > 0 ? (
            <div className="space-y-3">
              {upcomingMenus.slice(0, 4).map((m) => (
                <div key={m.date} className="p-3.5 rounded-2xl bg-brand-ivory border editorial-border flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-brand-dark">{formatKolkataShortDate(m.date)}</p>
                    <p className="text-brand-sage text-[11px]">{m.items.length} items planned</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                    m.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-brand-sage bg-brand-ivory rounded-2xl border editorial-border">
              No upcoming future menus scheduled yet.
            </div>
          )}
        </div>

        {/* Database & Cloud Synchronization Status */}
        <div className="bg-brand-cream rounded-3xl p-6 border editorial-border shadow-soft-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b editorial-border">
            <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
              <Database className="w-4 h-4 text-brand-caramel" />
              <span>Google Firebase Status</span>
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
              isConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {isConfigured ? 'Connected' : 'Setup Mode'}
            </span>
          </div>

          <div className="space-y-3 text-xs text-brand-espresso/80">
            <p>
              {isConfigured ? (
                <span className="text-emerald-800 font-medium">
                  ✓ Connected to Google Cloud Firestore, Firebase Authentication, and Firebase Storage.
                </span>
              ) : (
                <span className="text-amber-800">
                  Running with reactive local storage simulation. To connect to your Google Firebase project, provide your <code>VITE_FIREBASE_*</code> credentials in <code>.env</code>.
                </span>
              )}
            </p>

            {isConfigured && (
              <div className="pt-2">
                <button
                  onClick={handleSeedFirebase}
                  disabled={seeding}
                  className="inline-flex items-center space-x-2 bg-brand-ivory hover:bg-white text-brand-dark px-4 py-2 rounded-xl text-xs font-semibold border editorial-border shadow-soft-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
                  <span>{seeding ? 'Seeding Firestore...' : 'Seed Initial Bakery Data to Firestore'}</span>
                </button>
                {seedResult && (
                  <p className="text-[11px] text-emerald-700 mt-2 font-medium">{seedResult}</p>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
