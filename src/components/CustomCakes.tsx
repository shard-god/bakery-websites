import React, { useState } from 'react';
import { brandConfig } from '../data/bakeryData';
import { getCustomCakeEnquiryUrl } from '../utils/whatsapp';
import { MessageCircle, Calendar, Users, Sparkles, Info } from 'lucide-react';

export const CustomCakes: React.FC = () => {
  // If disabled in config, don't render or show editable note
  if (!brandConfig.features.customCakesEnabled) {
    return null;
  }

  // Interactive WhatsApp consultation form state
  const [occasion, setOccasion] = useState('Birthday');
  const [servings, setServings] = useState('8-10 people');
  const [targetDate, setTargetDate] = useState('');
  const [flavorPreference, setFlavorPreference] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const enquiryLink = getCustomCakeEnquiryUrl({
    occasion,
    servingSize: servings,
    targetDate: targetDate || 'Flexible / To Be Discussed',
    flavorPreference: flavorPreference || 'Open to Baker Suggestions',
    specialRequests: specialRequests || 'Please share your available design styles'
  });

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

          {/* Editable Feature Indicator Tag */}
          <div className="inline-flex items-center space-x-1.5 text-[11px] text-brand-sage/90 bg-brand-sageSoft/60 px-3 py-1 rounded-full">
            <Info className="w-3 h-3 shrink-0" />
            <span>Editable Feature — Easily configure or customize in <code>bakeryData.ts</code></span>
          </div>
        </div>

        {/* Editorial Split Layout: Image & Interactive WhatsApp Consultation Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-6 space-y-6">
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
                  <span>Custom sizes from 4 to 25+ servings</span>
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
          <div className="lg:col-span-6 bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-md space-y-6">
            <div className="space-y-1">
              <h3 className="font-display text-2xl font-bold text-brand-dark">
                Plan Your Cake with the Baker
              </h3>
              <p className="text-xs sm:text-sm text-brand-espresso/75">
                Fill in your initial ideas below, and click to open a neatly pre-filled WhatsApp message directly to our home bakery!
              </p>
            </div>

            {/* Quick Interactive Inputs */}
            <div className="space-y-4 text-xs sm:text-sm">
              
              {/* Occasion */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5">
                  What is the occasion?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Birthday', 'Anniversary', 'Intimate Event'].map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                        occasion === occ
                          ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                          : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              {/* Servings */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Estimated Servings:</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['4-6', '8-10', '12-15', '20+'].map((serv) => (
                    <button
                      key={serv}
                      type="button"
                      onClick={() => setServings(`${serv} guests`)}
                      className={`py-2 px-2 text-center rounded-xl text-xs font-medium transition-all ${
                        servings.startsWith(serv)
                          ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                          : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
                      }`}
                    >
                      {serv}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Target Celebration Date (in Chennai):</span>
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel"
                />
                <span className="text-[11px] text-brand-sage block mt-1">
                  * Recommend 3 to 5 days advance notice for custom cakes.
                </span>
              </div>

              {/* Flavor / Design preference */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5">
                  Flavor preference or design vision (optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g., Dark chocolate raspberry, minimalist floral"
                  value={flavorPreference}
                  onChange={(e) => setFlavorPreference(e.target.value)}
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel placeholder:text-brand-espresso/40"
                />
              </div>

              {/* Special Requests */}
              <div>
                <label className="block font-medium text-brand-dark mb-1.5">
                  Special requests or notes (optional):
                </label>
                <input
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
              <a
                href={enquiryLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center space-x-2.5 bg-brand-espresso text-brand-cream hover:bg-brand-dark py-3.5 px-6 rounded-full text-xs sm:text-sm font-medium tracking-wider shadow-soft-md hover:shadow-soft-lg transition-all duration-300"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Send Custom Cake Enquiry on WhatsApp</span>
              </a>
            </div>

            <p className="text-[11px] text-center text-brand-espresso/60">
              * Tapping this button opens WhatsApp with your entered details so you and the baker can discuss availability and design.
            </p>

          </div>

        </div>

      </div>
    </section>
  );
};
