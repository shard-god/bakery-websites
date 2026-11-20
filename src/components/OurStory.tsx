import React from 'react';
import { storyContent } from '../data/bakeryData';
import { Heart, Edit3 } from 'lucide-react';

export const OurStory: React.FC = () => {
  return (
    <section id="story" className="py-20 sm:py-28 bg-brand-ivory relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Editorial Photo with Warm Framing */}
          <div className="lg:col-span-5 relative order-2 lg:order-1">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Decorative Frame Offset */}
              <div className="absolute inset-0 bg-brand-biscuit/20 rounded-3xl rotate-1 transform" />

              <div className="relative bg-brand-cream p-3 sm:p-4 rounded-3xl shadow-soft-xl border editorial-border">
                <div className="aspect-[3/4] overflow-hidden rounded-2xl relative">
                  <img
                    src={storyContent.image}
                    alt={storyContent.imageAlt}
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Founder Placeholder Badge */}
                <div className="mt-4 p-3 bg-brand-ivory/80 rounded-xl border border-brand-espresso/5 flex items-center justify-between text-xs text-brand-sage">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-brand-caramel" />
                    <span className="font-medium text-brand-espresso">{storyContent.authorTitle}</span>
                  </div>
                  <span className="text-[11px] italic">Home Studio, Chennai</span>
                </div>
              </div>

              {/* Developer / Owner Tip Label */}
              <div className="mt-3 flex items-center justify-center space-x-1.5 text-[11px] text-brand-sage/80 bg-brand-cream/80 py-1.5 px-3 rounded-full border border-dashed border-brand-biscuit">
                <Edit3 className="w-3 h-3 text-brand-caramel shrink-0" />
                <span>Replace with your real photo in <code>src/data/bakeryData.ts</code></span>
              </div>

            </div>
          </div>

          {/* Right Column: Warm, Authentic Storytelling */}
          <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
            
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-brand-sage">
                {storyContent.eyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight leading-tight">
                {storyContent.title}
              </h2>
            </div>

            <p className="text-base sm:text-lg text-brand-dark font-medium leading-relaxed">
              {storyContent.intro}
            </p>

            <div className="space-y-4 text-sm sm:text-base text-brand-espresso/80 leading-relaxed font-normal">
              {storyContent.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Editorial Quote Box */}
            <div className="p-6 rounded-2xl bg-brand-cream border-l-4 border-brand-caramel border editorial-border shadow-soft-sm space-y-2">
              <p className="font-display text-lg sm:text-xl italic text-brand-dark font-medium leading-snug">
                {storyContent.quote}
              </p>
              <p className="text-xs text-brand-sage font-medium tracking-wider uppercase">
                — {storyContent.authorTitle} • UNUSUAL Desserts
              </p>
            </div>

            {/* Editable Content Callout for Owner */}
            <div className="text-xs text-brand-espresso/60 bg-brand-cream/60 p-3 rounded-xl border border-brand-biscuit/30">
              ✍️ <span className="font-medium text-brand-dark">Owner Note:</span> {storyContent.authorPlaceholderNote}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
