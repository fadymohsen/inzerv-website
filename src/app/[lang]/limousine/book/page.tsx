import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LimousineBookingFlow } from "@/components/limousine/LimousineBookingFlow";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "limousine/book");
}

export default async function LimousineBookPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <section className="bg-bg-light">
      <LimousineBookingFlow locale={lang} t={dict.limousine} />
    </section>
  );
}
