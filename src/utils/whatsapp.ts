import { brandConfig } from '../data/bakeryData';

/**
 * Normalizes a phone number for the WhatsApp wa.me link format:
 * Cleans out spaces, +, -, parentheses, ensuring pure digits.
 */
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

/**
 * Builds a direct WhatsApp web/app link with a pre-filled encoded message.
 */
export function createWhatsAppLink(message?: string, customPhone?: string): string {
  const phone = cleanPhoneNumber(customPhone || brandConfig.whatsappNumber);
  const text = message ? encodeURIComponent(message) : encodeURIComponent(brandConfig.defaultWhatsappMessage);
  return `https://wa.me/${phone}?text=${text}`;
}

/**
 * Generates an enquiry message for a specific product.
 */
export function getProductEnquiryUrl(productName: string, categoryLabel: string): string {
  const message = `Hi UNUSUAL! I'm interested in ordering the *${productName}* (${categoryLabel}). Could you please share availability and pickup details for Chennai?`;
  return createWhatsAppLink(message);
}

/**
 * Generates an enquiry message for custom celebration cakes.
 */
export function getCustomCakeEnquiryUrl(details?: {
  occasion?: string;
  servingSize?: string;
  targetDate?: string;
  flavorPreference?: string;
  specialRequests?: string;
}): string {
  if (!details || (!details.occasion && !details.targetDate && !details.servingSize)) {
    return createWhatsAppLink(brandConfig.customCakeWhatsappMessage);
  }

  const parts = [
    `Hi UNUSUAL! I'd like to enquire about a *Custom Celebration Cake* for pickup in Chennai:`,
    details.occasion ? `• Occasion: ${details.occasion}` : null,
    details.targetDate ? `• Required Date: ${details.targetDate}` : null,
    details.servingSize ? `• Estimated Servings: ${details.servingSize}` : null,
    details.flavorPreference ? `• Flavor Preference: ${details.flavorPreference}` : null,
    details.specialRequests ? `• Notes: ${details.specialRequests}` : null,
    `Could you please let me know your availability and recommendations?`
  ].filter(Boolean);

  return createWhatsAppLink(parts.join('\n'));
}
