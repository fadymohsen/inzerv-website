import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/page-metadata";
import { ServiceArtwork } from "@/components/ServiceArtwork";
import { ArrowIcon } from "@/components/Icons";
import { buttonClass } from "@/components/Button";
import { Assistance } from "./Assistance";
import "./airport.css";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  if (hasLocale(lang)) return pageMetadata(lang, "airport");
}

export default async function AirportPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const ar = lang === "ar";
  return (
    <>
      <section className="air-intro text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-12 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="fade-up">
            <p className="mb-4 font-semibold text-[#7eece1]">
              {ar ? "خدمات المطار • إنزيرف" : "Inzerv • Airport Meet & Assist"}
            </p>
            <h1 className="text-4xl font-semibold leading-tight sm:text-6xl rtl:leading-snug">
              {ar ? "مرافق معك" : "A helping hand"}
              <br />
              <span className="text-[#70e7dc]">
                {ar ? "داخل المطار" : "inside the terminal"}
              </span>
            </h1>
            <p className="my-6 max-w-lg text-lg leading-relaxed text-white/85">
              {ar
                ? "حدّد موعد رحلتك وعدد المسافرين. هنراجع معك نقطة اللقاء وخطوات المرافقة وتكلفة الخدمة لكل مسافر."
                : "Tell us when you fly and how many people are travelling. We’ll check the meeting point, escort coverage and price per traveller for your flight."}
            </p>
            <a className={buttonClass("primary")} href="#assistance">
              {ar ? "اختر نوع المساعدة" : "Choose assistance"}
              <ArrowIcon size={18} />
            </a>
          </div>
          <div className="air-window">
            <ServiceArtwork airport />
          </div>
        </div>
      </section>
      <Assistance lang={lang} />
    </>
  );
}
