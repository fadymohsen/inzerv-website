export type Car = {
  id: "SEDAN" | "SUV" | "HIACE";
  seats: number;
  bags: number;
  image: string;
  active: boolean;
};
export type Label = { id: string; en: string; ar: string };
export type Config = {
  estimated?: boolean;
  revision: number;
  leadMinutes: number;
  places: (Label & { airport: boolean })[];
  extras: (Label & { price: number })[];
  cars: Car[];
  routes: { from: string; to: string; car: Car["id"] }[];
};
export const models = {
  SEDAN: { ar: "سيدان", en: "Sedan" },
  SUV: { ar: "ميتسوبيشي إكسباندر", en: "Mitsubishi Xpander" },
  HIACE: { ar: "تويوتا هاي أس الشكل الجديد", en: "Toyota Hiace · New model" },
};
export const notice = {
  ar: "الصور المعروضة استرشادية، والحجز وفقًا لفئة السيارة المختارة.",
  en: "Images are illustrative. Your booking is for the selected vehicle category.",
};
