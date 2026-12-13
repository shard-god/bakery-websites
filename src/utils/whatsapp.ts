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
 * Builds the formatted WhatsApp message text for custom celebration cake enquiries.
 */
export function buildCustomCakeEnquiryMessage(details?: {
  occasions?: string[];
  occasion?: string;
  customOccasion?: string;
  servingSize?: string;
  customServings?: string;
  preferredPickupDate?: string;
  targetDate?: string;
  flavorPreference?: string;
  specialRequests?: string;
}): string {
  if (!details) {
    return brandConfig.customCakeWhatsappMessage;
  }

  const occasionList = details.occasions && details.occasions.length > 0
    ? details.occasions
    : details.occasion
      ? [details.occasion]
      : [];

  const pickupDate = details.preferredPickupDate || details.targetDate;
  const servingsDisplay = details.customServings
    ? `${details.customServings} servings (approximate)`
    : details.servingSize
      ? `${details.servingSize} (approximate)`
      : undefined;

  if (occasionList.length === 0 && !pickupDate && !servingsDisplay) {
    return brandConfig.customCakeWhatsappMessage;
  }

  const parts = [
    `Hi UNUSUAL! I'd like to enquire about a *Custom Celebration Cake* for pickup in Chennai (subject to bakery confirmation):`,
    occasionList.length > 0 ? `• Occasion(s): ${occasionList.join(', ')}` : null,
    details.customOccasion ? `• Custom Occasion: ${details.customOccasion}` : null,
    servingsDisplay ? `• Estimated Servings: ${servingsDisplay}` : null,
    pickupDate ? `• Preferred Pickup Date: ${pickupDate}` : null,
    details.flavorPreference ? `• Flavor / Design Preference: ${details.flavorPreference}` : null,
    details.specialRequests ? `• Special Requests / Notes: ${details.specialRequests}` : null,
    `Could you please let me know your availability and recommendations?`
  ].filter(Boolean);

  return parts.join('\n');
}

/**
 * Generates an enquiry URL for custom celebration cakes.
 */
export function getCustomCakeEnquiryUrl(details?: {
  occasions?: string[];
  occasion?: string;
  customOccasion?: string;
  servingSize?: string;
  customServings?: string;
  preferredPickupDate?: string;
  targetDate?: string;
  flavorPreference?: string;
  specialRequests?: string;
}): string {
  return createWhatsAppLink(buildCustomCakeEnquiryMessage(details));
}
