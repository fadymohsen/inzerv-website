import type { MetadataRoute } from "next";
import { locales, defaultLocale } from "@/lib/i18n";
import { getCatalog } from "@/lib/catalog";

const base = "https://inzerv.com";

type SitemapPage = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified: string;
};

const pages: SitemapPage[] = [
  { path: "/airport", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-28" },
  { path: "/limousine", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-28" },
  { path: "",                changeFrequency: "weekly",  priority: 1.0, lastModified: "2026-11-20" },
  { path: "/services",       changeFrequency: "weekly",  priority: 0.9, lastModified: "2026-11-20" },
  { path: "/about",          changeFrequency: "monthly", priority: 0.7, lastModified: "2026-10-20" },
  { path: "/contact",        changeFrequency: "monthly", priority: 0.6, lastModified: "2026-10-20" },
  { path: "/terms",          changeFrequency: "monthly", priority: 0.3, lastModified: "2026-10-15" },
  { path: "/privacy-policy", changeFrequency: "monthly", priority: 0.3, lastModified: "2026-10-15" },
  { path: "/refund-policy",  changeFrequency: "monthly", priority: 0.3, lastModified: "2026-10-15" },
];

function buildEntry(path: string, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], priority: number, lastModified: string, lang: string): MetadataRoute.Sitemap[number] {
  const langAlternates = Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`]));
  return {
    url: `${base}/${lang}${path}`,
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
    alternates: {
      languages: {
        ...langAlternates,
        "ar-EG": `${base}/ar${path}`,
        "ar-SA": `${base}/ar${path}`,
        "ar-AE": `${base}/ar${path}`,
        "ar-KW": `${base}/ar${path}`,
        "x-default": `${base}/${defaultLocale}${path}`,
      },
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services } = await getCatalog();
  const today = new Date().toISOString().split("T")[0];

  const staticEntries = locales.flatMap((lang) =>
    pages.map(({ path, changeFrequency, priority, lastModified }) =>
      buildEntry(path, changeFrequency, priority, lastModified, lang)
    )
  );

  const serviceEntries = locales.flatMap((lang) =>
    services.map((s) =>
      buildEntry(`/services/${s.type}`, "weekly", 0.85, today, lang)
    )
  );

  return [...staticEntries, ...serviceEntries];
}
