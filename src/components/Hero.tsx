import React from 'react';
import { brandConfig } from '../data/bakeryData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { MessageCircle, ArrowDown, MapPin, Sparkles, Clock, Heart } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section id="home" className="relative overflow-hidden pt-8 pb-16 sm:py-20 lg:py-28 bg-gradient-to-b from-brand-ivory via-brand-cream to-brand-ivory">
      
      {/* Subtle organic background accents */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-brand-biscuit/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-brand-sage/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Editorial Headline & Messaging */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
            
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center space-x-2 bg-brand-cream/80 backdrop-blur-sm border editorial-border px-4 py-1.5 rounded-full shadow-soft-sm">
              <span className="w-2 h-2 rounded-full bg-brand-sage animate-pulse" />
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-brand-espresso/90">
                Boutique Home Bakery • Chennai
              </span>
            </div>

            {/* Main Title & Tagline */}
            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-brand-dark leading-[1.08] text-balance">
                A Little Something <span className="italic font-normal text-brand-caramel">Unusual.</span>
              </h1>
              <p className="text-lg sm:text-xl text-brand-espresso/80 font-normal max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {brandConfig.tagline}
              </p>
            </div>

            {/* Honest Micro Value Props */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-brand-sage">
              <div className="flex items-center space-x-1.5 bg-brand-cream/60 px-3 py-1 rounded-full border border-brand-biscuit/30">
                <Heart className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Small-Batch Home Baked</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-brand-cream/60 px-3 py-1 rounded-full border border-brand-biscuit/30">
                <Clock className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Strictly Made to Order</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-brand-cream/60 px-3 py-1 rounded-full border border-brand-biscuit/30">
                <MapPin className="w-3.5 h-3.5 text-brand-caramel" />
                <span>Customer Pickup Only</span>
              </div>
            </div>

            {/* Primary & Secondary Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <a
                href="#desserts"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-8 py-4 rounded-full text-sm font-medium tracking-wider transition-all duration-300 shadow-soft-md hover:shadow-soft-lg hover:-translate-y-0.5"
              >
                <span>Explore Our Desserts</span>
                <ArrowDown className="w-4 h-4 text-brand-biscuit" />
              </a>

              <a
                href={createWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 bg-brand-cream hover:bg-white text-brand-espresso px-8 py-4 rounded-full text-sm font-medium tracking-wider border editorial-border transition-all duration-300 shadow-soft-sm hover:shadow-soft-md hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                <span>Order on WhatsApp</span>
              </a>
            </div>

            {/* Friendly Location & Notice */}
            <p className="text-xs text-brand-espresso/60 pt-1">
              📍 Handcrafted with care in Chennai, Tamil Nadu. Advance slots recommended.
            </p>

          </div>

          {/* Right Column: Editorial Visual Showcase */}
          <div className="lg:col-span-5 relative mt-6 lg:mt-0">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Backing aesthetic frame */}
              <div className="absolute inset-0 bg-brand-biscuit/30 rounded-3xl -rotate-2 transform transition-transform group-hover:rotate-0" />
              
              {/* Main Photo Card */}
              <div className="relative bg-brand-cream p-3 sm:p-4 rounded-3xl shadow-soft-xl border editorial-border">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl relative">
                  <img
                    src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1000&auto=format&fit=crop"
                    alt="Artisanal chocolate celebration cake by UNUSUAL Desserts"
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Artisan Note Card */}
                <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-brand-cream/95 backdrop-blur-md p-4 rounded-2xl shadow-soft-lg border editorial-border max-w-[240px] sm:max-w-[270px]">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-brand-sageSoft flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-brand-sage" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-brand-dark">Freshly Baked for You</p>
                      <p className="text-[11px] text-brand-espresso/70 mt-0.5 leading-snug">
                        Each dessert is created only after order confirmation.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating Location Tag */}
                <div className="absolute -top-3 -right-3 bg-brand-espresso text-brand-ivory text-[11px] font-medium px-3.5 py-1.5 rounded-full shadow-soft-md tracking-wider">
                  Chennai • Pickup Only
                </div>

              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
