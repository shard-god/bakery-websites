import React, { useState } from 'react';
import { AdminProfile } from '../types/bakery';
import { isFirebaseConfigured } from '../firebase/config';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Package,
  CalendarDays,
  PhoneCall,
  FileText,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Tags
} from 'lucide-react';

export type AdminTab = 'dashboard' | 'daily-menu' | 'products' | 'categories' | 'schedule' | 'contact' | 'content';

interface AdminLayoutProps {
  currentProfile: AdminProfile;
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
  onBackToPublicSite: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentProfile,
  currentTab,
  onSelectTab,
  onLogout,
  onBackToPublicSite,
  children,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isConfigured = isFirebaseConfigured();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'daily-menu', label: "Today's Daily Menu", icon: UtensilsCrossed, highlight: true },
    { id: 'products', label: 'Products Catalogue', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'schedule', label: 'Menu Schedule', icon: CalendarDays },
    { id: 'contact', label: 'Contact & Pickup', icon: PhoneCall },
    { id: 'content', label: 'Website Content', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-brand-ivory text-brand-espresso flex flex-col selection:bg-brand-biscuit">
      
      {/* Top Header Bar */}
      <header className="bg-brand-cream border-b editorial-border sticky top-0 z-30 shadow-soft-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Left Brand Identifier */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-brand-biscuit/20 text-brand-dark"
                aria-label="Toggle navigation drawer"
              >
                {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="flex flex-col">
                <span className="font-display text-xl font-bold tracking-widest text-brand-dark">
                  UNUSUAL
                </span>
                <span className="text-[10px] tracking-wider uppercase font-semibold text-brand-sage -mt-1">
                  Private Admin Portal
                </span>
              </div>

              {/* Mode Badge */}
              <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase ${
                isConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isConfigured ? '● Firebase Live' : '● Setup Mode'}
              </span>
            </div>

            {/* Right Profile & Actions */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button
                onClick={onBackToPublicSite}
                className="hidden sm:inline-flex items-center space-x-1.5 text-xs text-brand-espresso/70 hover:text-brand-dark transition-colors px-3 py-1.5 rounded-lg border editorial-border bg-brand-ivory"
              >
                <span>View Public Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-brand-caramel" />
              </button>

              {/* User badge */}
              <div className="flex items-center space-x-2 pl-2 border-l border-brand-espresso/10">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-semibold text-brand-dark leading-none">
                    {currentProfile.displayName || currentProfile.email}
                  </p>
                  <p className="text-[10px] text-brand-sage uppercase tracking-wider mt-0.5">
                    {currentProfile.role === 'owner' ? '👑 Owner' : 'Assistant'}
                  </p>
                </div>

                <button
                  onClick={onLogout}
                  className="p-2 text-brand-espresso/70 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Sign Out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
        </div>
      </header>

      {/* Main Body with Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full flex gap-8">
        
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-6">
          <div className="bg-brand-cream rounded-3xl p-4 border editorial-border shadow-soft-sm space-y-1">
            <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-brand-sage uppercase tracking-wider">
              Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id as AdminTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-medium tracking-wide transition-all ${
                    isActive
                      ? 'bg-brand-espresso text-brand-cream shadow-soft-sm font-semibold'
                      : 'text-brand-espresso/80 hover:bg-brand-biscuit/20 hover:text-brand-dark'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-biscuit' : 'text-brand-caramel'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.highlight && !isActive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Info Box */}
          <div className="p-4 rounded-3xl bg-brand-cream/60 border border-dashed border-brand-biscuit text-xs text-brand-sage space-y-2">
            <div className="flex items-center space-x-1.5 text-brand-espresso font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Role: {currentProfile.role.toUpperCase()}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Chennai Home Bakery • Daily menu changes are published live to the public site without code deployments.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-brand-dark/50 backdrop-blur-sm flex">
            <div className="w-72 bg-brand-cream h-full p-6 shadow-soft-xl flex flex-col justify-between animate-in slide-in-from-left duration-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-4 border-b editorial-border">
                  <span className="font-display text-xl font-bold text-brand-dark">Admin Menu</span>
                  <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-brand-dark">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onSelectTab(item.id as AdminTab);
                          setMobileDrawerOpen(false);
                        }}
                        className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs font-medium ${
                          isActive
                            ? 'bg-brand-espresso text-brand-cream font-semibold'
                            : 'text-brand-espresso/80 hover:bg-brand-biscuit/20'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-brand-caramel" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t editorial-border space-y-2">
                <button
                  onClick={onBackToPublicSite}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-brand-ivory border editorial-border"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>View Public Site</span>
                </button>
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileDrawerOpen(false)} />
          </div>
        )}

        {/* Tab Content Canvas */}
        <main className="flex-1 min-w-0">
          {children}
        </main>

      </div>
    </div>
  );
};
