import React, { useState } from 'react';
import { brandConfig } from '../data/bakeryData';
import { getCustomCakeEnquiryUrl } from '../utils/whatsapp';
import { getMinCustomCakePickupDate, formatKolkataDisplayDate } from '../utils/dateUtils';
import { MessageCircle, Calendar, Users, Sparkles, AlertCircle, Check } from 'lucide-react';

const OCCASION_OPTIONS = [
  'Birthday',
  'Wedding',
  'Anniversary',
  'Engagement',
  'Baby Shower',
  'Bridal Shower',
  'Graduation',
  'Housewarming',
  'Corporate Event',
  'Festival',
  'Surprise Celebration',
  'Other',
] as const;

const SERVING_OPTIONS = [
  '2–5',
  '6–10',
  '11–20',
  '21–30',
  '31–50',
  '51–100',
  'Other',
] as const;

export const CustomCakes: React.FC = () => {
  // If disabled in config, don't render
  if (!brandConfig.features.customCakesEnabled) {
    return null;
  }

  const minPickupDate = getMinCustomCakePickupDate();

  // Interactive WhatsApp consultation form state
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(['Birthday']);
  const [customOccasion, setCustomOccasion] = useState('');
  const [servingOption, setServingOption] = useState<string>('6–10');
  const [customServings, setCustomServings] = useState('');
  const [preferredPickupDate, setPreferredPickupDate] = useState('');
  const [flavorPreference, setFlavorPreference] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [formErrors, setFormErrors] = useState<{
    occasion?: string;
    customOccasion?: string;
    customServings?: string;
    preferredPickupDate?: string;
  }>({});

  const isOtherOccasionSelected = selectedOccasions.includes('Other');
  const isOtherServingsSelected = servingOption === 'Other';

  const toggleOccasion = (occ: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((item) => item !== occ) : [...prev, occ]
    );
    setFormErrors((prev) => ({ ...prev, occasion: undefined, customOccasion: undefined }));
  };

  const validateForm = (): boolean => {
    const errors: typeof formErrors = {};

    if (selectedOccasions.length === 0) {
      errors.occasion = 'Please select at least one occasion.';
    }

    if (isOtherOccasionSelected && !customOccasion.trim()) {
      errors.customOccasion = 'Please specify your occasion.';
    }

    if (isOtherServingsSelected) {
      const trimmedServings = customServings.trim();
      if (!/^[1-9]\d*$/.test(trimmedServings)) {
        errors.customServings = 'Please enter a positive whole number of servings (e.g., 15).';
      }
    }

    if (!preferredPickupDate) {
      errors.preferredPickupDate = 'Please select a preferred pickup date.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredPickupDate) || preferredPickupDate < minPickupDate) {
      errors.preferredPickupDate = `Please select a pickup date on or after ${formatKolkataDisplayDate(minPickupDate)} (at least 4 days in advance).`;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const formattedPickupDate = `${formatKolkataDisplayDate(preferredPickupDate)} (${preferredPickupDate})`;

    const enquiryUrl = getCustomCakeEnquiryUrl({
      occasions: selectedOccasions,
      customOccasion: isOtherOccasionSelected ? customOccasion.trim() : undefined,
      servingSize: isOtherServingsSelected ? undefined : `${servingOption} people`,
      customServings: isOtherServingsSelected ? customServings.trim() : undefined,
      preferredPickupDate: formattedPickupDate,
      flavorPreference: flavorPreference.trim() || 'Open to Baker Suggestions',
      specialRequests: specialRequests.trim() || 'Please share your available design styles',
    });

    window.open(enquiryUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="custom-cakes" className="py-20 sm:py-28 bg-brand-ivory relative overflow-hidden">
      
      {/* Background soft ambient accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-biscuit/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-sage/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Special Offering Banner Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 bg-brand-cream border editorial-border px-4 py-1 rounded-full text-xs font-semibold tracking-widest uppercase text-brand-caramel shadow-soft-sm">
            <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Special Offering • Made to Order</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
            Made for Your Special Moments.
          </h2>

          <p className="text-sm sm:text-base text-brand-espresso/80 leading-relaxed font-normal">
            Whether it is an intimate birthday, anniversary, or a quiet milestone, we craft bespoke celebration cakes tailored to your palate and aesthetic vision.
          </p>
        </div>

        {/* Editorial Split Layout: Image & Interactive WhatsApp Consultation Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative rounded-3xl overflow-hidden bg-brand-cream p-3 sm:p-4 border editorial-border shadow-soft-lg">
              <div className="aspect-[4/4] rounded-2xl overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1535141192574-5d4897c13136?q=80&w=900&auto=format&fit=crop"
                  alt="Custom celebration cake crafted for special occasions"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/50 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Floating Quote Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-brand-cream/95 backdrop-blur-md border editorial-border shadow-soft-md">
                <p className="font-display text-sm font-semibold text-brand-dark italic">
                  "Every celebration cake is a collaborative canvas between your milestone and our artisanal baking."
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-brand-sage">
                  <span>Custom sizes tailored to your gathering</span>
                  <span>Chennai pickup</span>
                </div>
              </div>
            </div>

            {/* Cake Consultation Features */}
            <div className="grid grid-cols-2 gap-4 text-xs text-brand-espresso/80">
              <div className="p-3.5 rounded-xl bg-brand-cream border editorial-border">
                <p className="font-semibold text-brand-dark mb-1">🌿 Thoughtful Aesthetics</p>
                <p className="text-brand-espresso/70">Minimalist botanicals, textured buttercream, or clean modern palettes.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-brand-cream border editorial-border">
                <p className="font-semibold text-brand-dark mb-1">✨ Balanced Flavors</p>
                <p className="text-brand-espresso/70">Carefully calibrated sweetness with rich cocoa, vanilla bean, or citrus.</p>
              </div>
            </div>
          </div>

          {/* Right Column: WhatsApp Enquiry Consultation Builder */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-md space-y-6"
          >
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-bold text-brand-dark">
                Plan Your Cake with the Baker
              </h3>
              <p className="text-xs sm:text-sm text-brand-espresso/75">
                Fill in your initial ideas below, and click to open a neatly pre-filled WhatsApp message directly to our home bakery.
              </p>
            </div>

            {/* Interactive Inputs */}
            <div className="space-y-5 text-xs sm:text-sm">
              
              {/* 1. Occasion (Multi-select) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block font-medium text-brand-dark">
                    What is the occasion? *
                  </label>
                  <span className="text-[11px] text-brand-sage">Select one or more</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OCCASION_OPTIONS.map((occ) => {
                    const isSelected = selectedOccasions.includes(occ);
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => toggleOccasion(occ)}
                        aria-pressed={isSelected}
                        className={`py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center space-x-1.5 ${
                          isSelected
                            ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                            : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-brand-biscuit shrink-0" />}
                        <span>{occ}</span>
                      </button>
                    );
                  })}
                </div>
                {formErrors.occasion && (
                  <p className="mt-1.5 text-xs text-red-700 flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.occasion}</span>
                  </p>
                )}

                {/* Custom Occasion input when Other is selected */}
                {isOtherOccasionSelected && (
                  <div className="mt-3">
                    <label htmlFor="custom-occasion-input" className="block text-xs font-medium text-brand-dark mb-1">
                      Please specify your occasion *
                    </label>
                    <input
                      id="custom-occasion-input"
                      type="text"
                      required
                      value={customOccasion}
                      onChange={(e) => {
                        setCustomOccasion(e.target.value);
                        setFormErrors((prev) => ({ ...prev, customOccasion: undefined }));
                      }}
                      placeholder="Please specify your occasion"
                      className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel placeholder:text-brand-espresso/40"
                    />
                    {formErrors.customOccasion && (
                      <p className="mt-1 text-xs text-red-700 flex items-center space-x-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{formErrors.customOccasion}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Estimated Servings */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Estimated Servings:</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {SERVING_OPTIONS.map((serv) => {
                    const isSelected = servingOption === serv;
                    return (
                      <button
                        key={serv}
                        type="button"
                        onClick={() => {
                          setServingOption(serv);
                          setFormErrors((prev) => ({ ...prev, customServings: undefined }));
                        }}
                        aria-pressed={isSelected}
                        className={`py-2 px-2 text-center rounded-xl text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                            : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
                        }`}
                      >
                        {serv}
                      </button>
                    );
                  })}
                </div>

                {isOtherServingsSelected && (
                  <div className="mt-3">
                    <label htmlFor="custom-servings-input" className="block text-xs font-medium text-brand-dark mb-1">
                      Enter estimated number of servings *
                    </label>
                    <input
                      id="custom-servings-input"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      required
                      value={customServings}
                      onChange={(e) => {
                        setCustomServings(e.target.value);
                        setFormErrors((prev) => ({ ...prev, customServings: undefined }));
                      }}
                      placeholder="e.g., 15"
                      className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel placeholder:text-brand-espresso/40"
                    />
                    {formErrors.customServings && (
                      <p className="mt-1 text-xs text-red-700 flex items-center space-x-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{formErrors.customServings}</span>
                      </p>
                    )}
                  </div>
                )}

                <span className="text-[11px] text-brand-sage block mt-1.5">
                  Serving estimates are approximate and do not guarantee an exact cake size.
                </span>
              </div>

              {/* 3. Preferred Pickup Date */}
              <div>
                <label htmlFor="preferred-pickup-date" className="block font-medium text-brand-dark mb-1.5 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Preferred Pickup Date *</span>
                </label>
                <input
                  id="preferred-pickup-date"
                  type="date"
                  required
                  min={minPickupDate}
                  value={preferredPickupDate}
                  onChange={(e) => {
                    setPreferredPickupDate(e.target.value);
                    setFormErrors((prev) => ({ ...prev, preferredPickupDate: undefined }));
                  }}
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
                {formErrors.preferredPickupDate && (
                  <p className="mt-1 text-xs text-red-700 flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.preferredPickupDate}</span>
                  </p>
                )}
                <span className="text-[11px] text-brand-sage block mt-1">
                  Please place custom orders at least 4 days in advance.
                </span>
              </div>

              {/* Flavor / Design preference */}
              <div>
                <label htmlFor="flavor-preference-input" className="block font-medium text-brand-dark mb-1.5">
                  Flavor preference or design vision (optional):
                </label>
                <input
                  id="flavor-preference-input"
                  type="text"
                  placeholder="e.g., Dark chocolate raspberry, minimalist floral"
                  value={flavorPreference}
                  onChange={(e) => setFlavorPreference(e.target.value)}
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel placeholder:text-brand-espresso/40"
                />
              </div>

              {/* Special Requests */}
              <div>
                <label htmlFor="special-requests-input" className="block font-medium text-brand-dark mb-1.5">
                  Special requests or notes (optional):
                </label>
                <input
                  id="special-requests-input"
                  type="text"
                  placeholder="e.g., Inscription on cake, egg preference, etc."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel placeholder:text-brand-espresso/40"
                />
              </div>

            </div>

            {/* Direct WhatsApp CTA Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center space-x-2.5 bg-brand-espresso text-brand-cream hover:bg-brand-dark py-3.5 px-6 rounded-full text-xs sm:text-sm font-medium tracking-wider shadow-soft-md hover:shadow-soft-lg transition-all duration-300"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Send Custom Cake Enquiry on WhatsApp</span>
              </button>
            </div>

            <p className="text-[11px] text-center text-brand-espresso/60">
              * This is an enquiry only — all dates and designs are subject to bakery confirmation on WhatsApp.
            </p>

          </form>

        </div>

      </div>
    </section>
  );
};
