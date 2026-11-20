import React from 'react';
import { whyChooseValues } from '../data/bakeryData';
import { ChefHat, Flame, PackageCheck, UserCheck } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const icons = [Flame, ChefHat, PackageCheck, UserCheck];

  return (
    <section className="py-20 sm:py-28 bg-brand-cream border-t editorial-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-brand-sage">
            Our Guiding Values
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
            Why Choose UNUSUAL
          </h2>
          <p className="text-sm sm:text-base text-brand-espresso/80 leading-relaxed font-normal">
            Boutique home baking built on unhurried patience, honest technique, and personalized attention to your sweet cravings.
          </p>
        </div>

        {/* 4 Honest Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {whyChooseValues.map((item, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div
                key={item.title}
                className="bg-brand-ivory p-6 sm:p-7 rounded-3xl border editorial-border shadow-soft-sm hover:shadow-soft-md transition-all duration-300 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-cream border editorial-border flex items-center justify-center text-brand-espresso group-hover:bg-brand-espresso group-hover:text-brand-cream transition-colors duration-300">
                    <Icon className="w-5 h-5 text-brand-caramel group-hover:text-brand-biscuit transition-colors" />
                  </div>

                  <h3 className="font-display text-xl font-bold text-brand-dark tracking-wide">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-brand-espresso/5 text-[11px] font-semibold text-brand-sage tracking-wider uppercase">
                  Pillar 0{index + 1}
                </div>
              </div>
            );
          })}
        </div>

        {/* Honest Transparency Note */}
        <div className="mt-12 text-center text-xs text-brand-espresso/60 max-w-xl mx-auto">
          We pride ourselves on sincere baking. Every bake is prepared in a dedicated home kitchen setup and hand-packaged with care.
        </div>

      </div>
    </section>
  );
};
