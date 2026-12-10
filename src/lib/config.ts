/** Backend base URL. Browsers only use it for document uploads; everything else goes through this site's /api routes. */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://inzerv-app-production.up.railway.app/api/v1";

export const SUPPORT_EMAIL = "hello@inzerv.com";
export const SUPPORT_PHONE_MOBILE = "01270917700";
export const SUPPORT_PHONE_MOBILE_2 = "01070608705";
export const SUPPORT_PHONE_LANDLINE = "034234388";

/** WhatsApp contacts — full international digits (no +) for wa.me links */
export const WHATSAPP_CONTACTS = [
  { digits: "201070608705", name: "باستاو" },
  { digits: "201270917700", name: "نوف" },
] as const;

export const COMMERCIAL_REG_NO = "35957";
export const TAX_NO = "783661614";

// Legal pages are drafts until reviewed. Flip to false once approved.
export const LEGAL_IS_DRAFT = false;
export const LEGAL_UPDATED = "2026-10-15";
