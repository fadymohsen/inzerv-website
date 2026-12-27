import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChangePassword } from "@/components/account/ChangePassword";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/password">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return pageMetadata(lang, "account/password");
}

export default async function PasswordPage({ params }: PageProps<"/[lang]/account/password">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <ChangePassword locale={lang} t={getDictionary(lang)} />;
}
