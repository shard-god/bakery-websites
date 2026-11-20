import React, { useState } from 'react';
import { brandConfig } from '../data/bakeryData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { Menu, X, MessageCircle, Sparkles, Lock } from 'lucide-react';

interface NavbarProps {
  onNavigateToAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigateToAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: "Today's Menu", href: '#todays-menu', highlight: true },
    { label: 'Our Desserts', href: '#desserts' },
    ...(brandConfig.features.customCakesEnabled ? [{ label: 'Custom Cakes', href: '#custom-cakes' }] : []),
    { label: 'Our Story', href: '#story' },
    { label: 'How to Order', href: '#how-to-order' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full transition-all">
      {/* Top Announcement Banner */}
      {brandConfig.features.announcementBannerEnabled && bannerVisible && (
        <div className="bg-brand-espresso text-brand-ivory text-xs sm:text-sm py-2 px-4 transition-all">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2 mx-auto text-center font-normal tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-brand-biscuit shrink-0 hidden sm:inline" />
              <span>
                Small-batch home bakery in <strong>Chennai</strong> • Baked strictly to order • <strong>Customer Pickup Only</strong>
              </span>
            </div>
            <button
              onClick={() => setBannerVisible(false)}
              className="text-brand-biscuit hover:text-white transition-colors ml-2 shrink-0 p-0.5"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Glass Navigation Bar */}
      <nav className="glass-header editorial-border border-b shadow-soft-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Brand Logo & Descriptor */}
            <a href="#home" className="group flex flex-col items-start transition-opacity hover:opacity-90">
              <span className="font-display text-2xl sm:text-3xl font-bold tracking-[0.2em] text-brand-dark group-hover:text-brand-caramel transition-colors">
                {brandConfig.name}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.25em] uppercase text-brand-sage -mt-0.5">
                {brandConfig.descriptor} • {brandConfig.locationCity}
              </span>
            </a>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-7">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={`text-sm font-medium tracking-wider transition-colors relative py-1 ${
                    link.highlight
                      ? 'text-brand-caramel font-semibold'
                      : 'text-brand-espresso/80 hover:text-brand-caramel'
                  } after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-caramel hover:after:w-full after:transition-all after:duration-300`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Right Action: WhatsApp CTA & Admin Link */}
            <div className="hidden sm:flex items-center space-x-3">
              <a
                href={createWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wider transition-all duration-300 shadow-soft-sm hover:shadow-soft-md hover:-translate-y-0.5"
                title="Enquire on WhatsApp"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Order on WhatsApp</span>
              </a>

              {onNavigateToAdmin && (
                <button
                  onClick={onNavigateToAdmin}
                  className="p-2.5 rounded-full text-brand-espresso/60 hover:text-brand-dark hover:bg-brand-biscuit/20 transition-colors"
                  title="Private Bakery Admin Portal"
                  aria-label="Admin portal"
                >
                  <Lock className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <div className="flex items-center space-x-2 sm:hidden">
              {onNavigateToAdmin && (
                <button
                  onClick={onNavigateToAdmin}
                  className="p-2 text-brand-espresso/60 hover:text-brand-dark"
                  aria-label="Admin portal"
                >
                  <Lock className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-brand-espresso p-2 rounded-lg hover:bg-brand-biscuit/20 transition-colors"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-brand-cream border-b editorial-border px-6 pt-4 pb-6 shadow-soft-lg animate-in slide-in-from-top duration-300">
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-medium transition-colors py-1 border-b border-brand-espresso/5 ${
                    link.highlight ? 'text-brand-caramel font-semibold' : 'text-brand-espresso hover:text-brand-caramel'
                  }`}
                >
                  {link.label}
                </a>
              ))}
              
              <div className="pt-2">
                <a
                  href={createWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream py-3 rounded-full text-sm font-medium shadow-soft-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              {onNavigateToAdmin && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToAdmin();
                  }}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border editorial-border text-xs font-semibold text-brand-dark bg-brand-ivory"
                >
                  <Lock className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Open Bakery Admin Portal</span>
                </button>
              )}

              <div className="text-center text-xs text-brand-sage pt-1">
                📍 Chennai, Tamil Nadu • Customer Pickup Only
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
