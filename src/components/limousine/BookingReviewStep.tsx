"use client";

import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Spinner } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type {
  LimousineAirport,
  LimousineQuoteCategory,
  LimousineTripType,
} from "@/lib/types";

type Props = {
  locale: Locale;
  t: Dict["limousine"];
  authStatus: "loading" | "authenticated" | "anonymous";
  tripType: LimousineTripType;
  tripDate: string;
  tripTime: string;
  pickupAddress: string;
  dropoffAddress: string;
  passengerCount: number;
  largeBagCount: number;
  smallBagCount: number;
  hasSpecialBaggage: boolean;
  specialBaggageNote: string;
  hasChildren: boolean;
  childrenCount: number;
  childSeatQty: number;
  notes: string;
  airport: LimousineAirport | null;
  terminal: string;
  meetAndGreetSign: boolean;
  nameOnSign: string;
  flightNumber: string;
  selectedCategory: LimousineQuoteCategory;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  paymentMethod: "card" | "wallet";
  agreed: boolean;
  submitting: boolean;
  submitPhase: "idle" | "creating" | "redirecting";
  error: string | null;
  fieldErrors: { passengerName?: string; passengerPhone?: string; agree?: string };
  onContactChange: (patch: {
    passengerName?: string;
    passengerPhone?: string;
    passengerEmail?: string;
  }) => void;
  onPaymentMethodChange: (method: "card" | "wallet") => void;
  onAgreeChange: (checked: boolean) => void;
  onBeforeAuthRedirect: () => void;
  onSubmit: () => void;
};

