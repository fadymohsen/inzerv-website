import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { ArrowIcon, DocumentIcon } from "@/components/Icons";
import { getCatalog } from "@/lib/catalog";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary, money } from "@/lib/dictionaries";
import { firstSentence, processingTime, serviceDescription, serviceName } from "@/lib/format";
import { hasLocale } from "@/lib/i18n";
import { serviceNotices } from "@/lib/service-rules";

type ServicePageProps = { params: Promise<{ lang: string; type: string }> };

export async function generateStaticParams() {
  const { services } = await getCatalog();
  return services.flatMap((s) => [
    { lang: "en", type: s.type },
    { lang: "ar", type: s.type },
  ]);
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { lang, type } = await params;
  if (!hasLocale(lang)) return {};
  const { services } = await getCatalog();
  const s = services.find((sv) => sv.type === type);
  if (!s) return {};

  const name = serviceName(s, lang);
  const desc = firstSentence(serviceDescription(s, lang));
  const time = processingTime(s, lang);
  const price = money(s.servicePrice, lang);

  const titleEn = `${s.nameEn} | Egyptian Government Documents — Inzerv`;
  const titleAr = `${s.nameAr} | مستندات حكومية مصرية — إنزيرف`;
  const descEn = `Order your Egyptian ${s.nameEn.toLowerCase()} online. ${desc} Starts at ${price} · ${time} · Delivered in Egypt and 30+ countries.`;
  const descAr = `اطلب ${s.nameAr} أونلاين. ${desc} يبدأ من ${price} · ${time} · توصيل لمصر وأكثر من ٣٠ دولة.`;

  const pageTitle = lang === "ar" ? titleAr : titleEn;
  const pageDesc = lang === "ar" ? descAr : descEn;

  return {
    title: pageTitle,
    description: pageDesc,
    alternates: {
      canonical: `https://inzerv.com/${lang}/services/${type}`,
      languages: {
        en: `https://inzerv.com/en/services/${type}`,
        ar: `https://inzerv.com/ar/services/${type}`,
        "ar-EG": `https://inzerv.com/ar/services/${type}`,
        "ar-SA": `https://inzerv.com/ar/services/${type}`,
        "ar-AE": `https://inzerv.com/ar/services/${type}`,
        "ar-KW": `https://inzerv.com/ar/services/${type}`,
        "x-default": `https://inzerv.com/en/services/${type}`,
      },
    },
    openGraph: {
      title: pageTitle,
      description: pageDesc,
      url: `https://inzerv.com/${lang}/services/${type}`,
      locale: lang === "ar" ? "ar_EG" : "en_US",
      alternateLocale: lang === "ar" ? ["en_US"] : ["ar_EG"],
    },
    twitter: {
      card: "summary_large_image",
      site: "@inzervcom",
      title: pageTitle,
      description: pageDesc,
    },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { lang, type } = await params;
  if (!hasLocale(lang)) notFound();
  const { services, extras } = await getCatalog();
  const s = services.find((sv) => sv.type === type);
  if (!s) notFound();

  const dict = getDictionary(lang);
  const name = serviceName(s, lang);
  const waText = lang === "ar"
    ? `أرغب في التسجيل في الخدمة (${s.nameAr || name})`
    : `I would like to register for the service (${name})`;
  const whatsappContacts = WHATSAPP_CONTACTS.map(({ digits, name: contactName }) => ({
    href: `https://wa.me/${digits}?text=${encodeURIComponent(waText)}`,
    label: lang === "ar" ? `واتساب · ${contactName}` : `WhatsApp · ${contactName}`,
  }));
  const webRegisterLabel = lang === "ar" ? "تسجيل عبر الويبسايت" : "Register via Website";
  const description = serviceDescription(s, lang);
  const time = processingTime(s, lang);
  const price = money(s.servicePrice, lang);
  const notices = serviceNotices(s, lang, dict.checkout.rules);

  const sortedDocs = [...s.requiredDocuments].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedFields = [...s.fields]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((f) => !f.showForAnotherPerson);

  const homeLabel = lang === "ar" ? "الرئيسية" : "Home";
  const servicesLabel = lang === "ar" ? "الخدمات" : "Services";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: homeLabel, item: `https://inzerv.com/${lang}` },
          { "@type": "ListItem", position: 2, name: servicesLabel, item: `https://inzerv.com/${lang}/services` },
          { "@type": "ListItem", position: 3, name, item: `https://inzerv.com/${lang}/services/${type}` },
        ],
      },
      {
        "@type": "Service",
        name,
        description,
        serviceType: "Government Document Processing",
        provider: { "@type": "Organization", name: "Inzerv", url: "https://inzerv.com" },
        areaServed: [
          { "@type": "Country", name: "Egypt" },
          { "@type": "Country", name: "Saudi Arabia" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "Kuwait" },
        ],
        url: `https://inzerv.com/${lang}/services/${type}`,
        offers: {
          "@type": "Offer",
          priceCurrency: "EGP",
          price: s.servicePrice,
          availability: s.isBlocked
            ? "https://schema.org/OutOfStock"
            : "https://schema.org/InStock",
          validFrom: "2026-01-01",
        },
        ...(s.estimatedProcessingTime
          ? { deliveryLeadTime: { "@type": "QuantitativeValue", description: s.estimatedProcessingTime } }
          : {}),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="border-b border-line bg-bg-light">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-5 py-3 text-sm text-ink-muted lg:px-8">
          <Link href={`/${lang}`} className="hover:text-navy">{homeLabel}</Link>
          <span aria-hidden>/</span>
          <Link href={`/${lang}/services`} className="hover:text-navy">{servicesLabel}</Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-navy">{name}</span>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] rtl:leading-[1.3]">
              {name}
            </h1>
            {description && (
              <p className="mt-5 text-lg leading-relaxed text-ink-muted">{description}</p>
            )}

            <dl className="mt-8 flex flex-wrap gap-4">
              <div className="rounded-xl border border-line bg-bg-light px-5 py-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  {lang === "ar" ? "السعر" : "Price"}
                </dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums text-navy">
                  {price}
                  <span className="ms-1 text-sm font-normal text-ink-muted">{dict.common.perCopy}</span>
                </dd>
              </div>
              {time && (
                <div className="rounded-xl border border-line bg-bg-light px-5 py-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                    {lang === "ar" ? "وقت المعالجة" : "Processing Time"}
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold text-navy">{time}</dd>
                </div>
              )}
            </dl>

            {!s.isBlocked && (
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={`/${lang}/checkout?service=${type}`} className="min-h-14 px-8 text-base">
                  {webRegisterLabel}
                  <ArrowIcon size={20} />
                </ButtonLink>
                {whatsappContacts.map((c) => (
                  <a
                    key={c.href}
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-14 items-center justify-center gap-2 rounded-btn border-2 border-[#25D366] bg-[#25D366] px-8 text-base font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    {c.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Details */}
      {(sortedDocs.length > 0 || sortedFields.length > 0 || notices.length > 0) && (
        <section className="bg-bg-light">
          <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              {sortedDocs.length > 0 && (
                <div>
                  <h2 className="mb-6 text-xl font-semibold tracking-tight">
                    {dict.services.requiredDocs}
                  </h2>
                  <ul className="flex flex-col gap-3">
                    {sortedDocs.map((doc) => (
                      <li key={doc.id} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy">
                          <DocumentIcon size={16} />
                        </span>
                        <div>
                          <p className="font-medium leading-snug">
                            {lang === "ar" ? doc.labelAr : doc.labelEn}
                          </p>
                          {!doc.isRequired && (
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {lang === "ar" ? "اختياري" : "Optional"}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {sortedFields.length > 0 && (
                <div>
                  <h2 className="mb-6 text-xl font-semibold tracking-tight">
                    {dict.services.requiredInfo}
                  </h2>
                  <ul className="flex flex-col gap-3">
                    {sortedFields.map((field) => (
                      <li key={field.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-4">
                        <span className="flex size-2 shrink-0 rounded-full bg-turquoise" />
                        <p className="font-medium">
                          {lang === "ar" ? field.labelAr : field.labelEn}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {notices.length > 0 && (
              <div className="mt-10 flex flex-col gap-3">
                {notices.map((notice, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-warning/40 bg-warning/5 px-5 py-4 text-sm leading-relaxed text-warning"
                  >
                    {notice}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* CTA */}
      {!s.isBlocked && (
        <section className="border-t border-line bg-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-16">
            <div>
              <p className="text-2xl font-semibold tracking-tight">{name}</p>
              <p className="mt-1 text-ink-muted">
                {lang === "ar"
                  ? `ابدأ طلبك الآن · ${price} ${dict.common.perCopy}`
                  : `Start your order now · ${price} ${dict.common.perCopy}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/${lang}/checkout?service=${type}`} className="min-h-14 px-8 text-base">
                {webRegisterLabel}
                <ArrowIcon size={20} />
              </ButtonLink>
              {whatsappContacts.map((c) => (
                <a
                  key={c.href}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-btn border-2 border-[#25D366] bg-[#25D366] px-8 text-base font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  {c.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Back link */}
      <div className="border-t border-line bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
          <Link
            href={`/${lang}/services`}
            className="inline-flex items-center gap-2 text-sm font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-4 hover:decoration-turquoise/70 rtl:flex-row-reverse"
          >
            <ArrowIcon size={16} className="rtl:rotate-180" />
            {lang === "ar" ? "عرض كل الخدمات" : "View all services"}
          </Link>
        </div>
      </div>
    </>
  );
}
