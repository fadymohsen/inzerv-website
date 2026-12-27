import type { LimousineQuoteCategory } from "./types";

const KEY = "inzerv:limousine-draft:v1";

export type LimousineDraft = {
  step: 1 | 2 | 3;
  tripDate: string;
  tripTime: string;
  pickupAddress: string;
  pickupLat: number | null;
  pickupLng: number | null;
  pickupAirportId: string | null;
  dropoffAddress: string;
  dropoffLat: number | null;
  dropoffLng: number | null;
  dropoffAirportId: string | null;
  passengerCount: number;
  largeBagCount: number;
  smallBagCount: number;
  hasSpecialBaggage: boolean;
  specialBaggageNote: string;
  hasChildren: boolean;
  childrenCount: number;
  childSeatQty: number;
  notes: string;
  airportId: string;
  terminal: string;
  meetAndGreetSign: boolean;
  nameOnSign: string;
  flightNumber: string;
  selectedCategoryId: string | null;
  selectedQuoteCategory: LimousineQuoteCategory | null;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  paymentMethod: "card" | "wallet";
};

export function saveLimousineDraft(draft: LimousineDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    /* ignore storage errors in private mode */
  }
}

export function loadLimousineDraft(): LimousineDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LimousineDraft) : null;
  } catch {
    return null;
  }
}

export function clearLimousineDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
