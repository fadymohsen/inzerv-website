import { cacheLife, cacheTag } from "next/cache";
import { API_URL } from "./config";
import type { LimousineCategory } from "./types";

const BASE = process.env.API_URL ?? API_URL;

export const FALLBACK_LIMOUSINE_CATEGORIES: LimousineCategory[] = [
  {
    id: "fallback-economy-sedan",
    slug: "economy-sedan",
    nameEn: "Economy Sedan",
    nameAr: "سيدان اقتصادي",
    descriptionEn: "Comfortable and affordable for everyday airport runs and city trips.",
    descriptionAr: "مريح وبأسعار معقولة لرحلات المطار اليومية والتنقلات داخل المدينة.",
    maxPassengers: 4,
    maxLargeBags: 2,
    maxSmallBags: 2,
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: "fallback-business-sedan",
    slug: "business-sedan",
    nameEn: "Business Sedan",
    nameAr: "سيدان بيزنس",
    descriptionEn: "Premium sedan with leather interior and a professional driver — ideal for business travel.",
    descriptionAr: "سيدان فاخر بمقاعد جلدية وسائق احترافي — مثالي لرحلات الأعمال.",
    maxPassengers: 4,
    maxLargeBags: 2,
    maxSmallBags: 2,
    imageUrl: null,
    sortOrder: 2,
  },
  {
    id: "fallback-standard-suv",
    slug: "standard-suv",
    nameEn: "Standard SUV",
    nameAr: "SUV عادي",
    descriptionEn: "Spacious and practical for families, groups or trips with extra luggage.",
    descriptionAr: "فسيح وعملي للعائلات والمجموعات أو الرحلات ذات الأمتعة الكثيرة.",
    maxPassengers: 6,
    maxLargeBags: 4,
    maxSmallBags: 4,
    imageUrl: null,
    sortOrder: 3,
  },
  {
    id: "fallback-business-suv",
    slug: "business-suv",
    nameEn: "Business SUV",
    nameAr: "SUV بيزنس",
    descriptionEn: "Luxury SUV for executive travel — extra space without compromising on comfort.",
    descriptionAr: "SUV فاخر للسفر التنفيذي — مساحة أكبر مع الحفاظ على أعلى مستويات الراحة.",
    maxPassengers: 6,
    maxLargeBags: 4,
    maxSmallBags: 4,
    imageUrl: null,
    sortOrder: 4,
  },
  {
    id: "fallback-van-sprinter",
    slug: "van-sprinter",
    nameEn: "Van / Sprinter",
    nameAr: "فان / سبرينتر",
    descriptionEn: "Best for large groups, corporate transfers and high-baggage airport pickups.",
    descriptionAr: "الأنسب للمجموعات الكبيرة والنقل المؤسسي واستقبالات المطار ذات الأمتعة الضخمة.",
    maxPassengers: 12,
    maxLargeBags: 8,
    maxSmallBags: 8,
    imageUrl: null,
    sortOrder: 5,
  },
];

export async function getLimousineCategories(): Promise<{
  categories: LimousineCategory[];
  illustrativeNoticeEn?: string;
  illustrativeNoticeAr?: string;
  live: boolean;
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("limousine-categories");

  try {
    const res = await fetch(`${BASE}/limousine/categories`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const list: LimousineCategory[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.categories)
        ? raw.categories
        : [];
    if (list.length === 0) {
      return { categories: FALLBACK_LIMOUSINE_CATEGORIES, live: false };
    }
    return {
      categories: list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      illustrativeNoticeEn: raw?.illustrativeNoticeEn ?? raw?.noticeEn,
      illustrativeNoticeAr: raw?.illustrativeNoticeAr ?? raw?.noticeAr,
      live: true,
    };
  } catch {
    return { categories: FALLBACK_LIMOUSINE_CATEGORIES, live: false };
  }
}
