import React, { useEffect, useState } from 'react';
import { BrandConfig } from '../types/bakery';
import { fetchBrandSettings, saveBrandSettings } from '../firebase/dbService';
import { FileText, Save, CheckCircle2, Cake } from 'lucide-react';

export const ContentManager: React.FC = () => {
  const [settings, setSettings] = useState<BrandConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const s = await fetchBrandSettings();
      setSettings(s);
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await saveBrandSettings(settings);
      setSavedNotice('✓ Website content updated live!');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-xs text-brand-sage">Loading content...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-2">
        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
          <FileText className="w-3.5 h-3.5 text-brand-caramel" />
          <span>Editorial Copy</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
          Website Content Settings
        </h1>
        <p className="text-xs sm:text-sm text-brand-espresso/75">
          Modify hero headlines, top announcement banner, and celebration cake offering visibility.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 rounded-xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6 text-xs">
        
        {/* Hero Section */}
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-brand-dark">
            Hero Section Text
          </h3>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
              Headline
            </label>
            <input
              type="text"
              value={settings.headline}
              onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
              className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark font-display text-base"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
              Supporting Tagline
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
            />
          </div>
        </div>

        {/* Custom Celebration Cakes Feature Toggle */}
        <div className="pt-4 border-t editorial-border space-y-3">
          <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
            <Cake className="w-4 h-4 text-brand-caramel" />
            <span>Custom Celebration Cakes Feature</span>
          </h3>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="custom-cakes-toggle"
              checked={settings.features.customCakesEnabled}
              onChange={(e) => setSettings({
                ...settings,
                features: { ...settings.features, customCakesEnabled: e.target.checked }
              })}
              className="rounded text-brand-espresso"
            />
            <label htmlFor="custom-cakes-toggle" className="font-medium text-brand-dark">
              Enable Custom Celebration Cakes Section on public website
            </label>
          </div>
        </div>

        {/* Announcement Banner */}
        <div className="pt-4 border-t editorial-border space-y-3">
          <h3 className="font-display text-lg font-bold text-brand-dark">
            Top Announcement Banner
          </h3>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="banner-toggle"
              checked={settings.features.announcementBannerEnabled}
              onChange={(e) => setSettings({
                ...settings,
                features: { ...settings.features, announcementBannerEnabled: e.target.checked }
              })}
              className="rounded text-brand-espresso"
            />
            <label htmlFor="banner-toggle" className="font-medium text-brand-dark">
              Show Announcement Banner at the very top of the website
            </label>
          </div>
        </div>

        <div className="pt-4 border-t editorial-border flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-brand-biscuit" />
            <span>{saving ? 'Saving...' : 'Save Content'}</span>
          </button>
        </div>

      </form>

    </div>
  );
};
