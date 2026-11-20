import React, { useState } from 'react';
import { brandConfig, faqs } from '../data/bakeryData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { MessageCircle, MapPin, Clock, Phone, Copy, Check, ChevronDown, ChevronUp, Instagram, Heart } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(brandConfig.displayPhone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="contact" className="py-20 sm:py-28 bg-brand-ivory relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-brand-sage">
            Get in Touch
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-brand-dark tracking-tight">
            Connect & Enquire
          </h2>
          <p className="text-sm sm:text-base text-brand-espresso/80 leading-relaxed font-normal">
            Have a question about our menu, pickup slots, or celebration cakes? We would love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct WhatsApp & Location Card */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Main Action Card */}
            <div className="bg-brand-cream rounded-3xl p-8 border editorial-border shadow-soft-md space-y-6">
              
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-1.5 text-xs text-brand-sage font-medium uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Direct Communication</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
                  Chat with the Baker on WhatsApp
                </h3>
                <p className="text-xs sm:text-sm text-brand-espresso/75 leading-relaxed">
                  WhatsApp is our primary channel for enquiries, custom cake consultations, and slot bookings.
                </p>
              </div>

              {/* Big WhatsApp CTA Button */}
              <a
                href={createWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center space-x-3 bg-brand-espresso text-brand-cream hover:bg-brand-dark py-4 px-6 rounded-full text-sm font-medium tracking-wider shadow-soft-md hover:shadow-soft-lg transition-all duration-300"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400 fill-emerald-400" />
                <span>Start WhatsApp Conversation</span>
              </a>

              {/* Phone display & quick copy */}
              <div className="p-4 rounded-2xl bg-brand-ivory border editorial-border flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-brand-cream border editorial-border flex items-center justify-center text-brand-caramel">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-sage">WhatsApp & Call</p>
                    <p className="font-mono text-sm sm:text-base font-semibold text-brand-dark">
                      {brandConfig.displayPhone}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCopyPhone}
                  className="p-2 rounded-xl bg-brand-cream hover:bg-white text-brand-espresso border editorial-border transition-colors text-xs flex items-center space-x-1 shadow-soft-sm"
                  title="Copy phone number"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-[11px] font-medium text-emerald-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-brand-espresso/70" />
                      <span className="text-[11px] font-medium text-brand-espresso/80">Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Location & Pickup Info (Privacy Safe) */}
              <div className="space-y-4 pt-2">
                <div className="flex items-start space-x-3 text-xs sm:text-sm text-brand-espresso/80">
                  <MapPin className="w-4 h-4 text-brand-caramel shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-dark block">Location & Pickup:</strong>
                    <span>{brandConfig.locationCity}, {brandConfig.locationState}, {brandConfig.locationCountry}</span>
                    <p className="text-[11px] text-brand-sage mt-0.5">
                      {brandConfig.locationPickupNote}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs sm:text-sm text-brand-espresso/80">
                  <Clock className="w-4 h-4 text-brand-caramel shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-dark block">Baking & Pickup Schedule:</strong>
                    <span>Made strictly to order. Pickup slots are scheduled upon confirmation.</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs sm:text-sm text-brand-espresso/80">
                  <Instagram className="w-4 h-4 text-brand-caramel shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-dark block">Social Gallery:</strong>
                    <a
                      href={brandConfig.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-caramel hover:underline"
                    >
                      {brandConfig.instagramHandle} (Instagram placeholder)
                    </a>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Frequently Asked Questions */}
          <div className="lg:col-span-6 space-y-4">
            <div className="mb-6">
              <h3 className="font-display text-2xl font-bold text-brand-dark">
                Common Questions
              </h3>
              <p className="text-xs sm:text-sm text-brand-espresso/70 mt-1">
                Helpful details about placing orders and picking up in Chennai.
              </p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={faq.question}
                    className="bg-brand-cream rounded-2xl border editorial-border overflow-hidden transition-all duration-200"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full p-5 text-left flex items-center justify-between text-brand-dark font-medium text-sm sm:text-base hover:text-brand-caramel transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="pr-4">{faq.question}</span>
                      <span className="text-brand-sage shrink-0">
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-0 text-xs sm:text-sm text-brand-espresso/80 leading-relaxed border-t border-brand-espresso/5 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Note on Customizing in bakeryData.ts */}
            <div className="p-4 rounded-2xl bg-brand-cream/60 border border-dashed border-brand-biscuit text-xs text-brand-sage flex items-center space-x-2">
              <Heart className="w-4 h-4 text-brand-caramel shrink-0" />
              <span>
                Bakery phone number, location, and FAQ answers can be updated in <code>src/data/bakeryData.ts</code>.
              </span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
