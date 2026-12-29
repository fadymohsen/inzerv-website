export function egyptTime(local: string) {
  const utc = Date.parse(local + "Z");
  const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return [2, 3]
    .map((offset) => utc - offset * 3600000)
    .find((ms) => format.format(ms).replace(" ", "T") === local);
}

export type Airport = {
  code: string;
  ar: string;
  en: string;
  terminals: string[];
};
export type Offer = {
  id: string;
  terminal: string;
  ar: string;
  en: string;
  startAr: string;
  startEn: string;
  endAr: string;
  endEn: string;
  detailsAr: string;
  detailsEn: string;
  termsAr: string;
  termsEn: string;
  rates: number[];
  porter: number | null;
  lounge: number | null;
  mobility: boolean;
  companions: boolean;
  total: number;
};
export function eligible(time: string, now: number) {
  const instant = egyptTime(time);
  return instant !== undefined && instant - now >= 86_400_000;
}
