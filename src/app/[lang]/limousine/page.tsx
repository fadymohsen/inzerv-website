import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import {
  CarIcon,
  PlaneIcon,
  MapPinIcon,
  ArrowIcon,
  UsersIcon,
  BriefcaseIcon,
} from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { getDictionary, fmt } from "@/lib/dictionaries";
import { getLimousineCategories } from "@/lib/catalog";
import { hasLocale } from "@/lib/i18n";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import type { LimousineCategory } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/limousine">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.limousine.metaTitle,
    description: t.limousine.metaDescription,
    alternates: {
      canonical: `https://inzerv.com/${lang}/limousine`,
      languages: {
        en: "https://inzerv.com/en/limousine",
        ar: "https://inzerv.com/ar/limousine",
        "x-default": "https://inzerv.com/en/limousine",
      },
    },
    openGraph: {
      title: t.limousine.metaTitle,
      description: t.limousine.metaDescription,
      url: `https://inzerv.com/${lang}/limousine`,
    },
  };
}

const tripIcons = [PlaneIcon, CarIcon, MapPinIcon, ArrowIcon];

function categoryName(c: LimousineCategory, lang: "en" | "ar") {
  return lang === "ar" ? c.nameAr : c.nameEn;
}
function categoryDescription(c: LimousineCategory, lang: "en" | "ar") {
  return lang === "ar" ? c.descriptionAr : c.descriptionEn;
}
function categoryUseCase(c: LimousineCategory, lang: "en" | "ar") {
  return lang === "ar" ? c.useCaseAr : c.useCaseEn;
}

export default async function LimousinePage({ params }: PageProps<"/[lang]/limousine">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const categories = await getLimousineCategories();

  const waText =
    lang === "ar"
      ? "أرغب في حجز خدمة الليموزين / استقبال المطار"
      : "I would like to book the limousine / airport reception service";
  const waHref = `https://wa.me/${WHATSAPP_CONTACTS[0].digits}?text=${encodeURIComponent(waText)}`;

  return (
    <>
      {/* Hero */}
      <PageHero
        title={`${t.limousine.heroTitle} ${t.limousine.heroTitleAccent}`}
        sub={t.limousine.heroSub}
        shot="home"
        locale={lang}
        app={t.app}
      >
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex min-h-14 items-center gap-2 rounded-btn bg-turquoise px-8 text-base font-semibold text-navy transition-opacity hover:opacity-90"
        >
          {t.limousine.heroCta}
          <ArrowIcon size={20} />
        </a>
      </PageHero>

      {/* Trip types */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
            {t.limousine.tripTypesTitle}
          </h2>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.limousine.tripTypes.map((trip, i) => {
              const Icon = tripIcons[i] ?? CarIcon;
              return (
                <li
                  key={trip.name}
                  className="flex flex-col gap-4 rounded-2xl border border-navy/10 bg-bg-light p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-turquoise/15 text-turquoise">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="font-semibold leading-snug">{trip.name}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{trip.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Vehicle category gallery */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {t.limousine.galleryTitle}
            </h2>
            <p className="mt-3 max-w-[52ch] text-ink-muted">{t.limousine.gallerySub}</p>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li
                key={c.slug}
                className="flex flex-col gap-5 rounded-2xl border border-navy/10 bg-white p-6"
              >
                {/* Image placeholder / vehicle icon */}
                <div className="flex h-36 items-center justify-center rounded-xl bg-navy/5">
                  {c.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.imageUrl}
                      alt={categoryName(c, lang)}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <CarIcon size={48} className="text-navy/25" />
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-semibold leading-snug tracking-[-0.01em]">
                    {categoryName(c, lang)}
                  </h3>
                  {categoryDescription(c, lang) && (
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {categoryDescription(c, lang)}
                    </p>
                  )}
                </div>

                {/* Capacity badges */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-medium">
                    <UsersIcon size={12} />
                    {fmt(t.limousine.passengerLabel, { n: c.maxPassengers })}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-medium">
                    <BriefcaseIcon size={12} />
                    {fmt(t.limousine.largeBagLabel, { n: c.maxLargeBags })}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-medium">
                    <BriefcaseIcon size={12} />
                    {fmt(t.limousine.smallBagLabel, { n: c.maxSmallBags })}
                  </span>
                </div>

                {categoryUseCase(c, lang) && (
                  <p className="text-xs text-ink-muted">{categoryUseCase(c, lang)}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Airport notice */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <div className="flex items-start gap-4 rounded-2xl border border-turquoise/40 bg-turquoise/8 p-5 sm:p-6">
            <PlaneIcon size={22} className="mt-0.5 shrink-0 text-turquoise" />
            <p className="text-sm leading-relaxed text-navy">{t.limousine.airportNotice}</p>
          </div>
        </div>
      </section>

      {/* Book CTA */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="pointer-events-none absolute -end-[18rem] top-1/2 w-[56rem] -translate-y-1/2 opacity-60">
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <h2 className="max-w-[22ch] text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
            {t.limousine.bookTitle}
          </h2>
          <p className="mt-4 max-w-[46ch] text-white/70">{t.limousine.bookSub}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center gap-2 rounded-btn bg-turquoise px-8 text-base font-semibold text-navy transition-opacity hover:opacity-90"
            >
              {t.limousine.bookCta}
              <ArrowIcon size={20} />
            </a>
            <p className="text-sm text-white/50">{t.limousine.bookNote}</p>
          </div>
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
              { "@type": "ListItem", position: 3, name: t.limousine.metaTitle, item: `https://inzerv.com/${lang}/limousine` },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
