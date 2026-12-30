"use client";
import { RideBuilder, type Bags } from "./RideBuilder";
import { DateField, TimeField } from "@/components/BookingPickers";
import { MapLink } from "@/components/limousine/MapLink";
import { useState, useEffect, useRef } from "react";
import type { Dict } from "@/dictionaries/en";
import { models, type Config, type Car, type Label } from "@/lib/ride";
import { Select } from "@/components/Select";
import { PhoneField } from "@/components/PhoneField";
import { blankDetails, routeGovernorate } from "@/components/limousine/AddressFields";
import { LocationMapPicker } from "@/components/limousine/LocationMapPicker";
import { tripAttachments } from "@/lib/api-client";
import { toE164, isPhoneLengthValid, type CountryCode } from "@/lib/phone";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { CheckIcon, ArrowIcon, CarIcon } from "@/components/Icons";
import { useSession } from "@/components/SessionProvider";
import { auth } from "@/lib/api-client";
import Link from "next/link";
import {RideIcon} from "../RideIcon";
import {useSearchParams} from "next/navigation";

const base = "/api/backend/limousine/";
const timeInEgypt = (ms: number) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(ms)
    .replace(" ", "T");
const displayLocalDateTime = (value: string, locale: "ar" | "en") => {
  const [date, time] = value.split("T");
  if (!date || !time) return "";
  const [year, month, day] = date.split("-");
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const period = hour < 12 ? (locale === "ar" ? "صباحًا" : "AM") : (locale === "ar" ? "مساءً" : "PM");
  const hour12 = hour % 12 || 12;
  return `${day}/${month}/${year} - ${hour12}:${minute} ${period}`;
};
const addHoursToLocal = (date: string, time: string, hours: number) => {
  if (!date || !time) return "";
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const end = new Date(Date.UTC(year, month - 1, day, hour + hours, minute));
  return `${end.toISOString().slice(0, 10)}T${end.toISOString().slice(11, 16)}`;
};
const earliestPickupInEgypt = (nowMs: number, leadMinutes: number) => {
  const localNow = timeInEgypt(nowMs);
  const hour = Number(localNow.slice(11, 13));
  if (hour < 8) return `${localNow.slice(0, 10)}T09:00`;
  if (hour >= 21) {
    const [year, month, day] = localNow.slice(0, 10).split("-").map(Number);
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
    return `${nextDay}T09:00`;
  }
  return timeInEgypt(Math.ceil((nowMs + leadMinutes * 60000) / 60000) * 60000);
};
const normalizeName = (value: string) => value.trim().replace(/ +/g, " ");
const namePart = String.raw`[A-Za-z\p{Script=Arabic}][A-Za-z\p{Script=Arabic}\p{M}]{1,}`;
const namePattern = String.raw` *${namePart}(?: +${namePart})+ *`;
const nameRegex = new RegExp("^" + namePattern + "$", "u");
const validName = (value: string) => nameRegex.test(value);

