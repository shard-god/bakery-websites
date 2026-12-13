import React from 'react';
import { orderingSteps } from '../data/bakeryData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { MessageCircle, CheckCircle2, Sparkles, MapPin } from 'lucide-react';

export const HowToOrder: React.FC = () => {
  return (
    <section id="how-to-order" className="py-20 sm:py-28 bg-brand-cream border-y editorial-border relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 bg-brand-ivory border editorial-border px-4 py-1 rounded-full text-xs font-semibold tracking-widest uppercase text-brand-sage">
            <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Simple & Personal</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
            How to Order
          </h2>

          <p className="text-sm sm:text-base text-brand-espresso/80 leading-relaxed font-normal">
            We keep ordering straightforward and conversational. Everything is coordinated directly with the baker via WhatsApp.
          </p>
        </div>

        {/* 3 Step Editorial Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {orderingSteps.map((item, index) => (
            <div
              key={item.step}
              className="relative bg-brand-ivory rounded-3xl p-8 border editorial-border shadow-soft-sm hover:shadow-soft-md transition-all duration-300 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                {/* Large Distinct Step Number */}
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl sm:text-5xl font-bold text-brand-biscuit">
                    {item.step}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-brand-cream border editorial-border flex items-center justify-center text-brand-caramel">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-brand-dark">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>

              {index === 1 && (
                <a
                  href={createWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-xs font-semibold text-brand-espresso hover:text-brand-caramel transition-colors pt-2"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                  <span>Open WhatsApp Chat →</span>
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Clear Fulfilment & Pickup Information */}
        <div className="mt-12 bg-brand-ivory rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm max-w-4xl mx-auto space-y-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-9 h-9 rounded-full bg-brand-biscuit/20 text-brand-espresso flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="w-5 h-5 text-brand-caramel" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h4 className="font-display text-lg font-bold text-brand-dark">
                Customer Pickup Only in Chennai
              </h4>
              <p className="text-xs sm:text-sm text-brand-espresso/80 leading-relaxed">
                All orders are strictly for <strong>customer pickup only</strong> — customers must collect their orders themselves, as delivery, courier, and shipping are not available. The exact pickup location in Chennai will be shared privately through WhatsApp after your order is confirmed and pickup arrangements are made.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-brand-espresso/5 flex flex-wrap items-center justify-between gap-4 text-xs text-brand-sage">
            <span className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Orders subject to bakery confirmation</span>
            </span>
            <span>Self-collection only in Chennai</span>
            <span>No delivery, courier, or shipping</span>
          </div>
        </div>

      </div>
    </section>
  );
};
