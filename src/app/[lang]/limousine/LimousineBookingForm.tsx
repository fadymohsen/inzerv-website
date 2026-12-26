"use client";

import { useEffect, useState } from "react";
import { Field, inputClass, selectClass, describedBy } from "@/components/forms";
import { buttonClass } from "@/components/Button";
import { Spinner } from "@/components/Icons";
import { ApiError } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";

// ── Types ────────────────────────────────────────────────────────────────────

type TripType = "within_city" | "intercity" | "airport_pickup" | "airport_dropoff";

interface BookingPayload {
  tripType: TripType;
  tripDate: string;
  tripTime: string;
  pickupAddress: string;
  dropoffAddress: string;
  passengerCount: number;
  largeBagCount: number;
  smallBagCount: number;
  hasChildren: boolean;
  childrenCount: number;
  childSeatQty: number;
  hasSpecialBaggage: boolean;
  specialBaggageNote: string;
  notes: string;
  // airport-specific
  airportName: string;
  terminal: string;
  meetAndGreetSign: boolean;
  nameOnSign: string;
  flightNumber: string;
  // contact
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
}

// ── i18n strings ─────────────────────────────────────────────────────────────

const copy = {
  en: {
    tripType: "Trip type",
    tripTypes: {
      airport_pickup: "Airport Pickup",
      airport_dropoff: "Airport Drop-off",
      within_city: "Within City",
      intercity: "Intercity",
    },
    tripDate: "Date",
    tripTime: "Time",
    tripTimeHint: {
      airport_pickup: "Expected arrival time",
      airport_dropoff: "Requested pickup time",
      within_city: "Requested pickup time",
      intercity: "Requested pickup time",
    },
    pickupAddress: "Pickup location",
    pickupPlaceholder: "Street address",
    dropoffAddress: "Drop-off location",
    dropoffPlaceholder: "Street address",
    passengerCount: "Number of passengers",
    largeBagCount: "Large bags",
    smallBagCount: "Small / carry-on bags",
    hasChildren: "Travelling with children?",
    childrenCount: "Number of children",
    childSeatQty: "Child seats needed",
    hasSpecialBaggage: "Special baggage?",
    specialBaggageNote: "Describe special baggage",
    specialBaggagePlaceholder: "e.g. bicycle, wheelchair, sports equipment",
    notes: "Notes (optional)",
    notesPlaceholder: "Any extra requirements for your trip",
    airportSection: "Airport details",
    airportName: "Airport",
    airportPlaceholder: "e.g. Cairo International Airport",
    terminal: "Terminal or building",
    terminalPlaceholder: "e.g. Terminal 2",
    meetAndGreetSign: "Meet-and-greet sign?",
    nameOnSign: "Name to display on sign",
    nameOnSignPlaceholder: "Full name",
    flightNumber: "Flight number (optional)",
    flightNumberPlaceholder: "e.g. MS 777",
    contactSection: "Your contact details",
    passengerName: "Full name",
    passengerPhone: "Phone number",
    passengerEmail: "Email (optional)",
    yes: "Yes",
    no: "No",
    submit: "Submit booking request",
    submitting: "Submitting…",
    successTitle: "Booking request received",
    successText: "We'll review your request and get back to you shortly. Your reference number is:",
    errorDefault: "Something went wrong. Please try again.",
    required: "Required",
  },
  ar: {
    tripType: "نوع الرحلة",
    tripTypes: {
      airport_pickup: "استقبال مطاري",
      airport_dropoff: "توصيل إلى المطار",
      within_city: "داخل المدينة",
      intercity: "بين المدن",
    },
    tripDate: "التاريخ",
    tripTime: "الوقت",
    tripTimeHint: {
      airport_pickup: "وقت الوصول المتوقع",
      airport_dropoff: "وقت الانطلاق المطلوب",
      within_city: "وقت الانطلاق المطلوب",
      intercity: "وقت الانطلاق المطلوب",
    },
    pickupAddress: "موقع الانطلاق",
    pickupPlaceholder: "العنوان",
    dropoffAddress: "موقع الوجهة",
    dropoffPlaceholder: "العنوان",
    passengerCount: "عدد الركاب",
    largeBagCount: "الحقائب الكبيرة",
    smallBagCount: "حقائب الكابينة",
    hasChildren: "السفر مع أطفال؟",
    childrenCount: "عدد الأطفال",
    childSeatQty: "كراسي الأطفال المطلوبة",
    hasSpecialBaggage: "أمتعة خاصة؟",
    specialBaggageNote: "وصف الأمتعة الخاصة",
    specialBaggagePlaceholder: "مثال: دراجة، كرسي متحرك، معدات رياضية",
    notes: "ملاحظات (اختياري)",
    notesPlaceholder: "أي متطلبات إضافية لرحلتك",
    airportSection: "تفاصيل المطار",
    airportName: "المطار",
    airportPlaceholder: "مثال: مطار القاهرة الدولي",
    terminal: "الصالة أو المبنى",
    terminalPlaceholder: "مثال: الصالة 2",
    meetAndGreetSign: "لافتة استقبال؟",
    nameOnSign: "الاسم على اللافتة",
    nameOnSignPlaceholder: "الاسم الكامل",
    flightNumber: "رقم الرحلة (اختياري)",
    flightNumberPlaceholder: "مثال: MS 777",
    contactSection: "بيانات التواصل",
    passengerName: "الاسم الكامل",
    passengerPhone: "رقم الهاتف",
    passengerEmail: "البريد الإلكتروني (اختياري)",
    yes: "نعم",
    no: "لا",
    submit: "إرسال طلب الحجز",
    submitting: "جاري الإرسال…",
    successTitle: "تم استلام طلب الحجز",
    successText: "سنراجع طلبك ونتواصل معك قريباً. رقم المرجع:",
    errorDefault: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    required: "مطلوب",
  },
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

const isAirport = (t: TripType) =>
  t === "airport_pickup" || t === "airport_dropoff";

const defaultPayload = (): BookingPayload => ({
  tripType: "airport_pickup",
  tripDate: "",
  tripTime: "",
  pickupAddress: "",
  dropoffAddress: "",
  passengerCount: 1,
  largeBagCount: 0,
  smallBagCount: 0,
  hasChildren: false,
  childrenCount: 0,
  childSeatQty: 0,
  hasSpecialBaggage: false,
  specialBaggageNote: "",
  notes: "",
  airportName: "",
  terminal: "",
  meetAndGreetSign: false,
  nameOnSign: "",
  flightNumber: "",
  passengerName: "",
  passengerPhone: "",
  passengerEmail: "",
});

// ── Component ────────────────────────────────────────────────────────────────

export function LimousineBookingForm({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [today, setToday] = useState("");
  const [form, setForm] = useState<BookingPayload>(defaultPayload);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingPayload, string>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");

  // Deferred to client — avoids blocking prerender with new Date()
  useEffect(() => {
    setToday(new Date().toISOString().split("T")[0]);
  }, []);

  const set = <K extends keyof BookingPayload>(key: K, value: BookingPayload[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const clearError = (key: keyof BookingPayload) =>
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });

  function validate(): boolean {
    const e: Partial<Record<keyof BookingPayload, string>> = {};
    const req = t.required;
    if (!form.tripDate) e.tripDate = req;
    if (!form.tripTime) e.tripTime = req;
    if (!form.pickupAddress.trim()) e.pickupAddress = req;
    if (!form.dropoffAddress.trim()) e.dropoffAddress = req;
    if (form.passengerCount < 1) e.passengerCount = req;
    if (!form.passengerName.trim()) e.passengerName = req;
    if (!form.passengerPhone.trim()) e.passengerPhone = req;
    if (isAirport(form.tripType) && !form.airportName.trim()) e.airportName = req;
    if (form.hasSpecialBaggage && !form.specialBaggageNote.trim()) e.specialBaggageNote = req;
    if (form.meetAndGreetSign && !form.nameOnSign.trim()) e.nameOnSign = req;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setStatus("loading");
    setErrorMsg("");

    // Build the payload — omit empty optionals
    const body: Record<string, unknown> = {
      tripType: form.tripType,
      tripDate: form.tripDate,
      tripTime: form.tripTime,
      pickupAddress: form.pickupAddress.trim(),
      dropoffAddress: form.dropoffAddress.trim(),
      passengerCount: form.passengerCount,
      largeBagCount: form.largeBagCount,
      smallBagCount: form.smallBagCount,
      hasChildren: form.hasChildren,
      hasSpecialBaggage: form.hasSpecialBaggage,
      passengerName: form.passengerName.trim(),
      passengerPhone: form.passengerPhone.trim(),
    };
    if (form.hasChildren) {
      body.childrenCount = form.childrenCount;
      body.childSeatQty = form.childSeatQty;
    }
    if (form.hasSpecialBaggage && form.specialBaggageNote.trim()) {
      body.specialBaggageNote = form.specialBaggageNote.trim();
    }
    if (form.notes.trim()) body.notes = form.notes.trim();
    if (form.passengerEmail.trim()) body.passengerEmail = form.passengerEmail.trim();
    if (isAirport(form.tripType)) {
      body.airportName = form.airportName.trim();
      if (form.terminal.trim()) body.terminal = form.terminal.trim();
      body.meetAndGreetSign = form.meetAndGreetSign;
      if (form.meetAndGreetSign && form.nameOnSign.trim()) body.nameOnSign = form.nameOnSign.trim();
      if (form.flightNumber.trim()) body.flightNumber = form.flightNumber.trim();
    }

    try {
      const res = await fetch("/api/limousine/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json() as { referenceNumber?: string; message?: string };
      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? (data.message as string[]).join(", ")
          : (data.message ?? t.errorDefault);
        throw new ApiError(msg, res.status);
      }
      setReferenceNumber(data.referenceNumber ?? "");
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : t.errorDefault);
      setStatus("error");
    }
  }

  // ── Success screen ───────────────────────────────────────────────────────

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-line bg-bg-light p-8 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-turquoise/15 text-turquoise">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <p className="text-xl font-semibold text-navy">{t.successTitle}</p>
        <p className="mt-2 text-ink-muted">{t.successText}</p>
        {referenceNumber && (
          <p className="mt-3 font-mono text-lg font-bold tracking-wider text-navy">
            {referenceNumber}
          </p>
        )}
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* Trip type */}
      <Field id="tripType" label={t.tripType} required requiredLabel={t.required}>
        <select
          id="tripType"
          className={selectClass}
          value={form.tripType}
          onChange={(e) => { set("tripType", e.target.value as TripType); clearError("tripType"); }}
        >
          {(["airport_pickup", "airport_dropoff", "within_city", "intercity"] as TripType[]).map((v) => (
            <option key={v} value={v}>{t.tripTypes[v]}</option>
          ))}
        </select>
      </Field>

      {/* Date + Time */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="tripDate" label={t.tripDate} error={errors.tripDate} required requiredLabel={t.required}>
          <input
            id="tripDate"
            type="date"
            className={inputClass}
            aria-invalid={!!errors.tripDate}
            aria-describedby={describedBy("tripDate", !!errors.tripDate, false)}
            value={form.tripDate}
            min={today}
            onChange={(e) => { set("tripDate", e.target.value); clearError("tripDate"); }}
          />
        </Field>
        <Field
          id="tripTime"
          label={t.tripTime}
          hint={t.tripTimeHint[form.tripType]}
          error={errors.tripTime}
          required
          requiredLabel={t.required}
        >
          <input
            id="tripTime"
            type="time"
            className={inputClass}
            aria-invalid={!!errors.tripTime}
            aria-describedby={describedBy("tripTime", !!errors.tripTime, true)}
            value={form.tripTime}
            onChange={(e) => { set("tripTime", e.target.value); clearError("tripTime"); }}
          />
        </Field>
      </div>

      {/* Addresses */}
      <Field id="pickupAddress" label={t.pickupAddress} error={errors.pickupAddress} required requiredLabel={t.required}>
        <input
          id="pickupAddress"
          type="text"
          className={inputClass}
          placeholder={t.pickupPlaceholder}
          aria-invalid={!!errors.pickupAddress}
          aria-describedby={describedBy("pickupAddress", !!errors.pickupAddress, false)}
          value={form.pickupAddress}
          onChange={(e) => { set("pickupAddress", e.target.value); clearError("pickupAddress"); }}
        />
      </Field>

      <Field id="dropoffAddress" label={t.dropoffAddress} error={errors.dropoffAddress} required requiredLabel={t.required}>
        <input
          id="dropoffAddress"
          type="text"
          className={inputClass}
          placeholder={t.dropoffPlaceholder}
          aria-invalid={!!errors.dropoffAddress}
          aria-describedby={describedBy("dropoffAddress", !!errors.dropoffAddress, false)}
          value={form.dropoffAddress}
          onChange={(e) => { set("dropoffAddress", e.target.value); clearError("dropoffAddress"); }}
        />
      </Field>

      {/* Passengers + Bags */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="passengerCount" label={t.passengerCount} error={errors.passengerCount} required requiredLabel={t.required}>
          <input
            id="passengerCount"
            type="number"
            min={1}
            max={99}
            className={inputClass}
            aria-invalid={!!errors.passengerCount}
            value={form.passengerCount}
            onChange={(e) => { set("passengerCount", Math.max(1, Number(e.target.value))); clearError("passengerCount"); }}
          />
        </Field>
        <Field id="largeBagCount" label={t.largeBagCount}>
          <input
            id="largeBagCount"
            type="number"
            min={0}
            max={99}
            className={inputClass}
            value={form.largeBagCount}
            onChange={(e) => set("largeBagCount", Math.max(0, Number(e.target.value)))}
          />
        </Field>
        <Field id="smallBagCount" label={t.smallBagCount}>
          <input
            id="smallBagCount"
            type="number"
            min={0}
            max={99}
            className={inputClass}
            value={form.smallBagCount}
            onChange={(e) => set("smallBagCount", Math.max(0, Number(e.target.value)))}
          />
        </Field>
      </div>

      {/* Children */}
      <div>
        <p className="mb-2 text-sm font-medium">{t.hasChildren}</p>
        <div className="flex gap-3">
          {([true, false] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => { set("hasChildren", v); if (!v) { set("childrenCount", 0); set("childSeatQty", 0); } }}
              className={`min-h-11 rounded-btn border px-5 text-sm font-medium transition-colors ${
                form.hasChildren === v
                  ? "border-navy bg-navy text-white"
                  : "border-line bg-white text-navy hover:border-navy/40"
              }`}
            >
              {v ? t.yes : t.no}
            </button>
          ))}
        </div>
        {form.hasChildren && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="childrenCount" label={t.childrenCount}>
              <input
                id="childrenCount"
                type="number"
                min={1}
                max={99}
                className={inputClass}
                value={form.childrenCount}
                onChange={(e) => set("childrenCount", Math.max(1, Number(e.target.value)))}
              />
            </Field>
            <Field id="childSeatQty" label={t.childSeatQty}>
              <input
                id="childSeatQty"
                type="number"
                min={0}
                max={99}
                className={inputClass}
                value={form.childSeatQty}
                onChange={(e) => set("childSeatQty", Math.max(0, Number(e.target.value)))}
              />
            </Field>
          </div>
        )}
      </div>

      {/* Special baggage */}
      <div>
        <p className="mb-2 text-sm font-medium">{t.hasSpecialBaggage}</p>
        <div className="flex gap-3">
          {([true, false] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => { set("hasSpecialBaggage", v); if (!v) set("specialBaggageNote", ""); }}
              className={`min-h-11 rounded-btn border px-5 text-sm font-medium transition-colors ${
                form.hasSpecialBaggage === v
                  ? "border-navy bg-navy text-white"
                  : "border-line bg-white text-navy hover:border-navy/40"
              }`}
            >
              {v ? t.yes : t.no}
            </button>
          ))}
        </div>
        {form.hasSpecialBaggage && (
          <div className="mt-4">
            <Field id="specialBaggageNote" label={t.specialBaggageNote} error={errors.specialBaggageNote} required requiredLabel={t.required}>
              <input
                id="specialBaggageNote"
                type="text"
                className={inputClass}
                placeholder={t.specialBaggagePlaceholder}
                aria-invalid={!!errors.specialBaggageNote}
                value={form.specialBaggageNote}
                onChange={(e) => { set("specialBaggageNote", e.target.value); clearError("specialBaggageNote"); }}
              />
            </Field>
          </div>
        )}
      </div>

      {/* Airport-specific fields */}
      {isAirport(form.tripType) && (
        <div className="rounded-xl border border-turquoise/30 bg-turquoise/5 p-5">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-turquoise">
            {t.airportSection}
          </p>
          <div className="flex flex-col gap-4">
            <Field id="airportName" label={t.airportName} error={errors.airportName} required requiredLabel={t.required}>
              <input
                id="airportName"
                type="text"
                className={inputClass}
                placeholder={t.airportPlaceholder}
                aria-invalid={!!errors.airportName}
                aria-describedby={describedBy("airportName", !!errors.airportName, false)}
                value={form.airportName}
                onChange={(e) => { set("airportName", e.target.value); clearError("airportName"); }}
              />
            </Field>
            <Field id="terminal" label={t.terminal}>
              <input
                id="terminal"
                type="text"
                className={inputClass}
                placeholder={t.terminalPlaceholder}
                value={form.terminal}
                onChange={(e) => set("terminal", e.target.value)}
              />
            </Field>
            {form.tripType === "airport_pickup" && (
              <>
                <div>
                  <p className="mb-2 text-sm font-medium">{t.meetAndGreetSign}</p>
                  <div className="flex gap-3">
                    {([true, false] as const).map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        onClick={() => { set("meetAndGreetSign", v); if (!v) set("nameOnSign", ""); }}
                        className={`min-h-11 rounded-btn border px-5 text-sm font-medium transition-colors ${
                          form.meetAndGreetSign === v
                            ? "border-navy bg-navy text-white"
                            : "border-line bg-white text-navy hover:border-navy/40"
                        }`}
                      >
                        {v ? t.yes : t.no}
                      </button>
                    ))}
                  </div>
                  {form.meetAndGreetSign && (
                    <div className="mt-3">
                      <Field id="nameOnSign" label={t.nameOnSign} error={errors.nameOnSign} required requiredLabel={t.required}>
                        <input
                          id="nameOnSign"
                          type="text"
                          className={inputClass}
                          placeholder={t.nameOnSignPlaceholder}
                          aria-invalid={!!errors.nameOnSign}
                          value={form.nameOnSign}
                          onChange={(e) => { set("nameOnSign", e.target.value); clearError("nameOnSign"); }}
                        />
                      </Field>
                    </div>
                  )}
                </div>
                <Field id="flightNumber" label={t.flightNumber}>
                  <input
                    id="flightNumber"
                    type="text"
                    className={inputClass}
                    placeholder={t.flightNumberPlaceholder}
                    value={form.flightNumber}
                    onChange={(e) => set("flightNumber", e.target.value.toUpperCase())}
                  />
                </Field>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      <Field id="notes" label={t.notes}>
        <textarea
          id="notes"
          rows={3}
          className={`${inputClass} min-h-[unset] resize-none py-3`}
          placeholder={t.notesPlaceholder}
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
        />
      </Field>

      {/* Contact */}
      <div className="rounded-xl border border-line bg-bg-light p-5">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-muted">
          {t.contactSection}
        </p>
        <div className="flex flex-col gap-4">
          <Field id="passengerName" label={t.passengerName} error={errors.passengerName} required requiredLabel={t.required}>
            <input
              id="passengerName"
              type="text"
              className={inputClass}
              aria-invalid={!!errors.passengerName}
              aria-describedby={describedBy("passengerName", !!errors.passengerName, false)}
              value={form.passengerName}
              onChange={(e) => { set("passengerName", e.target.value); clearError("passengerName"); }}
            />
          </Field>
          <Field id="passengerPhone" label={t.passengerPhone} error={errors.passengerPhone} required requiredLabel={t.required}>
            <input
              id="passengerPhone"
              type="tel"
              className={inputClass}
              aria-invalid={!!errors.passengerPhone}
              aria-describedby={describedBy("passengerPhone", !!errors.passengerPhone, false)}
              value={form.passengerPhone}
              onChange={(e) => { set("passengerPhone", e.target.value); clearError("passengerPhone"); }}
            />
          </Field>
          <Field id="passengerEmail" label={t.passengerEmail}>
            <input
              id="passengerEmail"
              type="email"
              className={inputClass}
              value={form.passengerEmail}
              onChange={(e) => set("passengerEmail", e.target.value)}
            />
          </Field>
        </div>
      </div>

      {/* Error */}
      {status === "error" && (
        <p role="alert" className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
          {errorMsg || t.errorDefault}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === "loading"}
        className={buttonClass("primary", "min-h-14 text-base")}
      >
        {status === "loading" ? (
          <>
            <Spinner size={18} />
            {t.submitting}
          </>
        ) : (
          t.submit
        )}
      </button>
    </form>
  );
}
