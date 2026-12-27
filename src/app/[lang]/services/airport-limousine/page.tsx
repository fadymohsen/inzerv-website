import { redirect } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ lang: string }> };

export default async function AirportLimousinePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(`/${lang}/limousine`);
}
