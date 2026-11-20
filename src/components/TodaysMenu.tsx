import React, { useEffect, useState } from 'react';
import { DailyMenu, DailyMenuItem } from '../types/bakery';
import { fetchPublishedDailyMenu } from '../firebase/dbService';
import { getKolkataTodayString, formatKolkataDisplayDate } from '../utils/dateUtils';
import { createWhatsAppLink } from '../utils/whatsapp';
import { Calendar, Clock, MessageCircle, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

export const TodaysMenu: React.FC = () => {
  const [dailyMenu, setDailyMenu] = useState<DailyMenu | null>(null);
  const [loading, setLoading] = useState(true);

  const todayStr = getKolkataTodayString();
  const formattedToday = formatKolkataDisplayDate(todayStr);

  useEffect(() => {
    let isMounted = true;
    async function loadMenu() {
      try {
        setLoading(true);
        const menu = await fetchPublishedDailyMenu(todayStr);
        if (isMounted) {
          setDailyMenu(menu);
        }
      } catch (err) {
        console.error('Failed to load today\'s menu:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadMenu();
    return () => { isMounted = false; };
  }, [todayStr]);

  const getMenuItemOrderLink = (item: DailyMenuItem) => {
    const text = `Hi UNUSUAL! I would like to order today's (${formattedToday}) *${item.productName}* (${item.priceInInr ? `₹${item.priceInInr}` : ''}) for customer pickup in Chennai. Is this still available?`;
    return createWhatsAppLink(text);
  };

  const getGeneralTodayOrderLink = () => {
    const text = `Hi UNUSUAL! I saw today's menu for ${formattedToday} and would like to check availability and pickup slots.`;
    return createWhatsAppLink(text);
  };

  return (
    <section id="todays-menu" className="py-16 sm:py-24 bg-brand-cream border-b editorial-border relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Date in Chennai Time */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-brand-ivory border editorial-border px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-brand-sage shadow-soft-sm">
              <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Baked Today in Chennai</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
              Today's Daily Menu
            </h2>

            <div className="flex items-center space-x-2 text-sm sm:text-base font-medium text-brand-caramel">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>{formattedToday}</span>
            </div>

            <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed font-normal">
              {dailyMenu?.notes || 'Each morning we prepare an intimate daily selection in limited small batches. Available strictly for customer pickup in Chennai until sold out.'}
            </p>
          </div>

          {dailyMenu && dailyMenu.items.length > 0 && (
            <div className="shrink-0">
              <a
                href={getGeneralTodayOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-6 py-3 rounded-full text-xs sm:text-sm font-medium tracking-wider shadow-soft-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Enquire Today's Selection</span>
              </a>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
            <p className="text-xs text-brand-sage uppercase tracking-wider">Checking today's fresh oven schedule...</p>
          </div>
        )}

        {/* Empty State: If Today's Menu is not yet published */}
        {!loading && (!dailyMenu || dailyMenu.items.length === 0) && (
          <div className="p-10 sm:p-14 rounded-3xl bg-brand-ivory border editorial-border text-center max-w-2xl mx-auto space-y-5 shadow-soft-sm">
            <div className="w-12 h-12 rounded-full bg-brand-cream border editorial-border mx-auto flex items-center justify-center text-brand-caramel">
              <Clock className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-2xl font-bold text-brand-dark">
                Today's Menu is Being Prepared
              </h3>
              <p className="text-xs sm:text-sm text-brand-espresso/75 max-w-md mx-auto leading-relaxed">
                The baker is finalizing today's small-batch selection in Chennai. Please check back shortly, or reach out on WhatsApp to enquire about today's offerings and advance slots!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={getGeneralTodayOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream px-6 py-3 rounded-full text-xs font-medium tracking-wider shadow-soft-sm hover:bg-brand-dark transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Message Baker on WhatsApp</span>
              </a>

              <a
                href="#desserts"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-brand-cream text-brand-dark px-6 py-3 rounded-full text-xs font-medium tracking-wider border editorial-border hover:bg-white transition-all"
              >
                <span>Browse Full Catalogue</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-sage" />
              </a>
            </div>
          </div>
        )}

        {/* Display Today's Menu Items */}
        {!loading && dailyMenu && dailyMenu.items.length > 0 && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {dailyMenu.items.map((item) => {
                const isSoldOut = item.status === 'sold_out';
                const orderLink = getMenuItemOrderLink(item);

                return (
                  <div
                    key={item.id}
                    className={`bg-brand-ivory rounded-3xl overflow-hidden border editorial-border shadow-soft-sm flex flex-col justify-between transition-all duration-300 ${
                      isSoldOut ? 'opacity-75 grayscale-[0.35]' : 'hover:shadow-soft-lg hover:-translate-y-1'
                    }`}
                  >
                    {/* Item Image with Sold Out Badge */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-brand-biscuit/20">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.productName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 via-transparent to-transparent opacity-30" />

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-cream/90 backdrop-blur-sm text-brand-dark px-3 py-1 rounded-full shadow-soft-sm">
                          {item.categoryLabel}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        {isSoldOut ? (
                          <span className="text-[11px] font-bold uppercase tracking-wider bg-red-800 text-white px-3 py-1 rounded-full shadow-soft-md">
                            SOLD OUT
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium uppercase tracking-wider bg-emerald-700 text-white px-2.5 py-1 rounded-full shadow-soft-sm flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            <span>Fresh Today</span>
                          </span>
                        )}
                      </div>

                      {/* Optional Quantity Note */}
                      {item.quantityNote && (
                        <div className="absolute bottom-3 left-3 right-3 bg-brand-dark/80 backdrop-blur-sm text-brand-cream text-[11px] px-3 py-1 rounded-lg">
                          {item.quantityNote}
                        </div>
                      )}
                    </div>

                    {/* Content Box */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-xl font-bold text-brand-dark">
                            {item.productName}
                          </h3>
                          {item.priceInInr && (
                            <span className="font-sans font-bold text-base text-brand-caramel shrink-0">
                              ₹{item.priceInInr}
                            </span>
                          )}
                        </div>

                        {item.variantSize && (
                          <span className="inline-block text-[11px] font-medium text-brand-sage bg-brand-cream px-2 py-0.5 rounded-md border editorial-border">
                            {item.variantSize}
                          </span>
                        )}

                        <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed font-normal">
                          {item.shortDescription}
                        </p>
                      </div>

                      {/* Action */}
                      <div className="pt-3 border-t border-brand-espresso/5">
                        {isSoldOut ? (
                          <div className="text-center py-2 text-xs font-semibold text-red-800 bg-red-50 rounded-full border border-red-200">
                            Sold Out for Today
                          </div>
                        ) : (
                          <a
                            href={orderLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark py-3 px-4 rounded-full text-xs font-semibold tracking-wider transition-all shadow-soft-sm hover:shadow-soft-md"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                            <span>Order on WhatsApp</span>
                          </a>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Daily Reassurance Banner */}
            <div className="p-4 rounded-2xl bg-brand-cream border editorial-border flex flex-col sm:flex-row items-center justify-between text-xs text-brand-sage gap-2 text-center sm:text-left">
              <span className="flex items-center space-x-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
                <span>Orders confirmed directly over WhatsApp • Customer pickup only in Chennai</span>
              </span>
              <span className="text-[11px] text-brand-espresso/60">
                Daily capacity: 3–4 signature selections baked fresh
              </span>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
