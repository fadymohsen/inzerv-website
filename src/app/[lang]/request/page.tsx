import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnonStrip } from "@/components/auth/AnonStrip";
import { ArrowIcon } from "@/components/Icons";
import { ServiceArtwork } from "@/components/ServiceArtwork";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import "./request.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/request">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "request");
}

export default async function RequestPage({ params }: PageProps<"/[lang]/request">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const ar = lang === "ar";
  const choices = [
    {
      path: "services/government-documents",
      title: ar ? "الخدمات الحكومية" : "Government services",
      detail: ar ? "اختار مستندك وراجع الأوراق المطلوبة والتكلفة ومدة التنفيذ." : "Choose a document and check requirements, fees and processing times.",
      action: ar ? "اختار المستند" : "Choose a document",
      airport: false,
    },
    {
      path: "limousine/request",
      title: ar ? "الليموزين" : "Limousine",
      detail: ar ? "حدّد مكان وموعد الاستقبال، واختار السيارة المناسبة لرحلتك." : "Set your pickup location and time, then choose a car for your trip.",
      action: ar ? "احجز رحلتك" : "Book a ride",
      airport: false,
    },
    {
      path: "airport",
      title: ar ? "المساعدة في المطار" : "Airport Meet & Assist",
      detail: ar ? "استكشف خدمات الاستقبال والمرافقة داخل صالة الوصول أو المغادرة." : "Explore assistance in the arrivals or departures terminal.",
      action: ar ? "استكشف الخدمات" : "Explore services",
      airport: true,
    },
  ];

  return (
    <section className="request-hub">
      <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <header className="text-center text-white">
          <p className="request-kicker">{ar ? "طلب جديد" : "New request"}</p>
          <h1 className="mt-3 text-3xl font-semibold leading-snug sm:text-5xl">
            {ar ? "محتاج إيه النهارده؟" : "What do you need today?"}
          </h1>
        </header>
        <div className="mt-7 grid gap-5 md:mt-10 lg:grid-cols-3">
          {choices.map(({ path, title, detail, action, airport }) => (
            <Link key={path} href={`/${lang}/${path}`} className="request-option">
              <div className={path !== "services/government-documents" ? "request-scene ride" : "request-scene papers"}>
                <ServiceArtwork airport={airport} ride={path === "limousine/request"} />
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-6">
                <h2 className="text-xl font-semibold leading-snug lg:text-2xl">{title}</h2>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-ink-muted lg:mb-6 lg:text-base">{detail}</p>
                <span className="request-action">{action}<ArrowIcon size={20} /></span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-ink-muted">
          {ar ? "عندك طلب سابق؟" : "Already submitted a request?"}
          <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#07686d] hover:underline" href={`/${lang}/account/requests`}>
            {ar ? "تابع طلباتك" : "Track your requests"} <ArrowIcon size={16} />
          </Link>
        </div>
        <AnonStrip lang={lang} text={t.request.anonText} signIn={t.nav.signIn} create={t.nav.createAccount} />
      </div>
    </section>
  );
}
