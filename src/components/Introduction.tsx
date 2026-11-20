import React from 'react';
import { brandConfig } from '../data/bakeryData';
import { Sparkles, Cookie, HeartHandshake } from 'lucide-react';

export const Introduction: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 bg-brand-cream border-y editorial-border relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        
        {/* Subtle Decorative Icon */}
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-biscuit/20 text-brand-espresso mb-2">
          <Sparkles className="w-5 h-5 text-brand-caramel" />
        </div>

        {/* Section Heading */}
        <div className="space-y-3">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-brand-sage">
            The Concept
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark tracking-tight leading-tight">
            Small-Batch Baking, Freshly Made to Order
          </h2>
        </div>

        {/* Honest, Warm Intro Paragraphs */}
        <div className="space-y-5 text-base sm:text-lg text-brand-espresso/80 leading-relaxed font-normal max-w-3xl mx-auto">
          <p>
            Welcome to <span className="font-semibold text-brand-dark">{brandConfig.name}</span>. We are a small, boutique home bakery located in Chennai, Tamil Nadu. Unlike large commercial kitchens, we believe that desserts taste truly memorable only when they are given time, patience, and genuine care.
          </p>
          <p>
            Every single bake — from our layered celebration cakes and fudgy brownies to our chewy sea salt cookies, delicate cupcakes, and artisanal loaves — is made strictly to order. Nothing is pre-made or sitting on a shelf. When you place an order, our oven turns on specifically for you.
          </p>
        </div>

        {/* Three Honest Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-left">
          <div className="p-5 rounded-2xl bg-brand-ivory/80 border editorial-border space-y-2">
            <div className="flex items-center space-x-2 text-brand-espresso">
              <HeartHandshake className="w-4 h-4 text-brand-caramel" />
              <h3 className="font-medium text-sm text-brand-dark">Direct from Home Kitchen</h3>
            </div>
            <p className="text-xs text-brand-espresso/70 leading-relaxed">
              Crafted in an intimate home setup where quality and individual attention come first.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-brand-ivory/80 border editorial-border space-y-2">
            <div className="flex items-center space-x-2 text-brand-espresso">
              <Cookie className="w-4 h-4 text-brand-caramel" />
              <h3 className="font-medium text-sm text-brand-dark">Never Mass-Produced</h3>
            </div>
            <p className="text-xs text-brand-espresso/70 leading-relaxed">
              Limited daily batches so each creation receives unhurried attention to detail.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-brand-ivory/80 border editorial-border space-y-2">
            <div className="flex items-center space-x-2 text-brand-espresso">
              <Sparkles className="w-4 h-4 text-brand-caramel" />
              <h3 className="font-medium text-sm text-brand-dark">Fresh on Pickup Day</h3>
            </div>
            <p className="text-xs text-brand-espresso/70 leading-relaxed">
              Baked fresh to match your scheduled pickup time right here in Chennai.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
