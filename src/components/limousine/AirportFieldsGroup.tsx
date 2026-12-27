"use client";

import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { LimousineAddon, LimousineAirport } from "@/lib/types";

type Props = {
  isAirportPickup: boolean;
  isAirportDropoff: boolean;
  airports: LimousineAirport[];
  addons: LimousineAddon[];
  airportId: string;
  terminal: string;
  meetAndGreetSign: boolean;
  nameOnSign: string;
  flightNumber: string;
  locale: Locale;
  t: Dict["limousine"]["wizard"];
  errors: { airport?: string; nameOnSign?: string };
  onChange: (patch: {
    airportId?: string;
    terminal?: string;
    meetAndGreetSign?: boolean;
    nameOnSign?: string;
    flightNumber?: string;
  }) => void;
};

export function AirportFieldsGroup({
  isAirportPickup,
  isAirportDropoff,
  airports,
  addons,
  airportId,
  terminal,
  meetAndGreetSign,
  nameOnSign,
  flightNumber,
  locale,
  t,
  errors,
  onChange,
}: Props) {
  if (!isAirportPickup && !isAirportDropoff) return null;

  const selectedAirport = airports.find((a) => a.id === airportId) ?? null;
  const terminals = selectedAirport?.terminals ?? [];
  const meetAddon = addons.find(
    (a) => a.key === "meet_and_greet" || a.key === "meet_and_greet_sign",
  );
  const currency = locale === "ar" ? "ج.م" : "EGP";

  return (
    <div className="rounded-2xl border border-turquoise/35 bg-turquoise/5 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-turquoise/20 text-navy">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2v0A1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
        </span>
        <h3 className="text-base font-semibold text-navy">{t.airportHeading}</h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Airport selector */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="limo-airport" className="text-sm font-semibold text-navy">
            {t.airportLabel} <span className="text-error">*</span>
          </label>
          <select
            id="limo-airport"
            value={airportId}
            onChange={(e) => onChange({ airportId: e.target.value, terminal: "" })}
            className={`min-h-12 rounded-btn border bg-white px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none ${
              errors.airport ? "border-error" : "border-line"
            }`}
          >
            <option value="">{t.airportLabel}</option>
            {airports.map((a) => (
              <option key={a.id} value={a.id}>
                {locale === "ar" ? a.nameAr : a.nameEn} ({a.code})
              </option>
            ))}
          </select>
          {errors.airport && <p className="text-xs font-medium text-error">{errors.airport}</p>}
        </div>

        {/* Terminal / Building */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="limo-terminal" className="text-sm font-semibold text-navy">
            {t.terminalLabel}
          </label>
          {terminals.length > 0 ? (
            <select
              id="limo-terminal"
              value={terminal}
              onChange={(e) => onChange({ terminal: e.target.value })}
              className="min-h-12 rounded-btn border border-line bg-white px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none"
            >
              <option value="">{t.terminalPlaceholder}</option>
              {terminals.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="limo-terminal"
              type="text"
              value={terminal}
              onChange={(e) => onChange({ terminal: e.target.value })}
              placeholder={t.terminalPlaceholder}
              className="min-h-12 rounded-btn border border-line bg-white px-3.5 text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none"
            />
          )}
        </div>

        {/* Flight Number — ALWAYS optional, never blocks booking */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="limo-flight" className="text-sm font-semibold text-navy">
              {t.flightNumberLabel}
            </label>
            <span className="text-xs text-ink-muted">{t.flightNumberOptional}</span>
          </div>
          <input
            id="limo-flight"
            type="text"
            dir="ltr"
            value={flightNumber}
            onChange={(e) => onChange({ flightNumber: e.target.value })}
            placeholder={t.flightNumberPlaceholder}
            className="min-h-12 rounded-btn border border-line bg-white px-3.5 text-start text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none"
          />
        </div>

        {/* Meet-and-greet sign — Airport Pickup ONLY */}
        {isAirportPickup && (
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-navy">{t.meetAndGreetLabel}</p>
                {meetAddon && meetAddon.price > 0 && (
                  <p dir="ltr" className="tabular mt-0.5 text-start text-xs font-medium text-turquoise">
                    +{Number(meetAddon.price).toLocaleString("en-EG")} {currency}
                  </p>
                )}
              </div>
              <div className="inline-flex rounded-btn border border-line bg-bg-light p-1">
                <button
                  type="button"
                  onClick={() => onChange({ meetAndGreetSign: true })}
                  className={`min-h-10 min-w-[44px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
                    meetAndGreetSign ? "bg-navy text-white" : "text-ink-muted hover:text-navy"
                  }`}
                >
                  {t.meetAndGreetYes}
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ meetAndGreetSign: false, nameOnSign: "" })}
                  className={`min-h-10 min-w-[44px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
                    !meetAndGreetSign ? "bg-navy text-white" : "text-ink-muted hover:text-navy"
                  }`}
                >
                  {t.meetAndGreetNo}
                </button>
              </div>
            </div>

            {meetAndGreetSign && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="limo-sign-name" className="text-sm font-semibold text-navy">
                  {t.nameOnSignLabel} <span className="text-error">*</span>
                </label>
                <input
                  id="limo-sign-name"
                  type="text"
                  value={nameOnSign}
                  onChange={(e) => onChange({ nameOnSign: e.target.value })}
                  placeholder={t.nameOnSignPlaceholder}
                  className={`min-h-11 rounded-btn border bg-white px-3.5 text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none ${
                    errors.nameOnSign ? "border-error" : "border-line"
                  }`}
                />
                {errors.nameOnSign && (
                  <p className="text-xs font-medium text-error">{errors.nameOnSign}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
