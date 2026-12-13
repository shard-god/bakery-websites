import React from 'react';
import { Product } from '../types/bakery';
import { getProductEnquiryUrl } from '../utils/whatsapp';
import { X, MessageCircle, Clock, MapPin } from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  if (!product) return null;

  const enquiryLink = getProductEnquiryUrl(product.name, product.categoryLabel);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-brand-dark/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-brand-cream rounded-3xl overflow-hidden shadow-soft-xl border editorial-border transform transition-all animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-brand-dark/60 hover:bg-brand-dark text-white flex items-center justify-center transition-colors shadow-soft-sm"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square sm:aspect-auto overflow-hidden bg-brand-biscuit/20">
            <img
              src={product.image}
              alt={product.imageAlt}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-cream/90 text-brand-dark px-3 py-1 rounded-full shadow-soft-sm">
                {product.categoryLabel}
              </span>
            </div>
          </div>

          {/* Details Content */}
          <div className="p-6 sm:p-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 id="modal-title" className="font-display text-2xl font-bold text-brand-dark">
                    {product.name}
                  </h3>
                  {product.priceInInr !== undefined && product.priceInInr > 0 && (
                    <span className="font-sans font-bold text-lg text-brand-caramel shrink-0">
                      ₹{product.priceInInr}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  {product.badge && (
                    <span className="inline-block text-[10px] font-medium bg-brand-biscuit/30 text-brand-espresso px-2.5 py-0.5 rounded-full">
                      {product.badge}
                    </span>
                  )}
                  {product.variantSize && (
                    <span className="inline-block text-[10px] font-medium bg-brand-ivory text-brand-sage px-2.5 py-0.5 rounded-full border editorial-border">
                      {product.variantSize}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-brand-espresso/80 leading-relaxed font-normal">
                {product.detailedDescription || product.shortDescription}
              </p>

              {/* Tags */}
              {product.tags && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] bg-brand-ivory text-brand-espresso/70 px-2 py-0.5 rounded-full border border-brand-espresso/5 font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Order notice info */}
              <div className="space-y-1.5 pt-2 text-xs text-brand-sage">
                {product.leadTimeHours && (
                  <div className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-caramel" />
                    <span>Requires <strong>{product.leadTimeHours} hours</strong> advance notice</span>
                  </div>
                )}
                <div className="flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-caramel" />
                  <span>Customer pickup only in Chennai</span>
                </div>
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="pt-4 border-t border-brand-espresso/5 space-y-2">
              <a
                href={enquiryLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark py-3.5 px-4 rounded-full text-xs font-semibold tracking-wider transition-all shadow-soft-sm hover:shadow-soft-md"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Enquire via WhatsApp</span>
              </a>

              <p className="text-[10px] text-center text-brand-espresso/50">
                Tap to discuss availability and scheduled pickup time with the baker.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
