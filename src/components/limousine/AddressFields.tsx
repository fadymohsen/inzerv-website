import "./address.css";
import { Select } from "@/components/Select";
import { getRegions, getCities } from "@/lib/governorates";
import type { Locale } from "@/lib/i18n";

export const blankDetails = { street: "", building: "", governorate: "", city: "" };
export type Details = typeof blankDetails;
const regions = getRegions("EG");
const normalize = (s: string) => s.toLowerCase().replace(/محافظة|governorate|قسم|حي |[\p{M}\p{Cf}]/gu, "").replace(/[أإآ]/g, "ا").trim();

// Zone labels in the limousine catalog can cover several cities.
const zoneRegions: Record<string, string> = {
  "Greater Cairo": "Cairo",
  "North Coast & Alamein": "Matrouh",
  "Sharm El Sheikh": "South Sinai",
  "Hurghada & El Gouna": "Red Sea",
};

export function routeGovernorate(place?: { airport: boolean; en: string; ar: string }) {
  if (!place || place.airport) return "";
  const name = zoneRegions[place.en] ?? place.en;
  return regions.find(r => normalize(r.en) === normalize(name) || normalize(r.ar) === normalize(place.ar))?.en ?? "";
}

export function fromMap(parts: { types: string[]; text: string }[]): Details {
  const find = (type: string) => parts.find(p => p.types.includes(type))?.text ?? "";
  const matches = (label: string, item: { ar: string; en: string }) =>
    [item.ar, item.en].some(name => normalize(name) === normalize(label));
  const region = regions.find(r => parts.some(p =>
    p.types.includes("administrative_area_level_1") && matches(p.text, r)));
  const city = region?.cities?.find(c => parts.some(p =>
    p.types.some(type => /^(locality|sublocality|neighborhood|administrative_area_level_[23])/.test(type)) && matches(p.text, c)));
  return { street: find("route") || find("premise"), building: find("street_number"),
    governorate: region?.en ?? "", city: city?.en ?? "" };
}

export function addressLine(d: Details, lang: Locale) {
  const region = regions.find(r => r.en === d.governorate);
  const city = region?.cities?.find(c => c.en === d.city);
  return [[d.building.trim(), d.street.trim()].filter(Boolean).join(" "), city?.[lang], region?.[lang]]
    .filter(Boolean).join(lang === "ar" ? "، " : ", ");
}

export function AddressFields({ id, value, locale, onChange, fieldError, lockedGovernorate }: {
  lockedGovernorate?: string;
  fieldError?: (id: string) => string | undefined;
  id: string; value: Details; locale: Locale; onChange: (value: Details) => void;
}) {
  const streetError = fieldError?.(id);
  const ar = locale === "ar";
  const dir = ar ? "rtl" : "ltr";
  const cities = getCities("EG", value.governorate);
  const input = "w-full min-w-0 rounded-xl border border-[#baccd6] bg-[#f8fafc] px-3 text-start text-base font-normal text-navy min-h-12 focus:border-turquoise";
  return (
    <div dir={dir} className="ride-address grid min-w-0 grid-cols-2 gap-3 text-sm font-medium text-navy">
      {(["street", "building"] as const).map(k => (
        <label key={k} className="grid min-w-0 content-start gap-1.5">
          <span>{k === "street" ? (ar ? "اسم الشارع" : "Street name") : (ar ? "رقم المبنى" : "Building number")}
            {k === "street" && <span className="text-error"> *</span>}
          </span>
          <input id={k === "street" ? id : id+"-building"} className={input} dir={dir}
            aria-invalid={k === "street" && !!streetError}
            aria-describedby={k === "street" && streetError ? id + "-error" : undefined}
            maxLength={k === "street" ? 250 : 32} required={k === "street"}
            placeholder={k === "street" ? (ar ? "اسم الشارع أو معلم" : "Street or landmark") : (ar ? "مثال: ١٢ أ" : "e.g. 12A")}
            value={value[k]} onChange={e => onChange({ ...value, [k]: e.target.value })} />
          {k === "street" && streetError && <span className="rq-field-error" id={id + "-error"}>{streetError}</span>}
        </label>
      ))}
      {(["governorate", "city"] as const).map(k => {
        const error = fieldError?.(id + "-" + k);
        const gov = k === "governorate";
        const label = gov ? (ar ? "المحافظة" : "Governorate") : (ar ? "المدينة" : "City");
        return (
          <div className="grid min-w-0 content-start gap-1.5" key={k}>
            <label htmlFor={id+"-"+k}>{label}{!(gov && lockedGovernorate) && <span className="text-error"> *</span>}</label>
            {gov && lockedGovernorate ?
              <input id={id+"-"+k} readOnly className={input + " bg-slate-100"}
                value={regions.find(r => r.en === lockedGovernorate)?.[locale] ?? lockedGovernorate} /> :
            !gov && !value.governorate ?
              <button id={id+"-"+k} type="button" disabled className={input+" opacity-65"}>
                {ar ? "اختر المحافظة أولًا" : "Select governorate first"}
              </button> :
              <Select id={id+"-"+k} required searchable fitViewport
                aria-invalid={!!error} aria-describedby={error ? id + "-" + k + "-error" : undefined}
                placeholder={gov ? (ar ? "اختر المحافظة" : "Select governorate") : (ar ? "اختر المدينة" : "Select city")}
                searchPlaceholder={ar ? "ابحث بالاسم" : "Search by name"}
                options={(gov ? regions : cities).map(r => ({ label: r[locale], value: r.en }))}
                value={value[k]} onChange={v => onChange({ ...value, [k]: v,
                  city: gov ? (v === value.governorate ? value.city : "") : v })} />}
            {error && <span className="rq-field-error" id={id + "-" + k + "-error"}>{error}</span>}
          </div>
        );
      })}
    </div>
  );
}
