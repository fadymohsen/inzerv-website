import type { Locale } from "@/lib/i18n";
import { MapPinIcon } from "@/components/Icons";

export function MapLink({ lat, lng, locale }: {
  lat: number;
  lng: number;
  locale: Locale;
}) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) return null;
  const query = encodeURIComponent(`${latitude},${longitude}`);
  return (
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${query}`}
      target="_blank"
      rel="noopener noreferrer"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-[#07696e] underline underline-offset-4"
    >
      <MapPinIcon size={16} />
      {locale === "ar" ? "فتح في خرائط Google" : "Open in Google Maps"}
    </a>
  );
}
