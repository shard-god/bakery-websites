import React from 'react';
import { CategoryInfo, ProductCategory } from '../types/bakery';
import { ArrowUpRight } from 'lucide-react';

interface CategoriesProps {
  categories: CategoryInfo[];
  loading?: boolean;
  onSelectCategory: (categoryId: ProductCategory | 'all') => void;
  selectedCategory: ProductCategory | 'all';
}

export const Categories: React.FC<CategoriesProps> = ({
  categories,
  loading = false,
  onSelectCategory,
  selectedCategory
}) => {
  const handleSelect = (categoryId: string) => {
    onSelectCategory(categoryId);
    const el = document.getElementById('desserts');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-20 bg-brand-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16">
          <div className="space-y-3 max-w-xl">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-brand-sage">
              Artisan Collections
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark tracking-tight">
              Our Dessert Categories
            </h2>
            <p className="text-sm sm:text-base text-brand-espresso/80">
              Handcrafted in small batches across our signature collections. Tap any collection to explore individual bakes.
            </p>
          </div>

          <div className="mt-4 md:mt-0 text-xs text-brand-sage italic">
            * All items are baked strictly to order in Chennai
          </div>
        </div>

        {/* Loading State */}
        {loading && categories.length === 0 && (
          <div className="py-12 text-center space-y-3">
            <div className="w-7 h-7 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
            <p className="text-xs text-brand-sage uppercase tracking-wider">Loading collections...</p>
          </div>
        )}

        {/* Dynamic Responsive Category Grid (supports unlimited categories) */}
        {categories.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {categories.map((category) => {
              const isCurrent = selectedCategory === category.id;
              return (
                <div
                  key={category.id}
                  onClick={() => handleSelect(category.id)}
                  className={`group cursor-pointer rounded-2xl overflow-hidden bg-brand-cream border transition-all duration-300 flex flex-col ${
                    isCurrent
                      ? 'border-brand-espresso shadow-soft-md ring-2 ring-brand-caramel/30'
                      : 'editorial-border hover:shadow-soft-lg hover:-translate-y-1'
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(category.id);
                    }
                  }}
                >
                  {/* Image Container with Editorial Zoom */}
                  <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-brand-biscuit/20">
                    <img
                      src={category.image}
                      alt={category.imageAlt || category.name}
                      className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-108"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    
                    {/* Category Pill on Image */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                      <span className="font-display text-lg font-bold tracking-wide drop-shadow-sm">
                        {category.name}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transform transition-transform group-hover:scale-110 group-hover:bg-white text-brand-dark">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  {/* Content Box */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2 bg-brand-cream">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider uppercase text-brand-caramel">
                        {category.tagline}
                      </p>
                      <p className="text-xs text-brand-espresso/70 mt-1 line-clamp-2 leading-relaxed">
                        {category.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-brand-espresso/5 flex items-center justify-between text-[11px] text-brand-sage font-medium">
                      <span>{category.itemCountHint}</span>
                      <span className="text-brand-espresso font-semibold group-hover:text-brand-caramel transition-colors">
                        View items →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};
