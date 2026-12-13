import React, { useEffect, useState } from 'react';
import { DailyMenu, DailyMenuItem, Product } from '../types/bakery';
import { fetchDailyMenuForAdmin, saveDailyMenu, fetchAllProductsForAdmin } from '../firebase/dbService';
import { getKolkataTodayString, getKolkataDateOffset, formatKolkataDisplayDate } from '../utils/dateUtils';
import {
  Calendar,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

export const DailyMenuManager: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(getKolkataTodayString());
  const [menu, setMenu] = useState<DailyMenu | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);

  const todayStr = getKolkataTodayString();
  const tomorrowStr = getKolkataDateOffset(1);

  // Load selected date menu & all products
  const loadData = async (dateStr: string) => {
    try {
      setLoading(true);
      setErrorNotice(null);
      const [existingMenu, prods] = await Promise.all([
        fetchDailyMenuForAdmin(dateStr),
        fetchAllProductsForAdmin()
      ]);

      setAllProducts(prods.filter(p => !p.isArchived));

      if (existingMenu) {
        setMenu(existingMenu);
      } else {
        // Initialize blank menu for selected date
        setMenu({
          id: dateStr,
          date: dateStr,
          status: 'draft',
          notes: 'Handcrafted this morning in Chennai in limited small batches.',
          capacityTargetNote: 'Daily baking capacity: 3–4 signature selections',
          items: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err: any) {
      console.error('Error loading daily menu:', err);
      setErrorNotice(err.message || 'Failed to load daily menu data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(selectedDate);
  }, [selectedDate]);

  // Add item from catalogue to menu
  const handleAddProductToMenu = (product: Product) => {
    if (!menu) return;

    // Check if product already exists in this day's menu
    if (menu.items.some(it => it.productId === product.id)) {
      alert('This product is already added to this day\'s menu.');
      return;
    }

    const newItem: DailyMenuItem = {
      id: `item-${product.id}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel,
      shortDescription: product.shortDescription,
      priceInInr: product.priceInInr,
      variantSize: product.variantSize,
      status: 'available',
      displayOrder: menu.items.length,
      image: product.image,
      imageAlt: product.imageAlt,
    };

    setMenu({
      ...menu,
      items: [...menu.items, newItem]
    });

    setCatalogModalOpen(false);
  };

  // Remove item and re-index displayOrder
  const handleRemoveItem = (index: number) => {
    if (!menu) return;
    const updated = menu.items
      .filter((_, i) => i !== index)
      .map((it, i) => ({ ...it, displayOrder: i }));
    setMenu({ ...menu, items: updated });
  };

  // Move Up / Move Down
  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (!menu) return;
    const newItems = [...menu.items];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    // update displayOrder
    const reindexed = newItems.map((it, i) => ({ ...it, displayOrder: i }));
    setMenu({ ...menu, items: reindexed });
  };

  // Update item field
  const handleItemFieldChange = (index: number, field: keyof DailyMenuItem, value: any) => {
    if (!menu) return;
    const newItems = [...menu.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setMenu({ ...menu, items: newItems });
  };

  // Save / Publish
  const handleSave = async (publish: boolean) => {
    if (!menu || saving) return;
    setSaving(true);
    setSavedNotice(null);
    setErrorNotice(null);

    const menuToSave: DailyMenu = {
      ...menu,
      status: publish ? 'published' : 'draft',
      updatedAt: new Date().toISOString()
    };

    try {
      const saved = await saveDailyMenu(menuToSave);
      setMenu(saved);
      setSavedNotice(publish ? '✓ Menu published live to public website!' : '✓ Menu saved as draft.');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err: any) {
      console.error('Save daily menu failed:', err);
      setErrorNotice(err.message || 'Save failed. Please check your Firebase connection and permissions.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header with Date Picker & Quick Actions */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
              <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Core Operational Feature</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
              Daily Menu Management
            </h1>
            <p className="text-xs sm:text-sm text-brand-espresso/75 mt-0.5">
              Select any number of desserts from your saved catalogue, set prices and live availability.
            </p>
          </div>

          {/* Quick Date Pills */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate(todayStr)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedDate === todayStr ? 'bg-brand-espresso text-brand-cream' : 'bg-brand-ivory text-brand-dark border editorial-border'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate(tomorrowStr)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedDate === tomorrowStr ? 'bg-brand-espresso text-brand-cream' : 'bg-brand-ivory text-brand-dark border editorial-border'
              }`}
            >
              Tomorrow
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-brand-ivory border editorial-border rounded-xl px-3 py-1.5 text-xs text-brand-dark font-medium"
            />
          </div>
        </div>

        {/* Selected Date & Status Display */}
        <div className="p-4 rounded-2xl bg-brand-ivory border editorial-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-brand-cream border editorial-border flex items-center justify-center text-brand-caramel shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <p className="font-display text-base font-bold text-brand-dark">
                {formatKolkataDisplayDate(selectedDate)}
              </p>
              <p className="text-[11px] text-brand-sage">
                Asia/Kolkata (Chennai Local Time) • {menu?.items.length || 0} desserts in this menu
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              menu?.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              ● {menu?.status === 'published' ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>

        {/* Saved feedback toast */}
        {savedNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 rounded-xl flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Error notice */}
        {errorNotice && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-800 rounded-xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorNotice}</span>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-12 text-center space-y-3 bg-brand-cream rounded-3xl border editorial-border">
          <div className="w-7 h-7 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
          <p className="text-xs text-brand-sage uppercase tracking-wider">Loading menu for {formatKolkataDisplayDate(selectedDate)}...</p>
        </div>
      )}

      {/* Menu Items List */}
      {!loading && (
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b editorial-border">
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark">
              Menu Selection ({menu?.items.length || 0} Desserts)
            </h2>
            <p className="text-xs text-brand-sage mt-0.5">
              Supports any number of items (recommended 3–4 items per day for home kitchen).
            </p>
          </div>

          <button
            onClick={() => setCatalogModalOpen(true)}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all shadow-soft-sm"
          >
            <Plus className="w-4 h-4 text-brand-biscuit" />
            <span>Add From Catalogue</span>
          </button>
        </div>

        {/* Items Container */}
        {menu && menu.items.length > 0 ? (
          <div className="space-y-4">
            {menu.items.map((item, index) => (
              <div
                key={item.id}
                className="bg-brand-ivory rounded-2xl p-4 sm:p-5 border editorial-border shadow-soft-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                {/* Image & Basic Details */}
                <div className="flex items-center space-x-4 min-w-0 flex-1">
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-cream text-brand-sage px-2 py-0.5 rounded-md border editorial-border">
                        {item.categoryLabel}
                      </span>
                      <h3 className="font-display text-base font-bold text-brand-dark truncate">
                        {item.productName}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {/* Price INR */}
                      <div className="flex items-center space-x-1 text-xs">
                        <span className="font-medium text-brand-dark">Price (₹):</span>
                        <input
                          type="number"
                          min="0"
                          value={item.priceInInr ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            handleItemFieldChange(index, 'priceInInr', val === '' ? undefined : Number(val));
                          }}
                          placeholder="e.g. 450"
                          className="w-20 bg-brand-cream border editorial-border rounded-lg px-2 py-1 text-xs font-semibold text-brand-caramel"
                        />
                      </div>

                      {/* Optional Quantity Note */}
                      <div className="flex items-center space-x-1 text-xs">
                        <span className="font-medium text-brand-dark">Note:</span>
                        <input
                          type="text"
                          value={item.quantityNote || ''}
                          onChange={(e) => handleItemFieldChange(index, 'quantityNote', e.target.value)}
                          placeholder="e.g. Batch of 8"
                          className="w-32 bg-brand-cream border editorial-border rounded-lg px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Toggle & Controls */}
                <div className="flex items-center justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-brand-espresso/5">
                  {/* Status Dropdown */}
                  <select
                    value={item.status}
                    onChange={(e) => handleItemFieldChange(index, 'status', e.target.value)}
                    className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl border ${
                      item.status === 'sold_out'
                        ? 'bg-red-50 text-red-800 border-red-300'
                        : item.status === 'hidden'
                        ? 'bg-gray-100 text-gray-700 border-gray-300'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    }`}
                  >
                    <option value="available">Available</option>
                    <option value="sold_out">Sold Out</option>
                    <option value="hidden">Hidden</option>
                  </select>

                  {/* Move Up/Down */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleMove(index, 'up')}
                      disabled={index === 0}
                      className="p-1.5 rounded-lg bg-brand-cream border editorial-border disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMove(index, 'down')}
                      disabled={index === menu.items.length - 1}
                      className="p-1.5 rounded-lg bg-brand-cream border editorial-border disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveItem(index)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove from menu"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center bg-brand-ivory rounded-2xl border editorial-border space-y-3">
            <p className="text-xs text-brand-sage">
              No desserts selected for this date yet.
            </p>
            <button
              onClick={() => setCatalogModalOpen(true)}
              className="inline-flex items-center space-x-1.5 bg-brand-espresso text-brand-cream px-4 py-2 rounded-full text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Select Desserts from Catalogue</span>
            </button>
          </div>
        )}

        {/* Daily Baker Note */}
        <div className="pt-4 border-t editorial-border space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-brand-dark">
            Daily Baker Note / Theme:
          </label>
          <input
            type="text"
            value={menu?.notes || ''}
            onChange={(e) => setMenu(menu ? { ...menu, notes: e.target.value } : null)}
            placeholder="e.g. Weekend Specials: Browned butter and espresso bakes freshly made for pickup in Chennai."
            className="w-full bg-brand-ivory border editorial-border rounded-xl px-4 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel"
          />
        </div>

        {/* Action Buttons: Save Draft vs Publish */}
        <div className="pt-4 border-t editorial-border flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand-ivory hover:bg-white text-brand-dark border editorial-border transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>

          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-emerald-700 hover:bg-emerald-800 text-white px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing...' : 'Publish Live to Website'}</span>
          </button>
        </div>

      </div>
      )}

      {/* Catalogue Selection Modal */}
      {catalogModalOpen && (
        <div className="fixed inset-0 z-50 bg-brand-dark/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-cream rounded-3xl max-w-3xl w-full p-6 sm:p-8 border editorial-border shadow-soft-xl max-h-[85vh] flex flex-col space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b editorial-border">
              <div>
                <h3 className="font-display text-xl font-bold text-brand-dark">
                  Select from Permanent Catalogue
                </h3>
                <p className="text-xs text-brand-sage">
                  Tap any product to add it to {formatKolkataDisplayDate(selectedDate)}'s menu.
                </p>
              </div>
              <button
                onClick={() => setCatalogModalOpen(false)}
                className="p-1 rounded-lg text-brand-dark hover:bg-brand-biscuit/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 space-y-3 pr-1">
              {allProducts.map((p) => {
                const isAlreadyAdded = menu?.items.some(it => it.productId === p.id);
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-brand-ivory border editorial-border flex items-center justify-between gap-3 hover:bg-brand-cream transition-colors"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-brand-dark truncate">{p.name}</p>
                        <p className="text-[11px] text-brand-sage">{p.categoryLabel} • {p.priceInInr ? `₹${p.priceInInr}` : 'Price on request'}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddProductToMenu(p)}
                      disabled={isAlreadyAdded}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 ${
                        isAlreadyAdded
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-brand-espresso text-brand-cream hover:bg-brand-dark'
                      }`}
                    >
                      {isAlreadyAdded ? 'Added' : 'Add to Menu'}
                    </button>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
