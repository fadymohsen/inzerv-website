import type { GovService } from "./types";
import type { Locale } from "./i18n";

export function digits(value: string, _locale: Locale): string {
  return value;
}

export function serviceName(s: GovService, locale: Locale): string {
  return locale === "ar" ? s.nameAr : s.nameEn;
}

export function serviceDescription(s: GovService, locale: Locale): string {
  return (locale === "ar" ? s.descriptionAr : s.descriptionEn) ?? "";
}

/** The API returns English estimates like "5–7 business days" (or "5–7 days"). Always show business days. */
export function processingTime(s: GovService, locale: Locale): string {
  const raw = (s.estimatedProcessingTime ?? "").trim();
  if (!raw) return "";
  const m = /(\d+)\s*(?:[–-]\s*(\d+))?/.exec(raw);
  if (m) {
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (locale === "ar") {
      if (a === b) {
        if (a === 1) return "يوم عمل واحد";
        if (a === 2) return "يوما عمل";
        return `${digits(String(a), locale)} ${a <= 10 ? "أيام عمل" : "يوم عمل"}`;
      }
      return `${digits(String(a), locale)}–${digits(String(b), locale)} ${b <= 10 ? "أيام عمل" : "يوم عمل"}`;
    }
    return a === b ? `${a} ${a === 1 ? "business day" : "business days"}` : `${a}–${b} business days`;
  }
  if (locale !== "ar") return raw.replace(/\b(?!business\s)days?\b/i, "business days");
  return digits(raw.replace(/(?:business\s+)?days?/i, "أيام عمل"), locale);
}

export function pad2(n: number, locale: Locale): string {
  return digits(String(n).padStart(2, "0"), locale);
}

export function countryName(code: string, fallback: string, locale: Locale): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code.trim().toUpperCase()) ?? fallback;
  } catch {
    return fallback;
  }
}

export function firstSentence(text: string): string {
  const first = text.split(/(?<=[.!؟])\s/)[0] ?? text;
  return first.replace(/\.$/, "") + ".";
}
