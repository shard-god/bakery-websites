import React, { useEffect, useState } from 'react';
import { DailyMenu } from '../types/bakery';
import { fetchAllMenusForAdmin } from '../firebase/dbService';
import { getKolkataTodayString, formatKolkataDisplayDate } from '../utils/dateUtils';
import { AdminTab } from './AdminLayout';
import { Calendar, Plus, Edit } from 'lucide-react';

interface MenuSchedulerProps {
  onSelectTab: (tab: AdminTab) => void;
}

export const MenuScheduler: React.FC<MenuSchedulerProps> = ({ onSelectTab }) => {
  const [menus, setMenus] = useState<DailyMenu[]>([]);
  const [, setLoading] = useState(true);

  const todayStr = getKolkataTodayString();

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await fetchAllMenusForAdmin();
        setMenus(data);
      } catch (err) {
        console.error('Failed to load scheduled menus:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Header */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
            <Calendar className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Forward Planning</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
            Menu Schedule
          </h1>
          <p className="text-xs sm:text-sm text-brand-espresso/75 mt-0.5">
            Plan and draft menus for upcoming days in Chennai (Asia/Kolkata timezone).
          </p>
        </div>

        <button
          onClick={() => onSelectTab('daily-menu')}
          className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all"
        >
          <Plus className="w-4 h-4 text-brand-biscuit" />
          <span>Plan a Menu Date</span>
        </button>
      </div>

      {/* Menus List */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6">
        <h2 className="font-display text-xl font-bold text-brand-dark pb-3 border-b editorial-border">
          All Menus ({menus.length})
        </h2>

        {menus.length > 0 ? (
          <div className="space-y-4">
            {menus.map((m) => {
              const isToday = m.date === todayStr;
              const isFuture = m.date > todayStr;

              return (
                <div
                  key={m.date}
                  className={`p-5 rounded-2xl border editorial-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                    isToday ? 'bg-brand-ivory ring-2 ring-brand-caramel/40' : 'bg-brand-cream/80'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-display text-lg font-bold text-brand-dark">
                        {formatKolkataDisplayDate(m.date)}
                      </span>
                      {isToday && (
                        <span className="bg-brand-espresso text-brand-cream text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                          Today
                        </span>
                      )}
                      {isFuture && (
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase">
                          Upcoming
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-brand-espresso/70">
                      {m.items.length} desserts • {m.notes || 'No custom note entered'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      m.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {m.status}
                    </span>

                    <button
                      onClick={() => onSelectTab('daily-menu')}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-ivory hover:bg-white text-brand-dark border editorial-border"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-10 text-center text-xs text-brand-sage bg-brand-ivory rounded-2xl border editorial-border">
            No menus recorded yet. Use the Daily Menu tab to start.
          </div>
        )}
      </div>

    </div>
  );
};
