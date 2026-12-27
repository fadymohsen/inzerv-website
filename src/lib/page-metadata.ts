import type { Metadata } from "next";
import type { Locale } from "./i18n";
import pages from "./page-copy.json";
import catalog from "./social-catalog.json";

type Page = keyof typeof pages;
const origin = "https://inzerv.com";
const privatePages = new Set<Page>([
  "account", "account/password", "account/personal", "account/requests",
  "checkout", "checkout/result", "payment/return", "request",
  "signin", "signup", "forgot-password", "set-password",
]);

export function pageMetadata(lang: Locale, page: Page, document?: { type: string; name: string }): Metadata {
  const ar = lang === "ar";
  const path = document ? `services/${encodeURIComponent(document.type)}` : page;
  const url = (locale: Locale) => `${origin}/${locale}${path === "home" ? "" : "/" + path}`;
  const { title: heading, description } = document ? {
    title: document.name,
    description: ar
      ? `راجع متطلبات خدمة ${document.name} في مصر، وتعرّف على الرسوم ومدة التنفيذ والأوراق المطلوبة قبل تقديم طلبك عبر إنزيرف.`
      : `Review the requirements for ${document.name} in Egypt. Check fees, processing time and supporting documents before submitting your request with Inzerv.`,
  } : pages[page][lang];
  const brand = ar ? "إنزيرف" : "Inzerv";
  const title = heading.includes(brand) ? heading : `${heading} | ${brand}`;
  // New or renamed services use the catalog artwork until previews are regenerated.
  const hasArtwork = document && Object.hasOwn(catalog, document.type)
    && catalog[document.type as keyof typeof catalog][lang] === document.name;
  const imageKey = hasArtwork ? path : page;
  const image = {
    url: `${origin}/social/${lang}/${imageKey.replaceAll("/", "--")}.jpg`,
    width: 1200, height: 630, type: "image/jpeg",
    alt: hasArtwork ? title : pages[page][lang].title,
  };
  const regional = Object.fromEntries(["EG", "SA", "AE", "KW"].map(region => [`ar-${region}`, url("ar")]));
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url(lang),
      languages: { en: url("en"), ar: url("ar"), ...regional, "x-default": url("en") },
    },
    openGraph: {
      type: "website", siteName: "Inzerv", title, description, url: url(lang),
      locale: ar ? "ar_EG" : "en_US", alternateLocale: [ar ? "en_US" : "ar_EG"],
      images: [image],
    },
    twitter: { card: "summary_large_image", site: "@inzervcom", title, description, images: [image] },
    ...(privatePages.has(page) && { robots: { index: false } }),
    ...(page === "set-password" && { robots: { index: false, follow: false }, referrer: "no-referrer" }),
  };
}