const initial = {
  from: "",
  to: "",
  day: "",
  time: "",
  returnDay: "",
  returnTime: "",
  passengers: "1",
  name: "",
  phone: "",
  email: "",
  guestName: "",
  guestPhone: "",
  guestEmail: "",
  flight: "",
  airline: "",
  arrivalDay: "",
  arrivalTime: "",
  terminal: "",
  departureFlight: "",
  departureAirline: "",
  departureDay: "",
  departureClock: "",
  departureTerminal: "",
  notes: "",
};
type SeatQuote = Quote & {car:Car; saved:number;seatBags:{small:number;medium:number}};
type Quote = {
  estimated?: boolean;
  available: boolean;
  reason?: string;
  car?: Car;
  seatOffer?: SeatQuote;
  seatOffers?: SeatQuote[];
  upgrades?: (Quote & { car: Car })[];
  rackFee: number;
  fare: number;
  extras: (Label & { price: number })[];
  total: number;
  revision: number;
};
const empty = {
  details: blankDetails,
  address: "",
  lat: null as number | null,
  lng: null as number | null,
};
function digits(s: string) {
  return s.replace(/[٠-٩۰-۹]/g, (n) => String(n.charCodeAt(0) % 16));
}
export default function RideRequest(props: {lang:"ar"|"en"; wizard:Dict["limousine"]["wizard"]}) {
  const hourly=useSearchParams().get("mode")==="hourly";
  return <BookingForm key={hourly?"hourly":"trip"} {...props} hourly={hourly}/>;
}
function BookingForm({
  hourly,
  lang,
  wizard,
}: {
  hourly:boolean;
  lang: "ar" | "en";
  wizard: Dict["limousine"]["wizard"];
}) {
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const [config, setConfig] = useState<Config | null>(null),
    [failed, setFailed] = useState(false),
    [retry, setRetry] = useState(0);
  const [step, setStep] = useState(0),
    [form, setForm] = useState(initial),
    [rentalHours, setRentalHours] = useState<8 | 12>(),
    [tripKind,setTripKind]=useState<"one"|"round"|"cityRound">("one"),
    [other, setOther] = useState(false);
  const [updateRecipients, setUpdateRecipients] = useState<Array<"booker" | "passenger">>(["booker", "passenger"]);
  const [country, setCountry] = useState<CountryCode>("EG"),
    [guestCode, setGuestCode] = useState<CountryCode>("EG");
  const [pickup, setPickup] = useState(empty),
    [dropoff, setDropoff] = useState(empty);
  const [extras, setExtras] = useState<string[]>([]);
  const [result, setResult] = useState<{ key: string; quote?: Quote }>();
  const [now, setNow] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [reference, setReference] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const [seatChoice,setSeatChoice]=useState(false);
  const [closeReturnConfirmed, setCloseReturnConfirmed] = useState(false);
  const [arrivalTicket, setArrivalTicket] = useState<File | null>(null);
  const [departureTicket, setDepartureTicket] = useState<File | null>(null);
  const [passengerPhoto, setPassengerPhoto] = useState<File | null>(null);
  const arrivalTicketInputRef = useRef<HTMLInputElement>(null);
  const departureTicketInputRef = useRef<HTMLInputElement>(null);
  const passengerPhotoInputRef = useRef<HTMLInputElement>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [arrivalCodeHidden, setArrivalCodeHidden] = useState(false);
  const [departureCodeHidden, setDepartureCodeHidden] = useState(false);
  const [attachmentOrderId, setAttachmentOrderId] = useState("");
  const [attachmentError, setAttachmentError] = useState("");
  const [upgrade, setUpgrade] = useState<Car["id"] | null>(null);
  const update = (key: keyof typeof form, value: string) => {
    setError("");
    setForm((f) => ({ ...f, [key]: value }));
  };
  const reverseRoute = () => {
    setError("");
    setForm((current) => ({ ...current, from: current.to, to: current.from }));
    setPickup(dropoff);
    setDropoff(pickup);
  };
  const { status, setUser } = useSession();
  const [needsLogin, setNeedsLogin] = useState(false);
  useEffect(() => {
    if (step !== 2 || reference) return;
    const refresh = () => {
      void auth
        .session()
        .then(({ user }) => {
          setUser(user);
          setNeedsLogin(!user);
        })
        .catch(() => setNeedsLogin(true));
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [step, reference, setUser]);
  const bookingMode=hourly?"hourly":tripKind;
  const round=tripKind!=="one";
  const modes={
    one:t("ذهاب فقط","One way"),
    round:t("ذهاب وعودة","Round trip"),
    cityRound:t("ذهاب وعودة مع تنقلات داخل المدينة","Round trip with city rides"),
    hourly:t("سيارة بسائق بالساعة","Hourly Chauffeur Service")
  };
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 15000);
    const ctrl = new AbortController();
    fetch(base + "request-config", { signal: ctrl.signal })
      .then(async (r) => {
        const next: Config = await r.json();
        if (!r.ok || !Array.isArray(next.places) || !Array.isArray(next.routes))
          throw Error();
        if (!ctrl.signal.aborted) setConfig(next);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true);
      });
    return () => {
      clearInterval(id);
      ctrl.abort();
    };
  }, [retry]);
  const { from, day, time, returnDay, returnTime } = form;
  const to=hourly?from:form.to;
  const departure = day + "T" + time,
    back = round ? returnDay + "T" + returnTime : "";
  const hourlyEnd = hourly && rentalHours ? addHoursToLocal(day, time, rentalHours) : "";
  const [bagSizes, setBagSizes] = useState<Bags>({small:0,medium:0,large:0});
  const [draftReady, setDraftReady] = useState(false);
  const draftKey = `inzerv-limousine-draft-v1-${hourly ? "hourly" : "trip"}`;
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) {
        const draft = JSON.parse(raw) as { expiresAt?: number; form?: typeof initial; step?: number; tripKind?: typeof tripKind; rentalHours?: 8 | 12; other?: boolean; recipients?: Array<"booker" | "passenger">; country?: CountryCode; guestCode?: CountryCode; pickup?: typeof empty; dropoff?: typeof empty; extras?: string[]; bagSizes?: Bags; seatChoice?: boolean; upgrade?: Car["id"] | null };
        if (!draft.expiresAt || draft.expiresAt <= Date.now()) sessionStorage.removeItem(draftKey);
        else {
          if (draft.form) setForm({ ...initial, ...draft.form });
          if (draft.step === 1 || draft.step === 2) setStep(draft.step);
          if (draft.tripKind) setTripKind(draft.tripKind);
          if (draft.rentalHours) setRentalHours(draft.rentalHours);
          if (typeof draft.other === "boolean") setOther(draft.other);
          if (draft.recipients) setUpdateRecipients(draft.recipients);
          if (draft.country) setCountry(draft.country);
          if (draft.guestCode) setGuestCode(draft.guestCode);
          if (draft.pickup) setPickup(draft.pickup);
          if (draft.dropoff) setDropoff(draft.dropoff);
          if (draft.extras) setExtras(draft.extras);
          if (draft.bagSizes) setBagSizes(draft.bagSizes);
          if (typeof draft.seatChoice === "boolean") setSeatChoice(draft.seatChoice);
          if (draft.upgrade) setUpgrade(draft.upgrade);
        }
      }
    } catch { sessionStorage.removeItem(draftKey); }
    setDraftReady(true);
  }, [draftKey]);
  useEffect(() => {
    if (!draftReady || reference) return;
    const draft = { form, step, tripKind, rentalHours, other, recipients: updateRecipients, country, guestCode, pickup, dropoff, extras, bagSizes, seatChoice, upgrade, expiresAt: Date.now() + 30 * 60 * 1000 };
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
  }, [draftReady, draftKey, reference, form, step, tripKind, rentalHours, other, updateRecipients, country, guestCode, pickup, dropoff, extras, bagSizes, seatChoice, upgrade]);

  const passengers = Number(form.passengers);
  const bags = bagSizes.small + bagSizes.medium + bagSizes.large;
  const place = (id: string) => config?.places.find((p) => p.id === id);
  const airport = place(from)?.airport;
  const destinationAirport = place(to)?.airport;
  const samePlace = (id: string, other: string) => {
    if (!id || !other) return false;
    if (id === other) return true;
    const a = place(id), b = place(other);
    if (!a || !b) return false;
    const norm = (value: string) => value.trim().toLocaleLowerCase();
    // Treat an airport and its matching city as the same endpoint too.
    return norm(a.ar) === norm(b.ar) || norm(a.en) === norm(b.en);
  };
  const today = timeInEgypt(now).slice(0, 10);
  const tomorrow = (() => {
    const [year, month, dayOfMonth] = today.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, dayOfMonth + 1)).toISOString().slice(0, 10);
  })();
  const leadMinutes = config?.leadMinutes ?? 60;
  const min = earliestPickupInEgypt(now, leadMinutes);
  const start = place(from)?.[lang],
    end = place(to)?.[lang];
  const counts = passengers > 0 && passengers <= 13 && bags <= 20;
  const expired = !!day && !!time && departure < min;
  const invalidReturn = round && !!returnDay && !!returnTime && back <= departure;
  const closeReturn = round && !!returnDay && !!returnTime && !invalidReturn &&
    Date.parse(back + ":00Z") - Date.parse(departure + ":00Z") < 60 * 60 * 1000;
  const earliestDay = min.slice(0, 10);
  const pickupPreviousDay = day ? (() => { const [y,m,d] = day.split("-").map(Number); return new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10); })() : "";
  const arrivalAfterPickup = !!(airport && form.arrivalDay && form.arrivalTime && day && time && `${form.arrivalDay}T${form.arrivalTime}` > departure);
  const tripErrors = {
    day: day && day < earliestDay ? t("اختر تاريخًا متاحًا.", "Choose an available date.") : "",
    time: expired ? t(`أقرب موعد متاح للاستلام ${displayLocalDateTime(min, lang)} بتوقيت مصر.`, `Earliest available pickup is ${displayLocalDateTime(min, lang)} Egypt time.`) : "",
    returnDay: round && returnDay && returnDay < day ? t("اختر تاريخًا لا يسبق الذهاب.", "Choose the departure date or a later date.") : "",
    returnTime: invalidReturn && day === returnDay ? t("اختر وقتًا بعد الاستلام.", "Choose a time after pickup.") : "",
  };
  const localRental = hourly;
  const durationLabel = t("مدة الإيجار", "Rental duration");
  const durationText = (h: number) => t(h === 8 ? "8 ساعات" : "12 ساعة", h + " hours");
  const complete = start && end && counts && day && time && !expired &&
    (!round || (returnDay && returnTime && !invalidReturn));
  // Keep vehicle upgrades available before route selection. Hide all preview prices.
  const cities = config?.places.filter(p => !p.airport) ?? [];
  const exampleCity = cities.find(p => /^(greater )?cairo$/i.test(p.en.trim()));
  const preview = !start || !end || (hourly && !rentalHours);
  const origin = start ? place(from) : exampleCity;
  const destination = hourly ? origin : end ? place(to) :
    cities.find(p => p.id !== origin?.id && /giza/i.test(p.en)) ??
    cities.find(p => p.id !== origin?.id);
  const key =
    config && !failed && counts && origin && destination && (hourly || !samePlace(origin.id, destination.id))
      ? JSON.stringify({
          from: origin.id,
          to: destination.id,
          bookingMode,
          rentalHours: hourly ? rentalHours ?? 8 : undefined,
          back: round ? "round" : "",
          passengers,
          bags,
          bagSizes,
          extras,
          revision: config.revision,
        })
      : "";
  useEffect(() => {
    if (!key) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(base + "request-quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: key,
          signal: ctrl.signal,
        });
        if (!res.ok) throw Error();
        const quote: Quote = await res.json();
        if (!ctrl.signal.aborted) setResult({ key, quote });
      } catch {
        if (!ctrl.signal.aborted) setResult({ key });
      }
    }, 240);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key]);
  const recommendation = result?.key === key ? result.quote : undefined;
  const standard = recommendation?.car ? [recommendation, ...(recommendation.upgrades ?? [])] : [];
  const offers = (recommendation?.seatOffers ?? (recommendation?.seatOffer ? [recommendation.seatOffer] : []))
    .filter(q => q.seatBags.small <= bagSizes.small && q.seatBags.medium <= bagSizes.medium &&
      q.seatBags.medium + Math.ceil(q.seatBags.small / 2) <= q.car.seats - passengers);
  const choices = [...standard];
  if (seatChoice) {
    for (const option of offers) {
      const index = choices.findIndex(q => q.car?.id === option.car.id);
      if (index < 0) choices.push(option);
      else if (option.total < choices[index].total) choices[index] = option;
    }
    const order = ["SEDAN", "SUV", "HIACE"];
    choices.sort((a,b) => a.total - b.total || order.indexOf(a.car!.id) - order.indexOf(b.car!.id));
  }
  const selectedUpgrade = choices.find(q => q.car?.id === upgrade);
  const requestedCategory = upgrade ? config?.cars.find(item => item.id === upgrade) : undefined;
  const selectedCategoryUnavailable = !!upgrade && !!recommendation && recommendation.available && !choices.some(item => item.car?.id === upgrade);
  const quote = selectedUpgrade ?? choices[0] ?? recommendation;
  const selectedOffer = offers.find(q => q === quote);
  const offer = seatChoice ? selectedOffer : !selectedUpgrade ? recommendation?.seatOffer : undefined;
  const useRearSeats = !!selectedOffer;
  const seatBags = selectedOffer?.seatBags;
  const estimated = preview || (quote?.estimated ?? config?.estimated);
  // Keep the user's picked vehicle visible while a changed passenger/bag count
  // is waiting for its next quote. The quote remains authoritative for fare
  // and availability once it arrives.
  const car = quote?.car ?? (upgrade
    ? config?.cars.find(item => item.id === upgrade)
    : config?.cars.find(item => item.active) ?? config?.cars[0]);
  const availableSeatCount = Math.max(0, (car?.seats ?? 0) - passengers);
  const seatChoiceAvailable = availableSeatCount > 0;
  useEffect(() => {
    if (!seatChoiceAvailable && seatChoice) setSeatChoice(false);
  }, [seatChoiceAvailable, seatChoice]);
  const money = (n: number) =>
    n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + t(" ج.م", " EGP");
  const steps = [
    t("الرحلة", "Trip"),
    t("بياناتك", "Details"),
    t("المراجعة", "Review"),
  ];
  const reload = () => {
    setFailed(false);
    setConfig(null);
    setResult(undefined);
    setUpgrade(null);
    setExtras([]);
    setRetry((x) => x + 1);
  };
  const move = (n: number) => {
    setStep(n);
    setError("");
    top.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  const [showErrors, setShowErrors] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const errors: Record<string, string> = {};
  const nameHint = t(
    "اكتب جزأين على الأقل للاسم، بحرفين على الأقل في كل جزء. استخدم الحروف العربية أو الإنجليزية والمسافات فقط.",
    "Enter at least two name parts, with at least two letters in each. Use Arabic or English letters and spaces only.",
  );
  if (step === 0 && !passengers) errors.passengers = t("اختر راكبًا واحدًا على الأقل.", "Select at least one passenger.");
  const checkContact = (guest: boolean) => {
    const name = guest ? "guestName" : "name";
    const phone = guest ? "guestPhone" : "phone";
    const code = guest ? guestCode : country;
    if (!validName(form[name])) errors[name] = nameHint;
    const emailKey = guest ? "guestEmail" : "email";
    const emailValue = (form[emailKey] ?? "").trim();
    if (!emailValue || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      errors[emailKey] = t("أدخل بريدًا إلكترونيًا صحيحًا.", "Enter a valid email address.");
    }
    if (!isPhoneLengthValid(form[phone], code) || !toE164(form[phone], code)) {
      errors[phone] = code === "EG"
        ? t("أدخل رقم موبايل مصريًا من ١١ رقمًا يبدأ بصفر.", "Enter 11 digits starting with 0 for Egypt.")
        : t("أدخل رقم موبايل صحيحًا للدولة المختارة.", "Enter a valid mobile number for the selected country.");
    }
  };
  checkContact(false);
  if (other) checkContact(true);
  for (const [id, { details }] of Object.entries({ pickup, dropoff })) {
    if (id === "pickup" ? airport : hourly || destinationAirport) continue;
    if (!details.street.trim()) errors[id] = t("أدخل اسم الشارع أو معلمًا قريبًا.", "Enter a street name or landmark.");
    if (!details.governorate) errors[id + "-governorate"] = t("اختر المحافظة.", "Select a governorate.");
    else if (!details.city) errors[id + "-city"] = t("اختر المدينة.", "Select a city.");
  }
  if (airport) {
    if (!form.flight.trim()) errors.flight = t("أدخل رقم الرحلة.", "Enter the flight number.");
    else if (!/^(?:[A-Z0-9]{2,3} ?[A-Z0-9]{2,5}|\d{3,4}(?: ?\d{1,4})?)$/i.test(form.flight.trim())) errors.flight = t("أدخل رقم رحلة كاملًا، مثل 985 أو 321 5 أو MS985.", "Enter a complete flight number, such as 985, 321 5, or MS985.");
    if (!form.arrivalDay) errors.arrivalDay = t("اختر تاريخ الوصول.", "Choose the arrival date.");
    else if (pickupPreviousDay && (form.arrivalDay < pickupPreviousDay || form.arrivalDay > day)) errors.arrivalDay = t("يجب أن يكون الوصول في يوم الاستلام أو اليوم السابق فقط.", "Arrival must be on the pickup date or the previous day.");
    if (!form.arrivalTime) errors.arrivalTime = t("اختر وقت الوصول.", "Choose the arrival time.");
  }
  const visibleError = (id: string) => showErrors || touched[id] ? errors[id] : undefined;
  const feedback = (id: string) => visibleError(id) && (
    <span id={id + "-error"} className="rq-field-error">{errors[id]}</span>
  );
  const nameField = (key: "name" | "guestName", label: string) => {
    const invalid = !!visibleError(key);
    return (
      <label className="rq-field">
        <span>{label}<Required /></span>
        <input
          className="rq-input"
          name={key}
          dir="auto"
          required
          maxLength={120}
          value={form[key]}
          pattern={namePattern}
          aria-invalid={invalid}
          aria-describedby={key + "-hint"}
          onChange={e => update(key, e.target.value)}
        />
        <span id={key + "-hint"} className={invalid ? "rq-field-error" : "rq-hint"}>
          {nameHint}
        </span>
      </label>
    );
  };
  const unknownTerminal = t("غير معلوم", "Unknown");
  const flightField = (
    k: "flight" | "airline" | "departureFlight" | "departureAirline",
    label: string,
    max = 120,
  ) => (
    <label className="rq-field">
      <span>{label}{k === "flight" && <Required />}</span>
      <input
        required={k === "flight"}
        aria-invalid={!!visibleError(k)}
        aria-describedby={visibleError(k) ? k + "-error" : undefined}
        dir="auto"
        maxLength={max}
        className="rq-input"
        type="text"
        name={k}
        value={form[k]}
        onChange={(e) => update(k, k === "flight" || k === "departureFlight" ? e.target.value.toUpperCase() : e.target.value)}
      />
      {feedback(k)}
    </label>
  );
  const location = (k: "from" | "to", label: string) => (
    <div className="rq-field">
      <label htmlFor={"ride-" + k}>{label}<Required /></label>
      <Select
        id={"ride-" + k}
        required
        searchable
        fitViewport
        searchPlaceholder={t("ابحث بالاسم", "Search by name")}
        placeholder={t("مدينة أو مطار", "City or airport")}
        options={(config?.places ?? [])
          .filter(p => !samePlace(p.id, k === "from" ? to : from))
          .map((p) => ({
          value: p.id,
          label: !p.airport && p.en === "Sharm El Sheikh"
            ? t("مدينة شرم الشيخ", "Sharm El Sheikh City")
            : p[lang],
        }))}
        value={form[k]}
        onChange={(v) => {
          update(k, v);
          const governorate = routeGovernorate(place(v));
          const resetAddress = k === "from" ? setPickup : setDropoff;
          resetAddress({ ...empty, details: { ...blankDetails, governorate } });
        }}
      />
    </div>
  );
  const stepper = (k: "passengers", label: string, minV: number, maxV = 30) => (
    <div className="rq-field">
      <label htmlFor={`rq-${k}`}>{label}<Required /></label>
      <div className="rq-stepper">
        <button
          type="button"
          className="rq-stepper-btn"
          disabled={Number(form[k]) <= minV}
          onClick={() => update(k, String(Math.max(minV, Number(form[k]) - 1)))}
          aria-label={t("تقليل ", "Decrease ") + label}
        >−</button>
        <input
          id={`rq-${k}`}
          className="rq-stepper-val"
          aria-invalid={!!visibleError(k)}
          aria-describedby={visibleError(k) ? k + "-error" : undefined}
          dir="ltr"
          required
          inputMode="numeric"
          pattern="[0-9]+"
          maxLength={3}
          value={form[k]}
          onChange={(e) => {
            const v = digits(e.target.value);
            if (/^\d*$/.test(v)) update(k, v ? String(Math.min(maxV, Math.max(minV, Number(v)))) : "");
          }}
          onBlur={() => {
            const raw = form[k];
            const n = Number(raw);
            if (raw === "" || isNaN(n) || n < minV) update(k, String(minV));
            else if (n > maxV) update(k, String(maxV));
          }}
        />
        <button
          type="button"
          className="rq-stepper-btn"
          disabled={Number(form[k]) >= maxV}
          onClick={() => update(k, String(Math.min(maxV, Number(form[k]) + 1)))}
          aria-label={t("زيادة ", "Increase ") + label}
        >+</button>
      </div>
      {feedback(k)}
    </div>
  );
  const phone = (guest: boolean) => {
    const k = guest ? "guestPhone" : "phone";
    return (
      <div className="rq-field">
        <label htmlFor={k}>
          {guest
            ? t("موبايل المسافر", "Passenger mobile")
            : t("رقم الموبايل", "Mobile number")}<Required />
        </label>
        <PhoneField
          id={k}
          locale={lang}
          countryLabel={t("كود الدولة", "Country code")}
          searchPlaceholder={t("ابحث عن بلد", "Search countries")}
          country={guest ? guestCode : country}
          onCountryChange={guest ? setGuestCode : setCountry}
          value={form[k]}
          onChange={(v) => update(k, digits(v))}
          invalid={!!visibleError(k)}
          describedBy={visibleError(k) ? k + "-error" : undefined}
        />
        {feedback(k)}
      </div>
    );
  };
  const address = (first: boolean) => {
    const selected = place(first ? from : to);
    if (selected?.airport) {
      return (
        <div className="rq-field" id={first ? "pickup" : "dropoff"}>
          <span>{first ? t("مطار الاستلام", "Pickup airport") : t("مطار الوصول", "Drop-off airport")}</span>
          <strong className="text-base text-navy">{selected[lang]}</strong>
        </div>
      );
    }
    const value = first ? pickup : dropoff;
    return (
      <LocationMapPicker
        id={first ? "pickup" : "dropoff"}
        label={
          first
            ? t("عنوان الاستلام بالتفصيل", "Pickup address")
            : t("عنوان الوصول بالتفصيل", "Destination address")
        }
        placeholder={t(
          "الشارع والمبنى أو معلم قريب",
          "Street, building or landmark",
        )}
        {...value}
        lockedGovernorate={routeGovernorate(selected)}
        fieldError={visibleError}
        airports={[]}
        airportId={null}
        locale={lang}
        t={wizard}
        onChange={(v) => (first ? setPickup : setDropoff)({ ...v, details: v.details ?? blankDetails })}
      />
    );
  };
  const pin = (p: typeof empty) =>
    p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : undefined;
  const data = {
    from,
    to,
    passengers,
    bags,
    bagSizes,
    useRearSeats,
    extras,
    departure,
    bookingMode,
    rentalHours: localRental ? rentalHours : undefined,
    back,
    car: car?.id,
    total: quote?.total,
    revision: quote?.revision,
    lang,
    name: normalizeName(form.name),
    phone: toE164(form.phone, country),
    email: form.email.trim(),
    notifications: {
      tripUpdates: updateRecipients,
      driverDetails: updateRecipients,
      fareAndFinancialDetails: ["booker"],
    },
    pickup: airport ? start : pickup.address.trim(),
    dropoff: hourly ? t("تنقلات داخل المدينة","Multiple stops within the city") : destinationAirport ? end : dropoff.address.trim(),
    pin: airport ? undefined : pin(pickup),
    endPin: hourly || destinationAirport ? undefined : pin(dropoff),
    notes: form.notes.trim() || undefined,
    ...(other
      ? {
          guestName: normalizeName(form.guestName),
          guestPhone: toE164(form.guestPhone, guestCode),
          guestEmail: form.guestEmail.trim() || undefined,
        }
      : {}),
    ...(airport
      ? {
          flight: form.flight.trim() || undefined,
          airline: form.airline.trim() || undefined,
          arrival: form.arrivalDay && form.arrivalTime ? `${form.arrivalDay}T${form.arrivalTime}` : undefined,
          terminal: form.terminal.trim() || undefined,
        }
      : {}),
    ...(destinationAirport
      ? {
          departureFlight: (form.departureFlight ?? "").trim() || undefined,
          departureAirline: (form.departureAirline ?? "").trim() || undefined,
          departureFlightTime: form.departureDay && form.departureClock ? `${form.departureDay}T${form.departureClock}` : undefined,
          departureTerminal: form.departureTerminal || undefined,
        }
      : {}),
  };
  const tripReady = complete && !preview && (!hourly || !Object.keys(errors).some(k => k.startsWith("pickup")));
  const submit = async () => {
    if (preview) return;
    if (!config || busy || !counts || !quote?.available || !start || !end)
      return;
    const submitMin = earliestPickupInEgypt(Date.now(), leadMinutes);
    if (
      !day || !time || departure < submitMin ||
      (round && (!returnDay || !returnTime || back <= departure))
    ) {
      move(0);
      setError(
        t(
          `أقرب موعد متاح للاستلام الآن ${displayLocalDateTime(submitMin, lang)} بتوقيت مصر. راجع الموعد والعودة.`,
          `The earliest pickup available now is ${displayLocalDateTime(submitMin, lang)} Egypt time. Check pickup and return times.`,
        ),
      );
      return;
    }
    if (step === 0) {
      if (closeReturn && !closeReturnConfirmed) return;
      if(hourly && Object.keys(errors).some(k=>k.startsWith("pickup"))){
        setShowErrors(true);
        document.getElementById("pickup")?.scrollIntoView({block:"center"});
        setError(t("أكمل عنوان الاستلام للمتابعة.","Complete the pickup address to continue."));
        return;
      }
      setShowErrors(false);
      move(1);
      return;
    }
    if (Object.keys(errors).length) {
      setShowErrors(true);
      setError("");
      setStep(1);
      requestAnimationFrame(() => {
        const first = top.current?.querySelector<HTMLElement>(
          '.rq-details [data-invalid="true"], .rq-details [aria-invalid="true"]:not([id$="-country"])',
        );
        first?.focus({ preventScroll: true });
        first?.scrollIntoView({ block: "center" });
      });
      return;
    }
    if (step === 1) {
      if (arrivalAfterPickup) {
        setError(t("موعد الاستلام يسبق وصول الطائرة. عدّل الموعدين قبل المتابعة.", "Pickup is scheduled before the flight arrives. Adjust the times before continuing."));
        return;
      }
      if (airport && (photoConsent !== !!passengerPhoto)) {
        setError(passengerPhoto
          ? t("وافق على مشاركة الصورة أو أزل الصورة للمتابعة.", "Check the consent box or remove the photo to continue.")
          : t("حددت الموافقة دون إرفاق صورة. ارفع صورة المسافر من الحقل أعلاه أو ألغِ تحديد الموافقة.", "You checked consent but no photo is attached. Upload the passenger photo in the field above or uncheck consent."));
        return;
      }
      move(2);
      return;
    }
    if (airport && (photoConsent !== !!passengerPhoto)) {
      setError(passengerPhoto
        ? t("وافق على مشاركة الصورة أو أزل الصورة للمتابعة.", "Check the consent box or remove the photo to continue.")
        : t("حددت الموافقة دون إرفاق صورة. ارفع صورة المسافر من الحقل أعلاه أو ألغِ تحديد الموافقة.", "You checked consent but no photo is attached. Upload the passenger photo in the field above or uncheck consent."));
      return;
    }
    if (status !== "authenticated" || needsLogin) {
      setNeedsLogin(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch(base + "requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.status === 401) {
        setNeedsLogin(true);
        return;
      }
      if (res.status === 409) {
        move(0);
        reload();
        setError(
          t(
            "تغيّرت الأسعار. راجع الإجمالي الجديد.",
            "Prices changed. Review your new total.",
          ),
        );
        return;
      }
      if (!res.ok) throw Error();
      const receipt = await res.json();
      if (!receipt.referenceNumber) throw Error();
      sessionStorage.removeItem(draftKey);
      setAttachmentOrderId(receipt.id || "");
      setReference(receipt.referenceNumber);
      if (receipt.id && (arrivalTicket || departureTicket || (passengerPhoto && photoConsent))) {
        try {
          if (arrivalTicket && airport) await tripAttachments.upload("limousine", receipt.id, "ticket-arrival", arrivalTicket, { bookingCodeHidden: arrivalCodeHidden });
          if (departureTicket && destinationAirport) await tripAttachments.upload("limousine", receipt.id, "ticket-departure", departureTicket, { bookingCodeHidden: departureCodeHidden });
          if (passengerPhoto && photoConsent && airport) await tripAttachments.upload("limousine", receipt.id, "passenger-photo", passengerPhoto, { consent: true });
        } catch {
          setAttachmentError(t("تم استلام الطلب، لكن تعذر رفع أحد الملفات. أعد المحاولة من هنا.", "Your request was received, but an attachment did not upload. Retry it here."));
        }
      }
      move(3);
    } catch {
      setError(
        t(
          "تعذّر تأكيد الإرسال. راجع بياناتك أو تواصل معنا قبل المحاولة مجددًا.",
          "Submission could not be confirmed. Check your details or contact us before retrying.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  const assist = (
    <a
      className="rq-help"
      target="_blank"
      rel="noopener noreferrer"
      href={`https://wa.me/${WHATSAPP_CONTACTS[0].digits}?text=${encodeURIComponent(t("أحتاج مساعدة في حجز ليموزين", "I need help booking a ride") + " " + (start ?? "") + " → " + (end ?? "") + " · " + passengers + " / " + bags)}`}
    >
      {t("تواصل معنا عبر واتساب", "Ask us on WhatsApp")}
    </a>
  );
  const row = (label: string, value?: React.ReactNode) =>
    value != null && value !== "" ? (
      <div className="rq-row">
        <span>{label}</span>
        <bdi>{value}</bdi>
      </div>
    ) : null;
  const total = preview ? (
    <div className="rq-price" aria-live="polite">
      <strong>{row(t("الإجمالي", "Total"), "---")}</strong>
    </div>
  ) : quote?.available && (
    <div className="rq-price" aria-live="polite">
      {row(hourly?durationText(rentalHours??8):modes[bookingMode], money(quote.fare))}
      {quote.rackFee > 0 &&
        row(t("رسوم شبكة السقف", "Roof rack"), money(quote.rackFee))}
      {quote.extras.map((e) => (
        <div key={e.id}>{row(e[lang], money(e.price))}</div>
      ))}
      <strong>
        {row(
          estimated
            ? t("الإجمالي التقديري", "Estimated total")
            : t("الإجمالي", "Total"),
          money(quote.total),
        )}
      </strong>
    </div>
  );
  return (
    <section className="rq-page">
      <div className="rq-wrap">
        <h1>
          <CarIcon size={32} />
          {hourly ? modes.hourly : t("حجز رحلة","Trip Booking")}
        </h1>
        {step===0 && <nav className="rq-mode" aria-label={t("نوع الخدمة","Service")}>
          <Link aria-current={!hourly?"page":undefined} href={`/${lang}/limousine/request`}><CarIcon size={20}/>{t("حجز رحلة","Trip Booking")}</Link>
          <Link aria-current={hourly?"page":undefined} href={`/${lang}/limousine/request?mode=hourly`}><RideIcon name="time"/>{modes.hourly}</Link>
        </nav>}
        <div className="rq-card" ref={top}>
          {reference ? (
            <div role="status" className="rq-success">
              <div className="rq-success-icon">
                <CheckIcon size={36} />
              </div>
              <h2>{t("تم استلام طلبك بنجاح", "Booking received!")}</h2>
              <p className="rq-success-sub">
                {t("شكرًا لثقتك بإنزيرف", "Thank you for choosing Inzerv")}
              </p>
              <div className="rq-success-ref">
                <span>{t("رقم الطلب", "Request number")}</span>
                <strong dir="ltr">{reference}</strong>
              </div>
              <p className="rq-success-msg">
                {t(
                  "استلمنا طلب حجز الليموزين، وسيتواصل معك فريق إنزيرف لتأكيد الحجز وتفاصيل الرحلة.",
                  "We’ve received your limousine request. The Inzerv team will contact you to confirm your booking and trip details.",
                )}
              </p>
              {attachmentError && <p role="alert" className="rq-arrival-error">{attachmentError}</p>}
              {attachmentError && attachmentOrderId && <button type="button" className="rq-secondary" onClick={async () => {
                try {
                  if (arrivalTicket && airport) await tripAttachments.upload("limousine", attachmentOrderId, "ticket-arrival", arrivalTicket, { bookingCodeHidden: arrivalCodeHidden });
                  if (departureTicket && destinationAirport) await tripAttachments.upload("limousine", attachmentOrderId, "ticket-departure", departureTicket, { bookingCodeHidden: departureCodeHidden });
                  if (passengerPhoto && photoConsent && airport) await tripAttachments.upload("limousine", attachmentOrderId, "passenger-photo", passengerPhoto, { consent: true });
                  setAttachmentError("");
                } catch { setAttachmentError(t("تعذر الرفع. تحقق من الاتصال وحاول مجددًا.", "Upload failed. Check your connection and retry.")); }
              }}>{t("إعادة رفع الملفات", "Retry file upload")}</button>}
              <Link className="rq-success-cta" href={`/${lang}/account/requests`}>
                {t("تابع طلبك", "Track your request")}
                <ArrowIcon size={18} />
              </Link>
            </div>
          ) : (
            <form
              noValidate
              onBlur={event => {
                const field = event.target;
                if (!(field instanceof HTMLInputElement)) return;
                if (field.id === "rq-passengers") {
                  setTouched(prev => ({ ...prev, passengers: true }));
                  return;
                }
                if (step !== 1) return;
                const key = field.name || field.id;
                if (key) setTouched(prev => ({ ...prev, [key]: true }));
              }}
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <ol>
                {steps.map((s, i) => (
                  <li key={s} aria-current={step === i ? "step" : undefined}>
                    <button
                      type="button"
                      disabled={busy || i >= step}
                      onClick={() => move(i)}
                    >
                      <span>{i < step ? "✓" : i + 1}</span>
                      {s}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="rq-part" key={step}>
                {step === 0 && (
                  <div className="rq-trip">
                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("المسار والموعد", "Route & schedule")}
                      </div>
                      <div className="rq-details-body">
                        {hourly ? <>
                          <p className="rq-hint">{t("سيارة خاصة بسائق تحت تصرفك للتنقل بين عدة وجهات داخل المدينة طوال مدة الحجز.","A private car and driver at your disposal for multiple stops within the city throughout your booking.")}</p>
                          <fieldset className="rq-field">
                            <legend>{t("المدينة","City")}<Required/></legend>
                            <div className="rq-toggle">
                              {(["Cairo","Alexandria"] as const).map(city=>{
                                const zone=config?.places.find(p=>!p.airport && p.en.trim().toLowerCase().replace(/^greater /,"")===city.toLowerCase());
                                return <button key={city} type="button" disabled={!zone} aria-pressed={zone?.id===from}
                                  onClick={()=>{
                                    if(!zone || from===zone.id)return;
                                    update("from",zone.id);
                                    setPickup({...empty,details:{...blankDetails,governorate:routeGovernorate(zone)}});
                                  }}>{city==="Cairo"?t("القاهرة","Cairo"):t("الإسكندرية","Alexandria")}</button>
                              })}
                            </div>
                          </fieldset>
                        </> : <>
                          <div className="rq-toggle rq-directions">
                            {(["one","round","cityRound"] as const).map(v=><button key={v}
                              type="button" aria-pressed={tripKind===v}
                              onClick={()=>{setTripKind(v);setError("")}}>{modes[v]}</button>)}
                          </div>
                          <div className="rq-pair">
                            {location("from", t("مكان الاستلام", "Pickup"))}
                            {location("to", t("الوجهة", "Destination"))}
                          </div>
                          <button className="rq-reverse-route" type="button" onClick={reverseRoute}
                            disabled={!from || !to}>
                            <span aria-hidden="true">⇄</span>
                            {t("عكس الاتجاه مع الاحتفاظ بالتفاصيل", "Reverse route and keep details")}
                          </button>
                        </>}
                        {localRental && (
                          <fieldset className="rq-field">
                            <legend className="mb-2">{durationLabel}<Required /></legend>
                            <div className="rq-toggle">
                              {([8, 12] as const).map(hours => (
                                <button key={hours} type="button" aria-pressed={rentalHours === hours}
                                  onClick={() => { setRentalHours(hours); setError(""); }}>
                                  {durationText(hours)}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                        )}
                        <div className="rq-pair">
                          <DateField today={today}
                            label={hourly?t("تاريخ الاستلام","Pickup date"):t("تاريخ الذهاب", "Departure date")}
                            error={tripErrors.day} value={form.day}
                            min={min.slice(0, 10)}
                            onChange={(v) => update("day", v)}
                            lang={lang}
                          />
                          <TimeField
                            label={t("وقت الاستلام", "Pickup time")}
                            error={tripErrors.time} value={form.time}
                            min={day === min.slice(0, 10) ? min.slice(11) : undefined}
                            onChange={(v) => update("time", v)}
                            lang={lang}
                          />
                        </div>
                        {round && (
                          <div className="rq-pair">
                            <DateField today={today}
                              label={t("تاريخ العودة", "Return date")}
                              error={tripErrors.returnDay} value={form.returnDay}
                              min={day || min.slice(0, 10)}
                              onChange={(v) => update("returnDay", v)}
                              lang={lang}
                            />
                            <TimeField
                              label={t("وقت العودة", "Return time")}
                              error={tripErrors.returnTime} value={form.returnTime}
                              min={returnDay === day && time ? nextMinute(time) : undefined}
                              onChange={(v) => update("returnTime", v)}
                              lang={lang}
                            />
                          </div>
                        )}
                        {hourlyEnd && (
                          <div className="rq-hourly-end" role="status">
                            <span>{t("موعد انتهاء الحجز","Rental ends")}</span>
                            <bdi dir={lang === "ar" ? "rtl" : "ltr"}>{displayLocalDateTime(hourlyEnd, lang)}</bdi>
                          </div>
                        )}
                        {closeReturn && step === 0 && (
                          <div className="rq-return-warning" role="alert">
                            <p>{t("موعد العودة قريب من موعد الذهاب (أقل من ساعة). يمكنك تعديل الموعد أو المتابعة إذا كان ذلك مقصودًا.", "Your return is less than an hour after departure. You can adjust the time or continue if this is intentional.")}</p>
                          </div>
                        )}
                        <p className="rq-hint">
                          {t(
                            "بتوقيت مصر ·\nيلزم الحجز قبل الاستلام بـ 60 دقيقة على الأقل.\nبعد 9 مساءً وحتى قبل 8 صباحًا، أقرب استلام 9 صباحًا.",
                            "Egypt time ·\nBook at least 60 minutes ahead.\nAfter 9:00 PM and before 8:00 AM, earliest pickup is 9:00 AM.",
                          )}
                        </p>
                      </div>
                    </div>

                    {hourly && from && <div className="rq-review-group rq-details"><div className="rq-details-body">{address(true)}</div></div>}
                    {selectedCategoryUnavailable && requestedCategory && car && <div className="rq-selection-note" role="status">
                      <span aria-hidden>!</span>
                      <p>{t(`الفئة ${models[requestedCategory.id].ar} لا تتسع للركاب والحقائب الحاليين. نقترح ${models[car.id].ar} لأنها تناسب الاختيار الحالي.`, `${models[requestedCategory.id].en} no longer fits the current passengers and luggage. We recommend ${models[car.id].en} for this selection.`)}</p>
                      <button type="button" onClick={() => setUpgrade(car.id)}>{t(`اختيار ${models[car.id].ar}`, `Choose ${models[car.id].en}`)}</button>
                    </div>}
                    {config && <section className="rq-category-picker" aria-labelledby="rq-category-title">
                      <div className="rq-category-heading">
                        <div>
                          <h3 id="rq-category-title">{t("فئات المركبات","Vehicle categories")}</h3>
                          <p>{t("اختر الفئة المناسبة لعدد الركاب والحقائب.","Choose a category that fits your passengers and luggage.")}</p>
                        </div>
                        <span>{config.cars.length.toLocaleString("en-US")}</span>
                      </div>
                      <div className="rq-category-grid">
                        {(["SEDAN", "SUV", "HIACE"] as const).map(id => {
                          const vehicle = config.cars.find(item => item.id === id);
                          if (!vehicle) return null;
                          const optionIndex = choices.findIndex(item => item.car?.id === id);
                          const option = optionIndex >= 0 ? choices[optionIndex] : undefined;
                          const selected = option ? car?.id === id : upgrade === id;
                          const price = preview ? "---" : option ? money(option.total) : key && recommendation ? t("غير متاحة لهذا المسار","Unavailable for this route") : "---";
                          const capacity = id === "SEDAN" ? 4 : id === "SUV" ? 6 : 13;
                          return <button key={id} type="button" className="rq-category-card" aria-pressed={selected}
                            disabled={!!(key && recommendation && !option)}
                            onClick={() => {
                              setUpgrade(id);
                            }}>
                            <span className="rq-category-image">
                              {/* eslint-disable-next-line @next/next/no-img-element -- fleet images come from the editable vehicle catalog */}
                              <img src={vehicle.image || `/fleet/${id}.webp`} alt="" loading="lazy" />
                            </span>
                            <span className="rq-category-card-body">
                              <span className="rq-category-name"><bdi>{id}</bdi>{selected && <span className="rq-category-check" aria-hidden>✓</span>}</span>
                              <span className="rq-category-capacity">{t("حتى","Up to")} {capacity} {t("ركاب","passengers")}</span>
                              <strong className="rq-category-price">{price}</strong>
                              <small>{models[id][lang]}</small>
                            </span>
                          </button>;
                        })}
                      </div>
                      <p className="rq-category-note"><span aria-hidden>ⓘ</span>{t("الصور إرشادية، وقد يختلف موديل السيارة ولونها. الحجز حسب الفئة المختارة.","Images are illustrative. Vehicle model and color may vary; your booking is for the selected category.")}</p>
                    </section>}
                    <div className="rq-review-group rq-builder">
                      <div className="rq-review-heading">
                        {t("الركاب والحقائب", "Passengers & bags")}
                      </div>
                      <RideBuilder ar={lang==="ar"} people={passengers} bags={bagSizes}
                        car={car} cars={config?.cars} assist={assist}
                        seatBags={seatBags} allowSeats={seatChoice && seatChoiceAvailable} previewSeats={seatChoice && seatChoiceAvailable && !recommendation && !upgrade}
                        offerControl={<label className="rb-offer">
                          <input type="checkbox" checked={seatChoice && seatChoiceAvailable} disabled={!seatChoiceAvailable} onChange={e => { setSeatChoice(e.target.checked); }}/>
                          <span>
                            <strong>{t("أسمح بتثبيت الحقائب على المقاعد الخلفية الفارغة","Allow secured bags on empty rear seats")}</strong>
                            <small>{t("لكل مقعد فارغ حقيبتان صغيرتان أو حقيبة متوسطة واحدة. تبقى الحقائب الكبيرة في صندوق السيارة.","Up to two small bags or one medium bag per empty seat. Large bags stay in the trunk.")}</small>
                            {!preview && offer && offer.saved > 0 && <span aria-live="polite">
                              <b>{useRearSeats?t("وفّرت ","You saved "):t("وفّر ","Save ")}{money(offer.saved)}</b>
                              <small className="block">{models[offer.car.id][lang]} · {t("عدد المقاعد للحقائب","Seats for bags")} {offer.seatBags.medium + Math.ceil(offer.seatBags.small / 2)}</small>
                              <small><s>{money(recommendation!.total)}</s> · <b>{money(offer.total)}</b></small>
                            </span>}
                          </span>
                        </label>}
                        price={!preview && quote?.available ? money(quote.total) : "---"}
                        passengerControl={stepper("passengers",t("عدد الركاب","Passengers"),1,14)}
                        onBag={(size,delta)=>{
                          setBagSizes(prev=>({...prev,[size]: Math.max(0,prev[size]+delta)}));
                          setError("");
                        }}
                      />
                    </div>

                    {failed ? (
                      <div className="rq-unavailable">
                        {t(
                          "التسعير الإلكتروني غير متاح حاليًا. تواصل معنا لمعرفة السعر.",
                          "Online fares are currently unavailable. Contact us for a quote.",
                        )}{" "}
                        {assist}
                        <button type="button" onClick={reload}>
                          {t("إعادة المحاولة", "Retry")}
                        </button>
                      </div>
                    ) : !config ? (
                      <p role="status">
                        {t("جارٍ تحميل المسارات…", "Loading routes…")}
                      </p>
                    ) : null}

                    {car && choices.length > 1 && (
                          <fieldset className="rq-upgrades">
                            <legend>{t("اختر السيارة المناسبة أو رقِّ الفئة", "Keep your recommended ride or upgrade")}</legend>
                            {choices.map((option, index) => {
                              const vehicle = option.car!;
                              const difference = option.total - choices[0].total;
                              return (
                                <label key={vehicle.id} className="rq-vehicle-choice">
                                  <input type="radio" name="vehicle-class" value={vehicle.id}
                                    checked={car.id === vehicle.id}
                                    onChange={() => setUpgrade(vehicle.id)} />
                                  <span>
                                    <bdi>{vehicle.id}</bdi>
                                    <small>{models[vehicle.id][lang]}</small>
                                  </span>
                                  <span className="rq-option-price">
                                    <bdi>{preview ? "---" : money(option.total)}</bdi>
                                    <small>{index === 0 ? t("موصى بها", "Recommended")
                                      : preview ? t("ترقية", "Upgrade") : difference > 0 ? <bdi dir="ltr">+{money(difference)}</bdi>
                                      : difference === 0 ? t("بنفس السعر", "Same fare") : t("ترقية", "Upgrade")}</small>
                                  </span>
                                </label>
                              );
                            })}
                          </fieldset>
                        )}
                    {key && result?.key !== key && (
                      <p role="status">
                        {t("جارٍ تحديد السيارة…", "Finding your ride…")}
                      </p>
                    )}

                    {config &&
                    counts &&
                    result?.key === key &&
                    !quote?.available &&
                    ((start && end) ||
                      quote?.reason === "capacity" ||
                      !quote) ? (
                      <div className="rq-unavailable">
                        {quote?.reason === "capacity"
                          ? t(
                              "لا توجد سيارة واحدة تناسب هذا العدد.",
                              "No single car fits your group and luggage.",
                            )
                          : t(
                              "السعر غير متاح لهذا المسار.",
                              "A fare is unavailable for this route.",
                            )}{" "}
                        {assist}
                      </div>
                    ) : null}
                  </div>
                )}
                {step === 1 && (
                  <div className="rq-details">
                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("بيانات التواصل", "Contact details")}
                      </div>
                      <div className="rq-details-body">
                        {nameField("name", t("الاسم بالكامل", "Full name"))}
                        {phone(false)}
                        <label className="rq-field">
                          <span>{t("البريد الإلكتروني لصاحب الحجز", "Booking owner email")}<Required /></span>
                          <input className="rq-input" type="email" dir="ltr" autoComplete="email" value={form.email}
                            aria-invalid={!!visibleError("email")} onChange={e => update("email", e.target.value)} />
                          {feedback("email")}
                        </label>
                        <label className="rq-check rq-check--inline">
                          <input
                            type="checkbox"
                            checked={other}
                            onChange={(e) => setOther(e.target.checked)}
                          />
                          {t("أحجز لشخص آخر", "Booking for someone else")}
                        </label>
                        {other && (
                          <>
                            {nameField("guestName", t("اسم المسافر", "Passenger name"))}
                            {phone(true)}
                            <label className="rq-field">
                              <span>{t("البريد الإلكتروني للمسافر", "Passenger email")}<Required /></span>
                              <input className="rq-input" type="email" dir="ltr" autoComplete="email" value={form.guestEmail}
                                aria-invalid={!!visibleError("guestEmail")} onChange={e => update("guestEmail", e.target.value)} />
                              {feedback("guestEmail")}
                            </label>
                          </>
                        )}
                        {other && (
                          <fieldset className="rq-notification-recipients">
                            <legend>{t("إرسال تفاصيل الرحلة والتذكيرات وبيانات السائق إلى", "Send trip details, reminders, and driver information to")}</legend>
                            {(["booker", "passenger"] as const).map((recipient) => (
                              <label key={recipient} className="rq-check rq-check--inline">
                                <input type="checkbox" checked={updateRecipients.includes(recipient)}
                                  onChange={(event) => setUpdateRecipients((current) => event.target.checked
                                    ? [...current, recipient]
                                    : current.filter((item) => item !== recipient))} />
                                {recipient === "booker" ? t("صاحب الحجز", "Booking owner") : t("المسافر", "Passenger")}
                                {recipient === "passenger" && !updateRecipients.includes("passenger") && <span>{t(" (سيتم إرسال التفاصيل لصاحب الحجز فقط)", " (details will go to the booking owner only)")}</span>}
                              </label>
                            ))}
                            <p>{t("السعر والتفاصيل المالية تُرسل لصاحب الحجز فقط.", "Fare and financial details are sent to the booking owner only.")}</p>
                          </fieldset>
                        )}
                      </div>
                    </div>

                    {!hourly && <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("العناوين", "Addresses")}
                      </div>
                      <div className="rq-details-body">
                        {address(true)}
                        {address(false)}
                      </div>
                    </div>}

                    {destinationAirport && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">{t("بيانات رحلة المغادرة (اختياري)", "Departure flight details (optional)")}</div>
                        <div className="rq-details-body rq-flight-fields">
                          {flightField("departureFlight", t("رقم رحلة المغادرة", "Departure flight number"), 20)}
                          {flightField("departureAirline", t("شركة الطيران", "Airline"))}
                          <fieldset className="rq-arrival">
                            <legend>{t("موعد الإقلاع بتوقيت مصر (اختياري)", "Takeoff time · Egypt time (optional)")}</legend>
                            <div className="rq-pair">
                              <DateField lang={lang} today={today} min={today} label={t("تاريخ الإقلاع", "Takeoff date")} value={form.departureDay} onChange={v => update("departureDay", v)} />
                              <TimeField lang={lang} label={t("وقت الإقلاع", "Takeoff time")} value={form.departureClock} onChange={v => update("departureClock", v)} />
                            </div>
                          </fieldset>
                          <div className="rq-field">
                            <label htmlFor="rq-departure-terminal">{t("صالة المغادرة (اختياري)", "Departure terminal (optional)")}</label>
                            <Select id="rq-departure-terminal" fitViewport value={form.departureTerminal} placeholder={t("اختر الصالة", "Select a terminal")}
                              options={[{value:"",label:t("اختر الصالة","Select a terminal")}, ...["1","2","3"].map(value=>({value,label:value})), {value:"Unknown",label:unknownTerminal}]}
                              onChange={v=>update("departureTerminal",v)} />
                          </div>
                        </div>
                      </div>
                    )}
                    {airport && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">
                          {t("بيانات رحلة الطيران", "Flight details")}
                        </div>
                        <div className="rq-details-body rq-flight-fields">
                          {flightField("flight", t("رقم الرحلة", "Flight number"), 20)}
                          {flightField("airline", t("شركة الطيران (اختياري)", "Airline (optional)"))}
                          <fieldset className="rq-arrival">
                            <legend>{t("موعد الوصول المتوقع بتوقيت مصر", "Expected arrival in Egypt local time")}</legend>
                            <div className="rq-pair">
                              <DateField lang={lang} today={today} min={pickupPreviousDay || today}
                                label={t("تاريخ الوصول", "Arrival date")}
                                value={form.arrivalDay} error={visibleError("arrivalDay")}
                                onChange={(v) => update("arrivalDay", v)}
                              />
                              <TimeField lang={lang}
                                label={t("وقت الوصول", "Arrival time")}
                                value={form.arrivalTime} error={visibleError("arrivalTime")}
                                onChange={(v) => update("arrivalTime", v)}
                              />
                            </div>
                          </fieldset>
                          {arrivalAfterPickup && (
                            <p className="rq-arrival-error" role="alert">
                              {t("موعد الاستلام يسبق وصول الطائرة. عدّل الموعدين قبل المتابعة.", "Pickup is scheduled before the flight arrives. Adjust the times before continuing.")}
                            </p>
                          )}
                          <div className="rq-field">
                            <label htmlFor="rq-terminal">{t("صالة الوصول (اختياري)", "Arrival terminal (optional)")}</label>
                            <Select id="rq-terminal" fitViewport value={form.terminal}
                              placeholder={t("اختر الصالة", "Select a terminal")}
                              options={[
                                { value: "", label: t("اختر الصالة", "Select a terminal") },
                                ...["1", "2", "3"].map(value => ({ value, label: value })),
                                { value: "Unknown", label: unknownTerminal },
                              ]}
                              onChange={v => update("terminal", v)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {(airport || destinationAirport) && <div className="rq-review-group">
                      <div className="rq-review-heading">{t("مرفقات الرحلة (اختياري)", "Trip attachments (optional)")}</div>
                      <div className="rq-details-body rq-flight-fields">
                        {airport && <label className="rq-field">
                          <span>{t("تذكرة الوصول · صورة أو PDF", "Arrival ticket · image or PDF")}</span>
                          <input ref={arrivalTicketInputRef} className="rq-input" type="file" accept="image/*,.pdf,application/pdf" onChange={(e) => setArrivalTicket(e.target.files?.[0] || null)} />
                          {arrivalTicket && <small className="flex items-center justify-between gap-2">{arrivalTicket.name}<button type="button" className="font-bold text-error underline" onClick={() => { setArrivalTicket(null); setArrivalCodeHidden(false); if (arrivalTicketInputRef.current) arrivalTicketInputRef.current.value = ""; }}>{t("إزالة الملف", "Remove file")}</button></small>}
                        </label>}
                        {airport && <label className="rq-check rq-check--inline">
                          <input type="checkbox" checked={arrivalCodeHidden} onChange={(e) => setArrivalCodeHidden(e.target.checked)} />
                          {t("رمز الحجز مغطى في النسخة المرفوعة", "Booking code is physically covered in the uploaded copy")}
                        </label>}
                        {destinationAirport && <label className="rq-field">
                          <span>{t("تذكرة المغادرة · صورة أو PDF", "Departure ticket · image or PDF")}</span>
                          <input ref={departureTicketInputRef} className="rq-input" type="file" accept="image/*,.pdf,application/pdf" onChange={(e) => setDepartureTicket(e.target.files?.[0] || null)} />
                          {departureTicket && <small className="flex items-center justify-between gap-2">{departureTicket.name}<button type="button" className="font-bold text-error underline" onClick={() => { setDepartureTicket(null); setDepartureCodeHidden(false); if (departureTicketInputRef.current) departureTicketInputRef.current.value = ""; }}>{t("إزالة الملف", "Remove file")}</button></small>}
                        </label>}
                        {destinationAirport && <label className="rq-check rq-check--inline">
                          <input type="checkbox" checked={departureCodeHidden} onChange={(e) => setDepartureCodeHidden(e.target.checked)} />
                          {t("رمز الحجز مغطى في النسخة المرفوعة", "Booking code is physically covered in the uploaded copy")}
                        </label>}
                        {airport && <>
                          <label className="rq-field">
                            <span>{t("صورة المسافر عند الاستلام (اختياري)", "Passenger photo at pickup (optional)")}</span>
                            <input ref={passengerPhotoInputRef} className="rq-input" type="file" accept="image/*,.pdf,application/pdf" capture="environment" onChange={(e) => { setPassengerPhoto(e.target.files?.[0] || null); setError(""); }} />
                            {passengerPhoto && <small className="flex items-center justify-between gap-2">{passengerPhoto.name}<button type="button" className="font-bold text-error underline" onClick={() => { setPassengerPhoto(null); setPhotoConsent(false); if (passengerPhotoInputRef.current) passengerPhotoInputRef.current.value = ""; }}>{t("إزالة الصورة", "Remove photo")}</button></small>}
                          </label>
                          <label className="rq-check rq-check--inline">
                            <input type="checkbox" required={!!passengerPhoto} aria-required={!!passengerPhoto} checked={photoConsent} onChange={(e) => { setPhotoConsent(e.target.checked); setError(""); }} />
                            {t("أوافق على مشاركة الصورة مع السائق المكلّف فقط وحذفها بعد الرحلة.", "I consent to sharing the photo only with the assigned driver and deleting it after the trip.")}{passengerPhoto && <b className="ms-1 text-error" aria-hidden="true">*</b>}
                          </label>
                          {photoConsent !== !!passengerPhoto && <p className="rq-field-error" role="alert">{passengerPhoto ? t("للمتابعة، وافق على مشاركة الصورة أو أزلها.", "To continue, consent to sharing the photo or remove it.") : t("حددت الموافقة دون إرفاق صورة. ارفع صورة المسافر من الحقل أعلاه أو ألغِ تحديد الموافقة.", "Consent is checked but no photo is attached. Upload the passenger photo in the field above or uncheck consent.")}</p>}
                        </>}
                        <p className="rq-help-text">{t("تُحفظ الملفات بشكل خاص، ويقتصر الوصول على صاحب الطلب والإدارة والسائق المكلّف. تُحذف بعد الرحلة.", "Files are private and accessible to the booking owner, administrators, and assigned driver only. They are deleted after the trip.")}</p>
                      </div>
                    </div>}

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("إضافات وملاحظات", "Extras & notes")}
                      </div>
                      <div className="rq-details-body">
                        {config?.extras.map((e) => (
                          <label className="rq-check" key={e.id}>
                            <input
                              type="checkbox"
                              checked={extras.includes(e.id)}
                              onChange={(event) =>
                                setExtras(
                                  event.target.checked
                                    ? [...extras, e.id]
                                    : extras.filter((id) => id !== e.id),
                                )
                              }
                            />
                            {e[lang]}
                            <bdi>{money(e.price)}</bdi>
                          </label>
                        ))}
                        <label className="rq-field">
                          {t(
                            "ملاحظات أو طلبات خاصة (اختياري)",
                            "Notes or special requests (optional)",
                          )}
                          <textarea
                            maxLength={1500}
                            className="rq-input"
                            rows={3}
                            value={form.notes}
                            onChange={(e) => update("notes", e.target.value)}
                          />
                        </label>
                      </div>
                    </div>

                    {result?.key === key && !quote && (
                      <button
                        type="button"
                        onClick={() => {
                          move(0);
                          reload();
                        }}
                      >
                        {t("أعد تحميل الأسعار", "Reload prices")}
                      </button>
                    )}
                  </div>
                )}
                {step === 2 && (
                  <div className="rq-review">
                    <h2>{t("راجع تفاصيل الرحلة", "Review your ride")}</h2>

                    {car && (
                      <div className="rq-review-mini-car">
                        <div className="rq-review-mini-car-visual">
                          <RidePhoto car={car} lang={lang} />
                        </div>
                        <div className="rq-review-mini-car-info">
                          <strong>{car.id}</strong>
                          <span>{models[car.id][lang]}</span>
                        </div>
                      </div>
                    )}

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("تفاصيل الرحلة", "Trip details")}
                      </div>
                      {row(t("نوع الحجز","Booking type"),modes[bookingMode])}
                      {hourly ? row(t("المدينة","City"),start) : row(t("المسار", "Route"), start + t(" ← ", " → ") + end)}
                      {row(t("الذهاب بتوقيت مصر", "Departure · Egypt time"), <bdi dir={lang === "ar" ? "rtl" : "ltr"}>{displayLocalDateTime(departure, lang)}</bdi>)}
                      {localRental && rentalHours && row(durationLabel, durationText(rentalHours))}
                      {hourlyEnd && row(t("موعد الانتهاء بتوقيت مصر", "End time · Egypt time"), <bdi dir={lang === "ar" ? "rtl" : "ltr"}>{displayLocalDateTime(hourlyEnd, lang)}</bdi>)}
                      {round && row(t("العودة بتوقيت مصر", "Return · Egypt time"), <bdi dir={lang === "ar" ? "rtl" : "ltr"}>{displayLocalDateTime(back, lang)}</bdi>)}
                      {row(t("الركاب", "Passengers"), passengers)}
                      {row(t("حقائب السفر", "Travel bags"), bags)}
                      {row(t("صغيرة / متوسطة / كبيرة","Small / medium / large"), <bdi dir="ltr">{bagSizes.small} / {bagSizes.medium} / {bagSizes.large}</bdi>)}
                      {seatBags && row(t("على المقاعد الخلفية","Secured on rear seats"),t("صغيرة","Small")+" "+seatBags.small+" · "+t("متوسطة","Medium")+" "+seatBags.medium)}
                      {selectedOffer && selectedOffer.saved > 0 && row(t("التوفير","Savings"),money(selectedOffer.saved))}
                      {row(t("حقائب ظهر مجانية", "Free backpack allowance"), passengers)}
                    </div>

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("بيانات التواصل", "Contact")}
                      </div>
                      {row(t("الاسم", "Name"), data.name)}
                      {row(t("الموبايل", "Phone"), data.phone)}
                      {row(t("البريد الإلكتروني", "Email"), data.email)}
                      {data.guestEmail && row(t("بريد المسافر", "Passenger email"), data.guestEmail)}
                      {row(t("المسافر", "Passenger"), data.guestName)}
                      {row(t("هاتف المسافر", "Passenger phone"), data.guestPhone)}
                    </div>

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("العناوين", "Addresses")}
                      </div>
                      {row(t("الاستلام", "Pickup"), data.pickup)}
                      {data.pin &&
                        row(
                          t("موقع الاستلام", "Pickup pin"),
                          <MapLink {...data.pin} locale={lang} />,
                        )}
                      {!hourly && row(t("الوصول", "Destination"), data.dropoff)}
                      {data.endPin &&
                        row(
                          t("موقع الوصول", "Destination pin"),
                          <MapLink {...data.endPin} locale={lang} />,
                        )}
                    </div>

                    {airport && (data.flight || data.airline || data.arrival || data.terminal) && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">
                          {t("بيانات الطيران", "Flight details")}
                        </div>
                        {row(t("رقم الرحلة", "Flight"), data.flight)}
                        {row(t("شركة الطيران (اختياري)", "Airline (optional)"), data.airline)}
                        {row(
                          t("الوصول المتوقع", "Expected arrival"),
                          data.arrival?.replace("T", " "),
                        )}
                        {row(t("الصالة", "Terminal"), data.terminal === "Unknown" ? unknownTerminal : data.terminal)}
                      </div>
                    )}

                    {data.notes && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">
                          {t("ملاحظات", "Notes")}
                        </div>
                        <p className="rq-review-note">{data.notes}</p>
                      </div>
                    )}
                  </div>
                )}
                {total}
                {step === 2 && (status === "anonymous" || needsLogin) && (
                  <p role="alert">
                    {t(
                      "سجّل الدخول ثم ارجع لهذه الصفحة لإرسال الطلب وحفظه في طلباتك.",
                      "Sign in, then return here to submit and track your request.",
                    )}{" "}
                  </p>
                )}
                {error && <p role="alert">{error}</p>}
              <aside className="rq-multi-vehicle-help">
                <div>
                  <strong>{t("تحتاج إلى أكثر من سيارة؟", "Need more than one vehicle?")}</strong>
                  <p>{t("تواصل معنا لنساعدك في تنسيق السيارات وتوزيع الركاب والحقائب.", "Contact us and we’ll help coordinate vehicles and distribute passengers and luggage.")}</p>
                </div>
                <div className="rq-multi-vehicle-actions">
                  <a className="rq-multi-whatsapp" href={`https://wa.me/${WHATSAPP_CONTACTS[0].digits}?text=${encodeURIComponent(t("أرغب في حجز أكثر من سيارة لخدمة الليموزين.", "I’d like to book more than one vehicle for limousine service."))}`} target="_blank" rel="noopener noreferrer">
                    {t("واتساب", "WhatsApp")}
                  </a>
                  <a className="rq-multi-call" href={`tel:+${WHATSAPP_CONTACTS[1].digits}`}>
                    {t("اتصال", "Call")}
                  </a>
                </div>
              </aside>
                <div className="rq-actions">
                  {step > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => move(step - 1)}
                    >
                      {step === 2 ? t("تعديل", "Edit") : t("رجوع", "Back")}
                    </button>
                  )}
                  {step === 2 && (status === "anonymous" || needsLogin) ? (
                    <a
                      className="rq-help"
                      href={`/${lang}/signin?next=/${lang}/account/requests`}
                      target="_blank"
                      rel="noopener"
                    >
                      {t("سجّل الدخول لإرسال الطلب", "Sign in to submit")}
                    </a>
                  ) : (
                    <button
                      type="submit"
                      disabled={busy || !quote?.available || !counts || (step === 0 && !tripReady) || (step === 2 && !!airport && (photoConsent !== !!passengerPhoto))}
                    >
                      {busy
                        ? t("جارٍ الإرسال…", "Sending…")
                        : step === 2
                          ? t("إرسال طلب الحجز", "Send booking request")
                          : step === 1
                            ? t("مراجعة الطلب", "Review request")
                            : t("متابعة الحجز", "Continue booking")}
                      <ArrowIcon size={20} />
                    </button>
                  )}
                </div>
                <p className="rq-hint text-center">
                  {preview
                    ? hourly ? t("اختر المدينة والمدة لعرض السعر.", "Select a city and duration to see the fare.")
                      : t("اختر مكان الاستلام والوجهة لعرض السعر.", "Select pickup and destination to see the fare.")
                    : estimated
                    ? t(
                        "السعر تقديري. سنؤكد السعر والتوافر معك قبل الحجز.",
                        "Estimated fare. We’ll confirm the price and availability before booking.",
                      )
                    : t(
                        "لا يلزم الدفع الآن. سنتواصل معك لتأكيد الحجز.",
                        "No payment now. We’ll contact you to confirm your ride.",
                      )}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Required() {
  return <span className="text-error" aria-hidden="true"> *</span>;
}

const pad = (n: number) => String(n).padStart(2, "0");

function nextMinute(time: string) {
  const [h, m] = time.split(":").map(Number);
  return m === 59 ? pad(h + 1) + ":00" : pad(h) + ":" + pad(m + 1);
}

function RidePhoto({ car, lang }: { car: Car; lang: "ar" | "en" }) {
  const fallback = `/fleet/${car.id}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={car.image || fallback} alt={models[car.id][lang]}
      onError={e => {
        if (e.currentTarget.getAttribute("src") !== fallback) e.currentTarget.src = fallback;
      }}
    />
  );
}
