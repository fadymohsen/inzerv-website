import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import "./rides.css";
import { CityScene } from "./Fleet";
import { RideIcon } from "./RideIcon";
import { CarIcon, MapPinIcon, ShieldIcon } from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { models, notice } from "@/lib/ride";
import { trunk } from "@/lib/seat-plan";
import { getLimousineCategories } from "@/lib/limousine-catalog";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "limousine");
}

export default async function LimousinePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const d = getDictionary(lang).limousine;
  const categories = await getLimousineCategories();
  const noticeText = notice[lang];
  const bookHref = `/${lang}/limousine/request`;
  const bookLabel = lang === "ar" ? "اعرف السعر واحجز" : "Check price & book";
  const ar = lang === "ar";
  const stepIcons = [MapPinIcon, CarIcon, ShieldIcon];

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
            <nav id="ride-options" className="ride-options" aria-label={ar?"نوع الحجز":"Booking type"}>
              <Link href={bookHref}>
                <span><RideIcon name="route"/></span>
                <div><strong>{ar?"حجز رحلة":"Trip Booking"}</strong>
                  <p>{ar?"ذهاب فقط، أو ذهاب وعودة، أو ذهاب وعودة مع تنقلات داخل المدينة.":"One way, round trip, or round trip with rides around the city."}</p>
                </div>
                <b aria-hidden>{ar?"←":"→"}</b>
              </Link>
              <Link href={bookHref+"?mode=hourly"}>
                <span><RideIcon name="time"/></span>
                <div><strong>{ar?"سيارة بسائق بالساعة":"Hourly Chauffeur Service"}</strong>
                  <p>{ar?"سيارة خاصة بسائق تحت تصرفك للتنقل بين عدة وجهات داخل المدينة طوال مدة الحجز.":"A private car and driver at your disposal for multiple stops within the city throughout your booking."}</p>
                  <small>{ar?"القاهرة أو الإسكندرية · 8 أو 12 ساعة":"Cairo or Alexandria · 8 or 12 hours"}</small>
                </div>
                <b aria-hidden>{ar?"←":"→"}</b>
              </Link>
            </nav>
          </div>
          <CityScene />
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
            {categories.map((cat) => {
              const name = cat.id;
              const desc = models[cat.id][lang];
              const limit = trunk(cat.id,1,cat.bags);
              return (
                <li
                  key={cat.id}
                  className="ride-vehicle"
                >
                  <div className="ride-image">
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin or local category photo */}
                    <img
                      src={cat.image || `/fleet/${cat.id}.webp`}
                      alt={desc}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <h3 className="flex items-center gap-2 text-xl font-semibold text-navy"><CarIcon size={23} className="text-[#087679]" />{name}</h3>
                    <p className="text-sm font-medium text-[#07696c]">
                      {lang==="ar" ? `سعة الصندوق حتى ${limit.small} صغيرة أو ${limit.medium} متوسطة أو ${limit.large} كبيرة` : `Trunk capacity up to ${limit.small} small, ${limit.medium} medium or ${limit.large} large bags`}
                    </p>
                    {desc && (
                      <p className="text-sm leading-relaxed text-ink-muted">{desc}</p>
                    )}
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

          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-navy p-6 text-white lg:flex-row lg:items-center lg:p-9">
            <div>
              <h2 className="text-2xl font-semibold">{lang==="ar"?"عايز تعرف سعر رحلتك؟":"How much will your ride cost?"}</h2>
              <p className="mt-2 max-w-[52ch] leading-relaxed text-white/80">{lang==="ar"?"اختار نوع الحجز وأدخل التفاصيل عشان تعرف السعر قبل ما تبعت الطلب. مش محتاج تدفع دلوقتي.":"Choose a booking type and enter your details to see the fare before submitting. No payment needed now."}</p>
            </div>
            <nav aria-label={ar ? "اعرف السعر واحجز" : "Check fares and book"} className="grid w-full shrink-0 gap-3 sm:grid-cols-2 lg:w-auto">
              <ButtonLink href={bookHref} variant="primary" className="min-h-14 px-6 text-base">
                <CarIcon size={21} />{ar ? "حجز رحلة" : "Book a trip"}
              </ButtonLink>
              <Link href={bookHref + "?mode=hourly"} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-turquoise px-5 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <span className="size-5"><RideIcon name="time"/></span>
                {ar ? "سيارة بسائق بالساعة" : "Hourly chauffeur"}
              </Link>
            </nav>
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

      {/* ── Bottom CTA ── */}
      <section className="ride-end bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-20">
          <div>
            <p className="text-2xl font-semibold text-navy">
              {d.ctaTitle}
            </p>
            <p className="mt-2 max-w-[48ch] text-ink-muted">{d.ctaSub}</p>
          </div>
          <ButtonLink href="#ride-options" variant="primary" className="min-h-14 shrink-0 px-8 text-base">
            <CarIcon size={21} />{bookLabel}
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
                description: d.heroSub,
                serviceType: "Limousine transportation",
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
