import React, { useEffect, useState } from 'react';
import { BrandConfig } from '../types/bakery';
import { fetchBrandSettings, saveBrandSettings } from '../firebase/dbService';
import { PhoneCall, MapPin, Instagram, MessageCircle, Save, CheckCircle2 } from 'lucide-react';

export const ContactSettingsManager: React.FC = () => {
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
      setSavedNotice('✓ Contact settings updated live on the public website!');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-xs text-brand-sage">Loading settings...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-2">
        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
          <PhoneCall className="w-3.5 h-3.5 text-brand-caramel" />
          <span>Live Settings</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
          Contact & Pickup Settings
        </h1>
        <p className="text-xs sm:text-sm text-brand-espresso/75">
          Changes here update the public WhatsApp ordering links, phone numbers, and pickup guidance instantly.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 rounded-xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6 text-xs">
        
        {/* WhatsApp settings */}
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>WhatsApp Numbers</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                WhatsApp Number (Digits only, starting with 91, no + sign)
              </label>
              <input
                type="text"
                required
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value.replace(/[^\d]/g, '') })}
                className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark font-mono"
              />
              <span className="text-[11px] text-brand-sage block mt-1">Used to generate wa.me ordering links.</span>
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                Display Phone (Formatted for customers to read)
              </label>
              <input
                type="text"
                required
                value={settings.displayPhone}
                onChange={(e) => setSettings({ ...settings, displayPhone: e.target.value })}
                className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
              />
            </div>
          </div>
        </div>

        {/* Location & Pickup */}
        <div className="pt-4 border-t editorial-border space-y-4">
          <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-brand-caramel" />
            <span>Chennai Pickup Information</span>
          </h3>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
              Public Pickup Note (Do not publish private home address)
            </label>
            <textarea
              rows={2}
              value={settings.locationPickupNote}
              onChange={(e) => setSettings({ ...settings, locationPickupNote: e.target.value })}
              className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
            />
          </div>
        </div>

        {/* Social */}
        <div className="pt-4 border-t editorial-border space-y-4">
          <h3 className="font-display text-lg font-bold text-brand-dark flex items-center space-x-2">
            <Instagram className="w-4 h-4 text-brand-biscuit" />
            <span>Social Profile</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                Instagram Handle
              </label>
              <input
                type="text"
                value={settings.instagramHandle}
                onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
                className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={settings.instagramUrl}
                onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t editorial-border flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-brand-biscuit" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>

      </form>

    </div>
  );
};
