import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/page-metadata";
import { getDictionary } from "@/lib/dictionaries";
import RideRequest from "./RideRequest";
import "./request.css";
type Props = PageProps<"/[lang]/limousine/request">;
export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "limousine/request") : {};
}
export default async function Request({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <Suspense><RideRequest lang={lang} wizard={getDictionary(lang).limousine.wizard} /></Suspense>
  );
}
