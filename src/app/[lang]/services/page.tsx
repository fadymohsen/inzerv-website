import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/Button";
import { ServiceScene } from "./ServiceScene";
import { HeroWords } from "@/components/Motion";
import "./services-hero.css";
import { ArrowIcon, CarIcon, DocumentIcon, HeartIcon, HomeIcon } from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { ServiceInquiryForm } from "./ServiceInquiryForm";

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

const liveServices = {
  en: [
    {
      slug: "government-documents",
      name: "Government Documents",
      desc: "Extract, register, translate and certify your official Egyptian documents with transparent upfront pricing.",
      tag: "Available now",
      cta: "Browse documents",
      Icon: DocumentIcon,
    },
    {
      slug: "airport-limousine",
      name: "Airport Reception & Limousine",
      desc: "Airport pickups, drop-offs, within-city rides, and intercity trips across Egypt.",
      tag: "Available now",
      cta: "Explore rides",
      Icon: CarIcon,
    },
  ],
  ar: [
    {
      slug: "government-documents",
      name: "المستندات الحكومية",
      desc: "استخرج وسجّل وترجم وصادق على مستنداتك الرسمية المصرية بأسعار شفافة ومعلنة مسبقًا.",
      tag: "متاح الآن",
      cta: "تصفّح المستندات",
      Icon: DocumentIcon,
    },
    {
      slug: "airport-limousine",
      name: "الاستقبال المطاري والليموزين",
      desc: "استقبال المطار والتوصيل والرحلات داخل المدينة وبين المحافظات في جميع أنحاء مصر.",
      tag: "متاح الآن",
      cta: "استكشف الخدمة",
      Icon: CarIcon,
    },
  ],
} as const;

const categoryIcons = [HomeIcon, HeartIcon];

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const services = liveServices[lang];
  const hero = lang === "ar"
    ? { title: "خدماتك في مصر", accent: "من أي مكان", text: "اطلب أوراقك الرسمية أو احجز مشوارك من وإلى المطار. اختار خدمتك وراجع التفاصيل قبل التأكيد.", rides: "استكشف الليموزين" }
    : { title: "Egypt’s services,", accent: "wherever you are", text: "Request official documents or arrange an airport transfer in Egypt. Review the details before you confirm.", rides: "Explore rides" };

  return (
    <>
      <section className="services-hero">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <h1>
              <HeroWords text={hero.title} />
              <br />
              <span className="text-[#61e7de]"><HeroWords text={hero.accent} startDelay={180} /></span>
            </h1>
            <p className="fade-up">{hero.text}</p>
            <div className="service-shortcuts">
              {services.map(({ slug, Icon, cta }, i) => (
                <Link key={slug} href={`/${lang}/services/${slug}`}
                  className={buttonClass(i === 0 ? "primary" : "outline-light")}>
                  <Icon size={21} />
                  {i === 0 ? cta : hero.rides}
                </Link>
              ))}
            </div>
          </div>
          <ServiceScene />
        </div>
      </section>

      {/* Live services */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 lg:mb-14">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-3.5 py-1 text-xs font-semibold text-turquoise">
              <span className="size-2 rounded-full bg-turquoise" />
              {t.common.live}
            </span>
            <h2 className="mt-3 text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {lang === "ar" ? "الخدمات المتاحة الآن" : "Available now"}
            </h2>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2">
            {services.map(({ slug, name, desc, tag, cta, Icon }) => (
              <li key={slug}>
                <Link
                  href={`/${lang}/services/${slug}`}
                  className="group flex h-full flex-col gap-5 rounded-2xl border border-line bg-bg-light p-7 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-14 items-center justify-center rounded-xl bg-navy/8 text-navy transition-colors group-hover:bg-turquoise/15 group-hover:text-turquoise">
                      <Icon size={28} />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-turquoise/40 bg-turquoise/10 px-3 py-1 text-xs font-semibold text-turquoise">
                      <span className="size-1.5 rounded-full bg-turquoise" />
                      {tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <h3 className="text-xl font-semibold text-navy">{name}</h3>
                    <p className="text-sm leading-relaxed text-ink-muted">{desc}</p>
                  </div>
                  <span className={buttonClass("primary", "self-start")}>
                    {cta}
                    <ArrowIcon size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Coming soon */}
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

          <ul className="grid gap-4 sm:grid-cols-2">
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

      {/* Inquiry form */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-3xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {lang === "ar" ? "مش لاقي اللي تحتاجه؟" : "Don't see what you need?"}
            </h2>
            <p className="mt-3 text-ink-muted">
              {lang === "ar"
                ? "أخبرنا بما تبحث عنه وسنتواصل معك."
                : "Tell us what you're looking for. We'll get back to you."}
            </p>
          </div>
          <ServiceInquiryForm locale={lang} />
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
    </>
  );
}
