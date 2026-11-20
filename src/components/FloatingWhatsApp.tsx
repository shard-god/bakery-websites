import React from 'react';
import { createWhatsAppLink } from '../utils/whatsapp';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsApp: React.FC = () => {
  return (
    <aside aria-label="WhatsApp quick chat" className="fixed bottom-6 right-6 z-40">
      <a
        href={createWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center space-x-2.5 bg-brand-espresso hover:bg-brand-dark text-brand-cream px-4 py-3 sm:px-5 sm:py-3.5 rounded-full shadow-soft-lg hover:shadow-soft-xl border border-brand-biscuit/30 transition-all duration-300 hover:-translate-y-1"
        aria-label="Order or enquire on WhatsApp"
      >
        {/* Online Green Pulsing Indicator */}
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
        </span>

        {/* WhatsApp Icon */}
        <MessageCircle className="w-5 h-5 text-emerald-400 fill-emerald-400" />

        {/* Label */}
        <span className="text-xs sm:text-sm font-medium tracking-wide">
          Order on WhatsApp
        </span>
      </a>
    </aside>
  );
};
