import React from 'react';
import { brandConfig } from '../data/bakeryData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { MessageCircle, Instagram, MapPin, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-brand-dark text-brand-ivory border-t border-brand-biscuit/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-col items-start">
              <span className="font-display text-3xl font-bold tracking-[0.2em] text-brand-cream">
                {brandConfig.name}
              </span>
              <span className="text-xs font-medium tracking-[0.25em] uppercase text-brand-biscuit mt-0.5">
                {brandConfig.descriptor}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-brand-ivory/70 max-w-sm leading-relaxed">
              A boutique small home bakery in Chennai, Tamil Nadu. Thoughtfully made handcrafted cakes, cookies, brownies, cupcakes, and breads. Strictly baked to order.
            </p>

            <div className="flex items-center space-x-2 text-xs text-brand-biscuit">
              <MapPin className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Customer Pickup Only • {brandConfig.locationCity}, Tamil Nadu</span>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-biscuit">
              Explore
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-brand-ivory/70">
              <li>
                <a href="#home" className="hover:text-brand-cream transition-colors">Home</a>
              </li>
              <li>
                <a href="#desserts" className="hover:text-brand-cream transition-colors">Our Desserts</a>
              </li>
              {brandConfig.features.customCakesEnabled && (
                <li>
                  <a href="#custom-cakes" className="hover:text-brand-cream transition-colors">Custom Celebration Cakes</a>
                </li>
              )}
              <li>
                <a href="#story" className="hover:text-brand-cream transition-colors">Our Story</a>
              </li>
              <li>
                <a href="#how-to-order" className="hover:text-brand-cream transition-colors">How to Order</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-brand-cream transition-colors">Contact & Pickup</a>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-biscuit">
              Connect With Us
            </p>
            <p className="text-xs sm:text-sm text-brand-ivory/70 leading-relaxed">
              Order queries and custom consultation slots are confirmed through WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={createWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2 bg-brand-cream text-brand-dark hover:bg-white px-4 py-2.5 rounded-full text-xs font-semibold tracking-wider transition-all shadow-soft-sm"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                <span>WhatsApp Enquiry</span>
              </a>

              <a
                href={brandConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-brand-cream px-4 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all"
              >
                <Instagram className="w-4 h-4 text-brand-biscuit" />
                <span>{brandConfig.instagramHandle}</span>
              </a>
            </div>

            <div className="text-[11px] text-brand-ivory/50 pt-1">
              Phone: {brandConfig.displayPhone} (Placeholder)
            </div>
          </div>

        </div>

        {/* Bottom Bar: Honest Disclaimers & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-brand-ivory/60">
          <div className="space-y-1 text-center md:text-left">
            <p>© {new Date().getFullYear()} {brandConfig.name} — {brandConfig.descriptor}. All rights reserved.</p>
            <p className="text-brand-ivory/40">
              {brandConfig.disclaimerNotice}
            </p>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center space-x-1.5 hover:text-brand-cream transition-colors p-2 rounded-lg bg-white/5 hover:bg-white/10"
            aria-label="Scroll to top"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-brand-biscuit" />
          </button>
        </div>

      </div>
    </footer>
  );
};
