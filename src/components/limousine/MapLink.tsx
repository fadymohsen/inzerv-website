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
  const links = [
    { name: locale === "ar" ? "خرائط Google" : "Google Maps", url: `https://www.google.com/maps/search/?api=1&query=${query}` },
    { name: locale === "ar" ? "خرائط Apple" : "Apple Maps", url: `https://maps.apple.com/?q=${query}` },
  ];
  return (
    <span dir={locale === "ar" ? "rtl" : "ltr"} className="inline-flex flex-wrap gap-x-4">
      {links.map(({ name, url }) => (
        <a
          key={name}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-[#07696e] underline underline-offset-4"
        >
          <MapPinIcon size={16} />
          {name}
        </a>
      ))}
    </span>
  );
}
