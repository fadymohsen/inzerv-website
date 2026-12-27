import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { ServiceGrid, type CardData } from "@/components/ServiceGrid";
import { getCatalog } from "@/lib/catalog";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary, money } from "@/lib/dictionaries";
import { serviceNotices } from "@/lib/service-rules";
import { processingTime, serviceDescription, serviceName } from "@/lib/format";
import { hasLocale } from "@/lib/i18n";
import type { GovService } from "@/lib/types";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  const title = lang === "ar" ? "المستندات الحكومية المصرية" : "Egyptian Government Documents";
  const description = t.meta.pages.services;
  return {
    title,
    description,
    alternates: {
      canonical: `https://inzerv.com/${lang}/services/government-documents`,
      languages: {
        en: "https://inzerv.com/en/services/government-documents",
        ar: "https://inzerv.com/ar/services/government-documents",
        "x-default": "https://inzerv.com/en/services/government-documents",
      },
    },
    openGraph: {
      title,
      description,
      url: `https://inzerv.com/${lang}/services/government-documents`,
    },
  };
}

function labels(s: GovService, lang: "en" | "ar") {
  const pick = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const fields = [...s.fields]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((f) => !f.showForAnotherPerson)
    .map((f) => pick(f.labelEn, f.labelAr));
  const docs = [...s.requiredDocuments]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((d) => pick(d.labelEn, d.labelAr));
  return { fields, docs };
}

export default async function GovernmentDocumentsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { services, live } = await getCatalog();

  const heroTitle = lang === "ar" ? "المستندات الحكومية" : "Government Documents";
  const heroSub = lang === "ar"
    ? "استخرج وسجّل وترجم وصادق على مستنداتك الرسمية بأسعار شفافة ومعلنة مسبقًا."
    : "Extract, register, translate and certify your official documents. See prices and processing times before you start.";

  return (
    <>
      <PageHero title={heroTitle} sub={heroSub} shot="catalog" locale={lang} app={t.app}>
        {!live && (
          <p role="status" className="mt-8 max-w-[60ch] rounded-btn border border-warning/60 bg-white px-4 py-3 text-sm text-warning">
            {t.services.staleNote}
          </p>
        )}
      </PageHero>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {t.services.docsTitle}
            </h2>
            <p className="mt-3 max-w-[52ch] text-ink-muted">{t.services.docsSub}</p>
          </div>

          <ServiceGrid
            cards={services.map((s): CardData => {
              const { fields, docs } = labels(s, lang);
              const displayName = serviceName(s, lang);
              const waText = lang === "ar"
                ? `أرغب في التسجيل في خدمة ${s.nameAr || displayName}`
                : `I would like to register for the service (${displayName})`;
              const whatsappContacts = [{
                href: `https://wa.me/${WHATSAPP_CONTACTS[0].digits}?text=${encodeURIComponent(waText)}`,
                label: lang === "ar" ? "تسجيل عبر الواتساب" : "Register via WhatsApp",
              }];
              return {
                id: s.type,
                name: displayName,
                price: money(s.servicePrice, lang),
                perCopyLabel: t.common.perCopy,
                timeLabel: t.common.processing,
                time: processingTime(s, lang),
                serviceHref: `/${lang}/services/${s.type}`,
                checkoutHref: `/${lang}/checkout?service=${s.type}`,
                orderLabel: lang === "ar" ? "تسجيل عبر الويبسايت" : "Register via Website",
                whatsappContacts,
                isBlocked: !!s.isBlocked,
                blockedLabel: t.checkout.rules.blocked,
                showLabel: t.services.showDetails,
                hideLabel: t.services.hideDetails,
                description: serviceDescription(s, lang),
                notices: serviceNotices(s, lang, t.checkout.rules),
                docs,
                docsLabel: t.services.requiredDocs,
                fields,
                fieldsLabel: t.services.requiredInfo,
              };
            })}
          />
        </div>
      </section>

      {/* BreadcrumbList structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: `https://inzerv.com/${lang}` },
              { "@type": "ListItem", position: 2, name: lang === "ar" ? "الخدمات" : "Services", item: `https://inzerv.com/${lang}/services` },
              { "@type": "ListItem", position: 3, name: heroTitle, item: `https://inzerv.com/${lang}/services/government-documents` },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      {/* Service structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: t.services.docsTitle,
            itemListElement: services.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Service",
                name: serviceName(s, lang),
                description: serviceDescription(s, lang),
                serviceType: "Government Document Processing",
                provider: { "@type": "Organization", name: "Inzerv", url: "https://inzerv.com" },
                areaServed: { "@type": "Country", name: "Egypt" },
                url: `https://inzerv.com/${lang}/checkout?service=${s.type}`,
                offers: {
                  "@type": "Offer",
                  priceCurrency: "EGP",
                  price: s.servicePrice,
                  availability: "https://schema.org/InStock",
                },
              },
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
