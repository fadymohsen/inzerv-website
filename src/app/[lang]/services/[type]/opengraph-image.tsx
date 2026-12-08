import { buildOgImage, ogSize, ogContentType } from "@/lib/og-image";
import { getCatalog } from "@/lib/catalog";
import { money } from "@/lib/dictionaries";
import { processingTime, serviceName, serviceDescription, firstSentence } from "@/lib/format";
import { hasLocale, type Locale } from "@/lib/i18n";

export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ lang: string; type: string }> }) {
  const { lang, type } = await params;
  const locale = hasLocale(lang) ? (lang as Locale) : "en";
  const { services } = await getCatalog();
  const s = services.find((sv) => sv.type === type);
  if (!s) return buildOgImage("Inzerv", "Egyptian Government Documents");

  const name = serviceName(s, locale);
  const desc = firstSentence(serviceDescription(s, locale));
  const price = money(s.servicePrice, locale);
  const time = processingTime(s, locale);
  const sub = locale === "ar"
    ? `يبدأ من ${price} · ${time}`
    : `From ${price} · ${time}`;

  return buildOgImage(name, `${desc} ${sub}`);
}
