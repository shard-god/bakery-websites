import React, { useEffect, useState } from 'react';
import { fetchPublicProducts } from '../firebase/dbService';
import { CategoryInfo, Product, ProductCategory } from '../types/bakery';
import { getProductEnquiryUrl } from '../utils/whatsapp';
import { MessageCircle, Clock, Eye, Sparkles } from 'lucide-react';

interface FeaturedProductsProps {
  categories: CategoryInfo[];
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onOpenProductModal: (product: Product) => void;
}

export const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  onOpenProductModal,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadPublicCatalogue() {
      try {
        setLoading(true);
        const data = await fetchPublicProducts();
        if (isMounted) {
          setProducts(data);
        }
      } catch (err) {
        console.error('Failed to load public catalogue:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadPublicCatalogue();
    return () => { isMounted = false; };
  }, []);

  // Filter products based on active category (case-insensitive & trimmed safety)
  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(
        (item) => item.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase()
      );

  const selectedCategoryObj = selectedCategory === 'all'
    ? null
    : categories.find(c => c.id.trim().toLowerCase() === selectedCategory.trim().toLowerCase());

  return (
    <section id="desserts" className="py-20 sm:py-28 bg-brand-cream relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading & Category Filter Bar */}
        <div className="space-y-6 text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center space-x-2 bg-brand-ivory border editorial-border px-4 py-1 rounded-full text-xs font-semibold tracking-widest uppercase text-brand-sage">
            <Sparkles className="w-3.5 h-3.5 text-brand-caramel" />
            <span>Our Handcrafted Menu</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
            Thoughtfully Made Desserts
          </h2>

          <p className="text-sm sm:text-base text-brand-espresso/80 font-normal leading-relaxed">
            Explore our permanent collection of small-batch bakes. Items here are made to order — tap <strong className="text-brand-dark">Order on WhatsApp</strong> to enquire about upcoming availability and pickup dates in Chennai.
          </p>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            <button
              onClick={() => onSelectCategory('all')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium tracking-wider transition-all duration-300 ${
                selectedCategory === 'all'
                  ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                  : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
              }`}
            >
              All Products ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium tracking-wider transition-all duration-300 ${
                  selectedCategory === cat.id
                    ? 'bg-brand-espresso text-brand-cream shadow-soft-sm'
                    : 'bg-brand-ivory text-brand-espresso/80 hover:bg-brand-biscuit/20 border editorial-border'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-12 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
            <p className="text-xs text-brand-sage uppercase tracking-wider">Loading handcrafted menu...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredProducts.length === 0 && (
          <div className="p-10 rounded-3xl bg-brand-ivory border editorial-border text-center max-w-xl mx-auto space-y-4">
            <p className="font-display text-xl font-bold text-brand-dark">
              {selectedCategoryObj
                ? `No creations listed in ${selectedCategoryObj.name} yet`
                : 'No creations listed in this category yet'}
            </p>
            <p className="text-xs sm:text-sm text-brand-espresso/75">
              Please explore our other collections or enquire on WhatsApp for custom bakes.
            </p>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => onSelectCategory('all')}
                className="inline-flex items-center px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand-espresso text-brand-cream hover:bg-brand-dark transition-colors"
              >
                View All Products
              </button>
            )}
          </div>
        )}

        {/* Product Cards Grid */}
        {!loading && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const enquiryLink = getProductEnquiryUrl(product.name, product.categoryLabel);

            return (
              <div
                key={product.id}
                className="group bg-brand-ivory rounded-3xl overflow-hidden border editorial-border shadow-soft-sm hover:shadow-soft-xl transition-all duration-500 flex flex-col"
              >
                {/* Product Image Container */}
                <div className="relative aspect-[4/3] overflow-hidden bg-brand-biscuit/20">
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 via-transparent to-transparent opacity-40 group-hover:opacity-20 transition-opacity" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-cream/90 backdrop-blur-sm text-brand-dark px-3 py-1 rounded-full shadow-soft-sm">
                      {product.categoryLabel}
                    </span>

                    {product.badge && (
                      <span className="text-[10px] font-medium bg-brand-espresso text-brand-cream px-2.5 py-1 rounded-full shadow-soft-sm">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  {/* Quick View Button on Image */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
                    <button
                      onClick={() => onOpenProductModal(product)}
                      className="bg-brand-cream/95 text-brand-dark px-4 py-2 rounded-full text-xs font-semibold shadow-soft-lg flex items-center space-x-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all hover:bg-white"
                    >
                      <Eye className="w-3.5 h-3.5 text-brand-caramel" />
                      <span>View Full Details</span>
                    </button>
                  </div>

                  {/* Lead Time Notice Tag */}
                  {product.leadTimeHours && (
                    <div className="absolute bottom-3 left-3 bg-brand-dark/80 backdrop-blur-sm text-brand-cream text-[11px] px-2.5 py-0.5 rounded-md flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-brand-biscuit" />
                      <span>{product.leadTimeHours}h notice required</span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => onOpenProductModal(product)}
                        className="font-display text-xl font-bold text-brand-dark hover:text-brand-caramel transition-colors cursor-pointer"
                      >
                        {product.name}
                      </h3>
                      {product.priceInInr !== undefined && product.priceInInr > 0 && (
                        <span className="font-sans font-bold text-base text-brand-caramel shrink-0">
                          ₹{product.priceInInr}
                        </span>
                      )}
                    </div>

                    {product.variantSize && (
                      <span className="inline-block text-[11px] font-medium text-brand-sage bg-brand-cream px-2 py-0.5 rounded-md border editorial-border">
                        {product.variantSize}
                      </span>
                    )}

                    <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed font-normal">
                      {product.shortDescription}
                    </p>
                  </div>

                  {/* Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] bg-brand-cream text-brand-espresso/70 px-2 py-0.5 rounded-full border border-brand-espresso/5 font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bottom Actions: Enquire WhatsApp */}
                  <div className="pt-3 border-t border-brand-espresso/5 flex items-center gap-2">
                    <a
                      href={enquiryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-4 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-300 shadow-soft-sm hover:shadow-soft-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                      <span>Order on WhatsApp</span>
                    </a>

                    <button
                      onClick={() => onOpenProductModal(product)}
                      className="p-2.5 rounded-full bg-brand-cream hover:bg-white text-brand-espresso border editorial-border transition-colors"
                      title="View details"
                      aria-label={`View details for ${product.name}`}
                    >
                      <Eye className="w-3.5 h-3.5 text-brand-espresso/70" />
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Editorial Subnote */}
        <div className="mt-14 text-center p-6 rounded-2xl bg-brand-ivory border editorial-border max-w-2xl mx-auto space-y-2">
          <p className="text-xs text-brand-sage uppercase tracking-wider font-semibold">
            Bespoke Portions & Packaging
          </p>
          <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed">
            All prices and serving portions are confirmed directly over WhatsApp depending on your desired quantity and pickup date. No artificial additives or frozen dough bases are ever used.
          </p>
        </div>

      </div>
    </section>
  );
};
