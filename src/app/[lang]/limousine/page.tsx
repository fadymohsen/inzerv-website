import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import "./rides.css";
import { AirportScene, Vehicle } from "./Fleet";
import { RideIcon } from "./RideIcon";
import { CarIcon, MapPinIcon, ShieldIcon } from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { getLimousineCategories } from "@/lib/limousine-catalog";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "limousine");
}

function PlaneIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2v0A1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}

function LuggageIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="7" width="12" height="13" rx="2" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      <path d="M6 13h12" />
    </svg>
  );
}

function UsersIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 21v-1a6 6 0 0 1 6-6h1" />
      <circle cx="17" cy="10" r="3" />
      <path d="M13 21v-1a6 6 0 0 1 6-6h2" />
    </svg>
  );
}

function CityIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="9" width="9" height="12" />
      <path d="M13 5h9v16H13V5z" />
      <path d="M5 9V6l5-3" />
      <path d="M6 13h2M6 17h2M15 9h2M15 13h2M15 17h2" />
    </svg>
  );
}

export default async function LimousinePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const d = getDictionary(lang).limousine;
  const { categories, illustrativeNoticeEn, illustrativeNoticeAr } = await getLimousineCategories();
  const noticeText =
    (lang === "ar" ? illustrativeNoticeAr : illustrativeNoticeEn) || d.galleryNotice;

  const bookHref = "https://wa.me/201070608705";
  const bookLabel = lang === "ar" ? "احجز عبر الواتساب" : "Book via WhatsApp";
  const WhatsAppIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
  const tripIcons = [<RideIcon key="in" name="arrival" />, <RideIcon key="out" name="departure" />, <CityIcon key="city" size={25} />, <RideIcon key="route" name="route" />];
  const stepIcons = [MapPinIcon, CarIcon, ShieldIcon];
  const features = ["terminal", "sign", "ticket", "time"] as const;

  return (
    <div className="rides">
      <section className="bg-navy text-white">
        <div className="ride-intro mx-auto grid max-w-7xl items-center px-5 lg:grid-cols-2 lg:gap-10 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#7be8e5]">
              <span className="size-2 rounded-full bg-turquoise ring-4 ring-turquoise/20" />
              {d.liveBadge}
            </span>
            <h1>
              {d.heroTitle.split("\n").map((line) => <span key={line}>{line}</span>)}
            </h1>
            <p className="mt-5 max-w-[48ch] leading-relaxed text-white/85 sm:text-lg">{d.heroSub}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <ButtonLink href={bookHref} target="_blank" rel="noopener noreferrer" className="min-h-14 flex-1 sm:flex-none">
                <WhatsAppIcon />{bookLabel}
              </ButtonLink>
              <ButtonLink href="#fleet" variant="outline-light" className="min-h-14 flex-1 sm:flex-none">
                <CarIcon size={21} />{d.galleryTitle}
              </ButtonLink>
            </div>
          </div>
          <AirportScene />
        </div>
      </section>

      {/* ── Trip Types ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[48ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.tripTypesTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.tripTypesSub}</p>
          </div>
          <ul className="ride-trips grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.tripTypes.map((trip, i) => (
                <li
                  key={i}
                  className="ride-trip"
                >
                  <span className="ride-icon">
                    {tripIcons[i]}
                  </span>
                  <div>
                    <p className="font-semibold text-navy">{trip.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {trip.text}
                    </p>
                  </div>
                </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Informational Vehicle-Category Gallery (NO selection allowed) ── */}
      <section id="fleet" className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[56ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.galleryTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.gallerySub}</p>
          </div>

          <ul className="ride-gallery grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, index) => {
              const name = lang === "ar" ? cat.nameAr : cat.nameEn;
              const desc = (lang === "ar" ? cat.descriptionAr : cat.descriptionEn) ?? "";
              const paxText = d.upToPax.replace("{n}", String(cat.maxPassengers));
              const bagsText = d.bagsCapacity
                .replace("{l}", String(cat.maxLargeBags))
                .replace("{s}", String(cat.maxSmallBags));

              return (
                <li
                  key={cat.id}
                  className="ride-vehicle"
                >
                  <div className="ride-image">
                    {cat.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- external admin-managed vehicle category photo
                      <img
                        src={cat.imageUrl}
                        alt={name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Vehicle name={cat.nameEn} id={`fleet-paint-${index}`} />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <h3 className="flex items-center gap-2 text-xl font-semibold text-navy"><CarIcon size={23} className="text-[#087679]" />{name}</h3>
                    {desc && (
                      <p className="text-sm leading-relaxed text-ink-muted">{desc}</p>
                    )}
                    <div className="ride-capacity mt-auto flex flex-col gap-2 pt-3">
                      <div className="flex items-center gap-2 text-sm text-ink-muted">
                        <UsersIcon size={15} />
                        <span className="tabular">{paxText}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-ink-muted">
                        <LuggageIcon size={15} />
                        <span className="tabular">{bagsText}</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Mandatory illustrative notice */}
          <div className="mt-7 flex items-start gap-3 rounded-2xl bg-[#dcf3f1] p-5 text-sm leading-relaxed text-navy">
            <span className="shrink-0"><RideIcon name="info" /></span>
            <p><strong>{d.galleryNoticeLabel}</strong> {noticeText}</p>
          </div>

          {/* Single primary CTA under gallery */}
          <div className="mt-8 flex justify-center">
            <ButtonLink href={bookHref} variant="primary" target="_blank" rel="noopener noreferrer" className="min-h-14 px-10 text-base">
              <WhatsAppIcon />{bookLabel}
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -start-[12rem] top-1/2 w-[50rem] -translate-y-1/2 opacity-40"
        >
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[46ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.howTitle}
            </h2>
            <p className="mt-3 text-white/70">{d.howSub}</p>
          </div>
          <ol className="ride-steps grid gap-5 md:grid-cols-3">
            {d.stepsOverview.map((step, i) => {
              const Icon = stepIcons[i];
              return (
              <li
                key={i}
                className="relative flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between"><span className="ride-icon"><Icon size={25} /></span><span className="text-4xl font-semibold tabular-nums text-white/50">
                  {String(i + 1).padStart(2, "0")}
                </span></div>
                <div>
                  <p className="font-semibold text-white">{step.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">
                    {step.text}
                  </p>
                </div>
              </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ── Airport Reception Features ── */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[48ch] lg:mb-14">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-4 py-1.5 text-sm font-medium text-[#07696c]">
              <PlaneIcon size={14} />
              {lang === "ar" ? "خاص بالمطار" : "Airport specific"}
            </span>
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.airportTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.airportSub}</p>
          </div>
          <ul className="ride-features grid gap-5 sm:grid-cols-2">
            {d.airportFeatures.map((feature, i) => (
              <li
                key={i}
                className="flex gap-4 rounded-2xl border border-line bg-white p-6"
              >
                <span className="ride-icon">
                  <RideIcon name={features[i]} />
                </span>
                <div>
                  <p className="font-semibold text-navy">{feature.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {feature.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="ride-end bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-20">
          <div>
            <p className="text-2xl font-semibold text-navy">
              {d.ctaTitle}
            </p>
            <p className="mt-2 max-w-[48ch] text-ink-muted">{d.ctaSub}</p>
          </div>
          <ButtonLink href={bookHref} variant="primary" target="_blank" rel="noopener noreferrer" className="min-h-14 shrink-0 px-8 text-base">
            <WhatsAppIcon />{bookLabel}
          </ButtonLink>
        </div>
      </section>

      {/* Structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: d.breadcrumbHome,
                    item: `https://inzerv.com/${lang}`,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: d.breadcrumbLabel,
                    item: `https://inzerv.com/${lang}/limousine`,
                  },
                ],
              },
              {
                "@type": "Service",
                name: d.breadcrumbLabel,
                description: d.metaDesc,
                serviceType: "Limousine and Airport Transportation",
                provider: {
                  "@type": "Organization",
                  name: "Inzerv",
                  url: "https://inzerv.com",
                },
                areaServed: { "@type": "Country", name: "Egypt" },
                url: `https://inzerv.com/${lang}/limousine`,
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
