/**
 * The only file to edit before launch.
 * Anything still in [BRACKETS] stops the final build.
 */
export const settings = {
  /** WhatsApp number with country code, digits only. Example shape: 201XXXXXXXXX */
  whatsapp: '[WHATSAPP_NUMBER]',

  /** Shown on the price tag, exactly as written here. */
  price: { ar: '[PRICE]', en: '[PRICE]' },

  /** Opens from "Contact us" in the footer. */
  contactEmail: '[CONTACT_EMAIL]',

  /** Full site address with https:// and no slash at the end. */
  siteUrl: '[SITE_URL]',
};
