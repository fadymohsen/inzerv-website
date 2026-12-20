import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { ArrowIcon, CarIcon, DocumentIcon, HeartIcon, HomeIcon } from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { ServiceGrid, type CardData } from "@/components/ServiceGrid";
import { getCatalog, getLimousineCategories } from "@/lib/catalog";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary, fmt, money } from "@/lib/dictionaries";
import { serviceNotices } from "@/lib/service-rules";
import { processingTime, serviceDescription, serviceName } from "@/lib/format";
import { hasLocale } from "@/lib/i18n";
import type { GovService, LimousineCategory } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.services.metaTitle,
    description: t.meta.pages.services,
    alternates: {
      canonical: `https://inzerv.com/${lang}/services`,
      languages: {
        en: "https://inzerv.com/en/services",
        ar: "https://inzerv.com/ar/services",
        "ar-EG": "https://inzerv.com/ar/services",
        "ar-SA": "https://inzerv.com/ar/services",
        "ar-AE": "https://inzerv.com/ar/services",
        "ar-KW": "https://inzerv.com/ar/services",
        "x-default": "https://inzerv.com/en/services",
      },
    },
    openGraph: {
      title: t.services.metaTitle,
      description: t.meta.pages.services,
      url: `https://inzerv.com/${lang}/services`,
    },
  };
}

const categoryIcons = [HomeIcon, HeartIcon];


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

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { services, extras, live } = await getCatalog();
  const limousineCategories = await getLimousineCategories();

  return (
    <>
      <PageHero title={t.services.title} sub={t.services.sub} shot="catalog" locale={lang} app={t.app}>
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


      {/* Limousine & Transportation — live section */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:mb-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-4 py-1.5 text-sm font-medium text-turquoise">
                <span className="size-2 animate-pulse rounded-full bg-turquoise" />
                {t.common.live}
              </span>
              <h2 className="mt-4 text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
                {t.services.limousineTitle}
              </h2>
              <p className="mt-3 max-w-[52ch] text-ink-muted">{t.services.limousineSub}</p>
            </div>
            <a
              href={`/${lang}/limousine`}
              className="inline-flex shrink-0 items-center gap-2 font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-8"
            >
              {t.services.limousineLearnMore}
              <ArrowIcon size={18} />
            </a>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {limousineCategories.slice(0, 3).map((c: LimousineCategory) => (
              <li key={c.slug} className="flex flex-col gap-4 rounded-2xl border border-navy/10 bg-white p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-turquoise/15 text-turquoise">
                  <CarIcon size={22} />
                </span>
                <div>
                  <p className="font-semibold leading-snug">{lang === "ar" ? c.nameAr : c.nameEn}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    {lang === "ar" ? (c.useCaseAr ?? c.descriptionAr) : (c.useCaseEn ?? c.descriptionEn)}
                  </p>
                </div>
                <p className="text-xs text-ink-muted">
                  {fmt(t.limousine.passengerLabel, { n: c.maxPassengers })}
                  {" · "}
                  {fmt(t.limousine.largeBagLabel, { n: c.maxLargeBags })}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex justify-start">
            <a
              href={`/${lang}/limousine`}
              className="inline-flex min-h-12 items-center gap-2 rounded-btn border border-navy/20 px-6 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
            >
              {t.services.limousineLearnMore}
              <ArrowIcon size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="pointer-events-none absolute -end-[18rem] top-1/2 w-[56rem] -translate-y-1/2 opacity-60">
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 lg:mb-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-4 py-1.5 text-sm font-medium text-turquoise">
              <span className="size-2 animate-pulse rounded-full bg-turquoise" />
              {t.common.comingSoon}
            </span>
            <h2 className="mt-4 max-w-[16ch] text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {t.services.comingTitle}
            </h2>
            <p className="mt-3 max-w-[42ch] text-white/70">{t.services.comingSub}</p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.services.categories.map((c, i) => {
              const Icon = categoryIcons[i] ?? DocumentIcon;
              return (
                <li
                  key={c.name}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-turquoise/15 text-turquoise">
                    <Icon size={24} />
                  </span>
                  <div>
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/60">{c.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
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
              { "@type": "ListItem", position: 2, name: t.services.title, item: `https://inzerv.com/${lang}/services` },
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

