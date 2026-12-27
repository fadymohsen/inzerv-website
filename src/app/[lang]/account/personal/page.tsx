import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PersonalInfo } from "@/components/account/PersonalInfo";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/personal">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "account/personal");
}

export default async function PersonalPage({ params }: PageProps<"/[lang]/account/personal">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <PersonalInfo locale={lang} t={getDictionary(lang)} />;
}