export function BookingReviewStep({
  locale,
  t,
  authStatus,
  tripType,
  tripDate,
  tripTime,
  pickupAddress,
  dropoffAddress,
  passengerCount,
  largeBagCount,
  smallBagCount,
  hasSpecialBaggage,
  specialBaggageNote,
  hasChildren,
  childrenCount,
  childSeatQty,
  notes,
  airport,
  terminal,
  meetAndGreetSign,
  nameOnSign,
  flightNumber,
  selectedCategory,
  passengerName,
  passengerPhone,
  passengerEmail,
  paymentMethod,
  agreed,
  submitting,
  submitPhase,
  error,
  fieldErrors,
  onContactChange,
  onPaymentMethodChange,
  onAgreeChange,
  onBeforeAuthRedirect,
  onSubmit,
}: Props) {
  const w = t.wizard;
  const currency = locale === "ar" ? "ج.م" : "EGP";
  const b = selectedCategory.price;
  const total = Number(b?.totalAmount ?? 0);
  const catName =
    locale === "ar"
      ? selectedCategory.nameAr
      : selectedCategory.nameEn;

  const isAirportPickup = tripType === "airport_pickup";
  const timeLabel = isAirportPickup
    ? w.expectedArrivalTime
    : w.requestedPickupTime;

  const returnNext = encodeURIComponent(`/${locale}/limousine/book`);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold text-navy">{w.step3Title}</h2>
        <p className="mt-1.5 text-sm text-ink-muted">{w.step3Sub}</p>
      </div>

      {/* Trip Summary */}
      <div className="rounded-2xl border border-line bg-bg-light p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-navy">{w.tripSummaryTitle}</h3>
          <span className="rounded-full bg-navy/10 px-3 py-1 text-xs font-semibold text-navy">
            {w.tripTypeLabels[tripType] ?? tripType}
          </span>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Row label={w.dateLabel} value={tripDate} dir="ltr" />
          <Row label={timeLabel} value={tripTime} dir="ltr" />
          <Row label={w.pickupLabel} value={pickupAddress} full />
          <Row label={w.dropoffLabel} value={dropoffAddress} full />
          <Row label={t.galleryTitle} value={catName} />
          <Row
            label={w.passengersLabel}
            value={`${passengerCount} · ${largeBagCount} ${locale === "ar" ? "كبيرة" : "L"} / ${smallBagCount} ${locale === "ar" ? "صغيرة" : "S"}`}
          />
          {airport && (
            <Row
              label={w.airportLabel}
              value={`${locale === "ar" ? airport.nameAr : airport.nameEn} (${airport.code})${terminal ? ` — ${terminal}` : ""}`}
            />
          )}
          {flightNumber && <Row label={w.flightNumberLabel} value={flightNumber} dir="ltr" />}
          {isAirportPickup && meetAndGreetSign && (
            <Row label={w.nameOnSignLabel} value={nameOnSign} />
          )}
          {hasChildren && (
            <Row
              label={w.childrenLabel}
              value={`${childrenCount} (${w.childSeatsLabel}: ${childSeatQty})`}
            />
          )}
          {hasSpecialBaggage && specialBaggageNote && (
            <Row label={w.specialBaggageDescLabel} value={specialBaggageNote} full />
          )}
          {notes && <Row label={w.notesLabel} value={notes} full />}
        </dl>
      </div>

      {/* Transparent Itemized Price Breakdown */}
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h3 className="mb-4 text-base font-semibold text-navy">{w.breakdownTitle}</h3>
        <div className="flex flex-col gap-2.5 text-sm">
          <PriceLine label={w.baseFare} amount={Number(b?.baseFare ?? 0)} currency={currency} />
          {Number(b?.distanceCharge ?? 0) > 0 && (
            <PriceLine
              label={w.distanceCharge}
              amount={Number(b.distanceCharge)}
              currency={currency}
            />
          )}
          {Number(b?.surcharge ?? 0) > 0 && (
            <PriceLine
              label={
                (locale === "ar" ? b?.surchargeLabelAr : b?.surchargeLabelEn) ||
                w.surcharge
              }
              amount={Number(b.surcharge)}
              currency={currency}
            />
          )}
          {b?.addons?.map((addon) => (
            <PriceLine
              key={addon.key}
              label={`${locale === "ar" ? addon.labelAr : addon.labelEn}${addon.quantity > 1 ? ` ×${addon.quantity}` : ""}`}
              amount={Number(addon.total)}
              currency={currency}
            />
          ))}

          <div className="mt-2 border-t border-line pt-3">
            <PriceLine label={w.totalLabel} amount={total} currency={currency} bold />
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-muted">{w.noHiddenFees}</p>
      </div>

      {/* Auth Gate for Guests */}
      {authStatus === "anonymous" ? (
        <div className="rounded-2xl border border-turquoise/40 bg-turquoise/5 p-6 text-center">
          <h3 className="text-lg font-semibold text-navy">{w.signInTitle}</h3>
          <p className="mx-auto mt-2 max-w-[46ch] text-sm text-ink-muted">{w.signInSub}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/signin?next=${returnNext}`}
              onClick={onBeforeAuthRedirect}
              className={buttonClass("primary", "min-h-12 px-7 text-sm")}
            >
              {w.signInBtn}
            </Link>
            <Link
              href={`/${locale}/signup?next=${returnNext}`}
              onClick={onBeforeAuthRedirect}
              className={buttonClass("outline", "min-h-12 px-7 text-sm")}
            >
              {w.createAccountBtn}
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Passenger Contact Info */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-base font-semibold text-navy">{w.contactHeading}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="limo-pax-name" className="text-sm font-semibold text-navy">
                  {w.passengerNameLabel} <span className="text-error">*</span>
                </label>
                <input
                  id="limo-pax-name"
                  type="text"
                  value={passengerName}
                  onChange={(e) => onContactChange({ passengerName: e.target.value })}
                  className={`min-h-12 rounded-btn border px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none ${
                    fieldErrors.passengerName ? "border-error" : "border-line"
                  }`}
                />
                {fieldErrors.passengerName && (
                  <p className="text-xs font-medium text-error">{fieldErrors.passengerName}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="limo-pax-phone" className="text-sm font-semibold text-navy">
                  {w.passengerPhoneLabel} <span className="text-error">*</span>
                </label>
                <input
                  id="limo-pax-phone"
                  type="tel"
                  dir="ltr"
                  value={passengerPhone}
                  onChange={(e) => onContactChange({ passengerPhone: e.target.value })}
                  className={`min-h-12 rounded-btn border px-3.5 text-start text-sm text-navy focus:border-turquoise focus:outline-none ${
                    fieldErrors.passengerPhone ? "border-error" : "border-line"
                  }`}
                />
                {fieldErrors.passengerPhone && (
                  <p className="text-xs font-medium text-error">{fieldErrors.passengerPhone}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label htmlFor="limo-pax-email" className="text-sm font-semibold text-navy">
                  {w.passengerEmailLabel}
                </label>
                <input
                  id="limo-pax-email"
                  type="email"
                  dir="ltr"
                  value={passengerEmail}
                  onChange={(e) => onContactChange({ passengerEmail: e.target.value })}
                  className="min-h-12 rounded-btn border border-line px-3.5 text-start text-sm text-navy focus:border-turquoise focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h3 className="mb-3 text-base font-semibold text-navy">{w.paymentMethodTitle}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["card", "wallet"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onPaymentMethodChange(m)}
                  className={`flex min-h-12 items-center justify-between rounded-btn border-2 px-4 py-3.5 text-sm font-semibold transition-[transform,border-color,background-color,color] duration-150 ease-out active:scale-[0.98] ${
                    paymentMethod === m
                      ? "border-turquoise bg-turquoise/5 text-navy"
                      : "border-line text-ink-muted hover:border-navy/40"
                  }`}
                >
                  <span>{m === "card" ? w.card : w.wallet}</span>
                  <span
                    className={`size-4 rounded-full border-2 ${
                      paymentMethod === m
                        ? "border-turquoise bg-turquoise"
                        : "border-line"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Terms */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-bg-light p-4 text-sm text-navy">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => onAgreeChange(e.target.checked)}
              className="mt-1 size-4 accent-navy"
            />
            <span>{w.agreeTerms}</span>
          </label>
          {fieldErrors.agree && (
            <p className="text-xs font-medium text-error">{fieldErrors.agree}</p>
          )}

          {error && (
            <div className="rounded-xl border border-error/40 bg-error/5 px-4 py-3 text-sm font-medium text-error">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={submitting || authStatus === "loading"}
            onClick={onSubmit}
            className={buttonClass("primary", "min-h-14 w-full text-base")}
          >
            {submitting ? (
              <>
                <Spinner size={18} />
                {submitPhase === "redirecting" ? w.redirectingPayment : w.submitting}
              </>
            ) : total > 0 ? (
              w.confirmAndPay.replace(
                "{amount}",
                `${total.toLocaleString("en-EG")} ${currency}`,
              )
            ) : (
              w.confirmBooking
            )}
          </button>
        </>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  dir,
  full,
}: {
  label: string;
  value: string;
  dir?: string;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd dir={dir} className="mt-0.5 font-medium text-navy">
        {value}
      </dd>
    </div>
  );
}

function PriceLine({
  label,
  amount,
  currency,
  bold,
}: {
  label: string;
  amount: number;
  currency: string;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between ${
        bold ? "text-base font-bold text-navy" : "text-ink-muted"
      }`}
    >
      <span>{label}</span>
      <span dir="ltr" className="tabular tabular-nums">
        {amount.toLocaleString("en-EG")} {currency}
      </span>
    </div>
  );
}
