import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { ArrowIcon, DocumentIcon, GlobeIcon, PhoneIcon, WhatsAppIcon } from "@/components/Icons";
import { getCatalog } from "@/lib/catalog";
import { SUPPORT_PHONE_MOBILE, WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary, money } from "@/lib/dictionaries";
import { processingTime, serviceDescription, serviceName } from "@/lib/format";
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

  return pageMetadata(lang, "services/government-documents", { type, name: serviceName(s, lang) });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { lang, type } = await params;
  if (!hasLocale(lang)) notFound();
  const { services, extras } = await getCatalog();
  const s = services.find((sv) => sv.type === type);
  if (!s) notFound();

  const dict = getDictionary(lang);
  const name = serviceName(s, lang);
  const whatsappNumber = WHATSAPP_CONTACTS[0].digits;
  const whatsappLabel = lang === "ar" ? "واتساب" : "WhatsApp";
  const whatsappText = lang === "ar"
    ? `أرغب في التسجيل في خدمة ${s.nameAr || name}`
    : `I would like to register for the service (${name})`;
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;
  const webRegisterLabel = lang === "ar" ? "أونلاين" : "Online";
  const callLabel = lang === "ar" ? "اتصال" : "Call";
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
              <div className="mt-8 grid w-full grid-cols-3 gap-2 sm:gap-3">
                <ButtonLink href={`/${lang}/checkout?service=${type}`} className="min-h-14 w-full min-w-0 justify-center px-2 text-center text-xs sm:px-5 sm:text-base">
                  <GlobeIcon size={20} />
                  {webRegisterLabel}
                </ButtonLink>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={whatsappLabel}
                  className="inline-flex min-h-14 w-full min-w-0 items-center justify-center gap-1 rounded-btn border-2 border-[#25D366] bg-[#25D366] px-2 text-center text-xs font-semibold text-white transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#1fbd5b] sm:gap-2 sm:px-5 sm:text-base"
                >
                  <WhatsAppIcon size={20} />
                  {whatsappLabel}
                </a>
                <a
                  href={`tel:+2${SUPPORT_PHONE_MOBILE}`}
                  aria-label={`${callLabel} · +2${SUPPORT_PHONE_MOBILE}`}
                  className="inline-flex min-h-14 w-full min-w-0 items-center justify-center gap-1 rounded-btn border-2 border-navy bg-navy px-2 text-center text-xs font-semibold text-white transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#0b3b61] sm:gap-2 sm:px-5 sm:text-base"
                >
                  <PhoneIcon size={18} />
                  {callLabel}
                </a>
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
            <div className="grid w-full grid-cols-3 gap-2 sm:gap-3 lg:w-auto">
              <ButtonLink href={`/${lang}/checkout?service=${type}`} className="min-h-14 w-full min-w-0 justify-center px-2 text-center text-xs sm:px-5 sm:text-base">
                <GlobeIcon size={20} />
                {webRegisterLabel}
              </ButtonLink>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={whatsappLabel}
                className="inline-flex min-h-14 w-full min-w-0 items-center justify-center gap-1 rounded-btn border-2 border-[#25D366] bg-[#25D366] px-2 text-center text-xs font-semibold text-white transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#1fbd5b] sm:gap-2 sm:px-5 sm:text-base"
              >
                <WhatsAppIcon size={20} />
                {whatsappLabel}
              </a>
              <a
                href={`tel:+2${SUPPORT_PHONE_MOBILE}`}
                aria-label={`${callLabel} · +2${SUPPORT_PHONE_MOBILE}`}
                className="inline-flex min-h-14 w-full min-w-0 items-center justify-center gap-1 rounded-btn border-2 border-navy bg-navy px-2 text-center text-xs font-semibold text-white transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#0b3b61] sm:gap-2 sm:px-5 sm:text-base"
              >
                <PhoneIcon size={18} />
                {callLabel}
              </a>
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
