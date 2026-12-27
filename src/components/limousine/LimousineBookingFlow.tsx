"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buttonClass } from "@/components/Button";
import { BackIcon, CheckIcon } from "@/components/Icons";
import { useSession } from "@/components/SessionProvider";
import type { Dict } from "@/dictionaries/en";
import { account, ApiError, isSafePaymentUrl, limousine } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import {
  clearLimousineDraft,
  loadLimousineDraft,
  saveLimousineDraft,
  type LimousineDraft,
} from "@/lib/limousine-draft";
import type {
  LimousineAirport,
  LimousineBooking,
  LimousineMeta,
  LimousineQuoteCategory,
  LimousineQuoteRequest,
  LimousineQuoteResponse,
  LimousineTripType,
} from "@/lib/types";
import { AirportFieldsGroup } from "./AirportFieldsGroup";
import { BookingReviewStep } from "./BookingReviewStep";
import { EligibleCategoryGrid } from "./EligibleCategoryGrid";
import { FloatingPriceCard } from "./FloatingPriceCard";
import { LocationMapPicker } from "./LocationMapPicker";

const FALLBACK_AIRPORTS: LimousineAirport[] = [
  {
    id: "cai",
    code: "CAI",
    nameEn: "Cairo International Airport",
    nameAr: "مطار القاهرة الدولي",
    lat: 30.1219,
    lng: 31.4056,
    terminals: ["Terminal 1", "Terminal 2", "Terminal 3", "Seasonal Terminal"],
  },
  {
    id: "hbe",
    code: "HBE",
    nameEn: "Borg El Arab International Airport",
    nameAr: "مطار برج العرب الدولي",
    lat: 30.9177,
    lng: 29.6964,
    terminals: ["Terminal 1", "Terminal 2"],
  },
  {
    id: "spx",
    code: "SPX",
    nameEn: "Sphinx International Airport",
    nameAr: "مطار سفنكس الدولي",
    lat: 30.1097,
    lng: 30.8944,
    terminals: ["Main Terminal"],
  },
  {
    id: "hrg",
    code: "HRG",
    nameEn: "Hurghada International Airport",
    nameAr: "مطار الغردقة الدولي",
    lat: 27.1783,
    lng: 33.7994,
    terminals: ["Terminal 1", "Terminal 2"],
  },
  {
    id: "ssh",
    code: "SSH",
    nameEn: "Sharm El Sheikh International Airport",
    nameAr: "مطار شرم الشيخ الدولي",
    lat: 27.9773,
    lng: 34.395,
    terminals: ["Terminal 1", "Terminal 2"],
  },
];

function defaultTripDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function haversineKm(
  lat1: number | null,
  lng1: number | null,
  lat2: number | null,
  lng2: number | null,
): number | null {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function LimousineBookingFlow({
  locale,
  t,
}: {
  locale: Locale;
  t: Dict["limousine"];
}) {
  const w = t.wizard;
  const { status: authStatus, user } = useSession();

  const [meta, setMeta] = useState<LimousineMeta>({
    airports: FALLBACK_AIRPORTS,
    zones: [],
    addons: [],
  });

  // Core wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [today, setToday] = useState<string>("");
  const [tripDate, setTripDate] = useState<string>("");
  const [tripTime, setTripTime] = useState<string>("12:00");

  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupLat, setPickupLat] = useState<number | null>(null);
  const [pickupLng, setPickupLng] = useState<number | null>(null);
  const [pickupAirportId, setPickupAirportId] = useState<string | null>(null);

  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffLat, setDropoffLat] = useState<number | null>(null);
  const [dropoffLng, setDropoffLng] = useState<number | null>(null);
  const [dropoffAirportId, setDropoffAirportId] = useState<string | null>(null);

  const [passengerCount, setPassengerCount] = useState(1);
  const [largeBagCount, setLargeBagCount] = useState(1);
  const [smallBagCount, setSmallBagCount] = useState(1);
  const [hasSpecialBaggage, setHasSpecialBaggage] = useState(false);
  const [specialBaggageNote, setSpecialBaggageNote] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childrenCount, setChildrenCount] = useState(1);
  const [childSeatQty, setChildSeatQty] = useState(0);
  const [notes, setNotes] = useState("");

  // Conditional airport group
  const [airportId, setAirportId] = useState("");
  const [terminal, setTerminal] = useState("");
  const [meetAndGreetSign, setMeetAndGreetSign] = useState(false);
  const [nameOnSign, setNameOnSign] = useState("");
  const [flightNumber, setFlightNumber] = useState("");

  // Live quote & selection
  const [quote, setQuote] = useState<LimousineQuoteResponse | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<LimousineQuoteCategory | null>(null);

  // Contact & review
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "wallet">("card");
  const [agreed, setAgreed] = useState(false);

  // Errors & submission
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});
  const [step3Errors, setStep3Errors] = useState<{
    passengerName?: string;
    passengerPhone?: string;
    agree?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitPhase, setSubmitPhase] = useState<"idle" | "creating" | "redirecting">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<LimousineBooking | null>(null);

  const restoredRef = useRef(false);

  // Load metadata (airports, zones, addons, policies)
  useEffect(() => {
    limousine
      .meta()
      .then((m) => {
        setMeta({
          airports: m.airports?.length ? m.airports : FALLBACK_AIRPORTS,
          zones: m.zones ?? [],
          addons: m.addons ?? [],
          policyHints: m.policyHints,
          illustrativeNoticeEn: m.illustrativeNoticeEn,
          illustrativeNoticeAr: m.illustrativeNoticeAr,
        });
      })
      .catch(() => {
        /* keep fallback airports */
      });
  }, []);

  // Restore draft from sessionStorage (survives guest sign-in redirect or language switch)
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const nowDate = new Date().toISOString().slice(0, 10);
    setToday(nowDate);
    const saved = loadLimousineDraft();
    if (!saved) {
      setTripDate(defaultTripDate());
      return;
    }
    setStep(saved.step);
    setTripDate(saved.tripDate || defaultTripDate());
    if (saved.tripTime) setTripTime(saved.tripTime);
    setPickupAddress(saved.pickupAddress ?? "");
    setPickupLat(saved.pickupLat ?? null);
    setPickupLng(saved.pickupLng ?? null);
    setPickupAirportId(saved.pickupAirportId ?? null);
    setDropoffAddress(saved.dropoffAddress ?? "");
    setDropoffLat(saved.dropoffLat ?? null);
    setDropoffLng(saved.dropoffLng ?? null);
    setDropoffAirportId(saved.dropoffAirportId ?? null);
    setPassengerCount(saved.passengerCount ?? 1);
    setLargeBagCount(saved.largeBagCount ?? 1);
    setSmallBagCount(saved.smallBagCount ?? 1);
    setHasSpecialBaggage(!!saved.hasSpecialBaggage);
    setSpecialBaggageNote(saved.specialBaggageNote ?? "");
    setHasChildren(!!saved.hasChildren);
    setChildrenCount(saved.childrenCount ?? 1);
    setChildSeatQty(saved.childSeatQty ?? 0);
    setNotes(saved.notes ?? "");
    setAirportId(saved.airportId ?? "");
    setTerminal(saved.terminal ?? "");
    setMeetAndGreetSign(!!saved.meetAndGreetSign);
    setNameOnSign(saved.nameOnSign ?? "");
    setFlightNumber(saved.flightNumber ?? "");
    if (saved.selectedQuoteCategory) {
      setSelectedCategory(saved.selectedQuoteCategory);
    }
    if (saved.passengerName) setPassengerName(saved.passengerName);
    if (saved.passengerPhone) setPassengerPhone(saved.passengerPhone);
    if (saved.passengerEmail) setPassengerEmail(saved.passengerEmail);
    if (saved.paymentMethod) setPaymentMethod(saved.paymentMethod);
  }, []);

  // Prefill contact info from authenticated profile if empty
  useEffect(() => {
    if (authStatus !== "authenticated" || !user) return;
    if (!passengerName) {
      setPassengerName(`${user.firstName} ${user.lastName}`.trim());
    }
    if (!passengerEmail && user.email) {
      setPassengerEmail(user.email);
    }
    if (!passengerPhone) {
      account
        .profile()
        .then((p) => {
          if (p.phone) setPassengerPhone((prev) => prev || p.phone);
        })
        .catch(() => {});
    }
  }, [authStatus, user, passengerName, passengerEmail, passengerPhone]);

  // Derived trip type
  const isAirportPickup = Boolean(pickupAirportId);
  const isAirportDropoff = !isAirportPickup && Boolean(dropoffAirportId);
  const isAirportTrip = isAirportPickup || isAirportDropoff;

  const tripType: LimousineTripType = useMemo(() => {
    if (isAirportPickup) return "airport_pickup";
    if (isAirportDropoff) return "airport_dropoff";
    const km = haversineKm(pickupLat, pickupLng, dropoffLat, dropoffLng);
    if (km != null && km > 65) return "intercity";
    return "within_city";
  }, [isAirportPickup, isAirportDropoff, pickupLat, pickupLng, dropoffLat, dropoffLng]);

  // Keep airportId synced with pickup/dropoff airport selection
  useEffect(() => {
    if (pickupAirportId) {
      setAirportId(pickupAirportId);
    } else if (dropoffAirportId) {
      setAirportId(dropoffAirportId);
      // Meet-and-greet is airport pickup ONLY
      setMeetAndGreetSign(false);
      setNameOnSign("");
    } else {
      setAirportId("");
      setTerminal("");
      setMeetAndGreetSign(false);
      setNameOnSign("");
      setFlightNumber("");
    }
  }, [pickupAirportId, dropoffAirportId]);

  const buildDraft = useCallback(
    (): LimousineDraft => ({
      step,
      tripDate,
      tripTime,
      pickupAddress,
      pickupLat,
      pickupLng,
      pickupAirportId,
      dropoffAddress,
      dropoffLat,
      dropoffLng,
      dropoffAirportId,
      passengerCount,
      largeBagCount,
      smallBagCount,
      hasSpecialBaggage,
      specialBaggageNote,
      hasChildren,
      childrenCount,
      childSeatQty,
      notes,
      airportId,
      terminal,
      meetAndGreetSign,
      nameOnSign,
      flightNumber,
      selectedCategoryId: selectedCategory?.id ?? null,
      selectedQuoteCategory: selectedCategory,
      passengerName,
      passengerPhone,
      passengerEmail,
      paymentMethod,
    }),
    [
      step,
      tripDate,
      tripTime,
      pickupAddress,
      pickupLat,
      pickupLng,
      pickupAirportId,
      dropoffAddress,
      dropoffLat,
      dropoffLng,
      dropoffAirportId,
      passengerCount,
      largeBagCount,
      smallBagCount,
      hasSpecialBaggage,
      specialBaggageNote,
      hasChildren,
      childrenCount,
      childSeatQty,
      notes,
      airportId,
      terminal,
      meetAndGreetSign,
      nameOnSign,
      flightNumber,
      selectedCategory,
      passengerName,
      passengerPhone,
      passengerEmail,
      paymentMethod,
    ],
  );

  // Auto-save draft to sessionStorage
  useEffect(() => {
    if (!restoredRef.current) return;
    saveLimousineDraft(buildDraft());
  }, [buildDraft]);

  const hasRoute =
    pickupAddress.trim().length > 0 && dropoffAddress.trim().length > 0;

  const buildQuotePayload = useCallback(
    (): LimousineQuoteRequest => ({
      tripType,
      tripDate,
      tripTime,
      pickupAddress: pickupAddress.trim(),
      pickupLat: pickupLat ?? undefined,
      pickupLng: pickupLng ?? undefined,
      dropoffAddress: dropoffAddress.trim(),
      dropoffLat: dropoffLat ?? undefined,
      dropoffLng: dropoffLng ?? undefined,
      airportId: airportId || undefined,
      passengerCount,
      largeBagCount,
      smallBagCount,
      hasChildren,
      childrenCount: hasChildren ? childrenCount : 0,
      childSeatQty: hasChildren ? childSeatQty : 0,
      hasSpecialBaggage,
      specialBaggageNote: hasSpecialBaggage ? specialBaggageNote.trim() : undefined,
      meetAndGreetSign: isAirportPickup ? meetAndGreetSign : false,
    }),
    [
      tripType,
      tripDate,
      tripTime,
      pickupAddress,
      pickupLat,
      pickupLng,
      dropoffAddress,
      dropoffLat,
      dropoffLng,
      airportId,
      passengerCount,
      largeBagCount,
      smallBagCount,
      hasChildren,
      childrenCount,
      childSeatQty,
      hasSpecialBaggage,
      specialBaggageNote,
      isAirportPickup,
      meetAndGreetSign,
    ],
  );

  const fetchQuote = useCallback(async () => {
    if (!hasRoute || !tripDate || !tripTime) return;
    setQuoting(true);
    setQuoteError(null);
    try {
      const res = await limousine.quote(buildQuotePayload());
      setQuote(res);
      // Keep selected category synced with refreshed prices, or clear if no longer eligible
      setSelectedCategory((prev) => {
        if (!prev) return null;
        return res.eligibleCategories.find((c) => c.id === prev.id) ?? null;
      });
    } catch (err) {
      setQuoteError(err instanceof ApiError ? err.message : w.quoteError);
    } finally {
      setQuoting(false);
    }
  }, [hasRoute, tripDate, tripTime, buildQuotePayload, w.quoteError]);

  // Debounced live quote whenever route/date/time/capacity/addons change
  useEffect(() => {
    if (!hasRoute || !tripDate || !tripTime) {
      setQuote(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void fetchQuote();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [hasRoute, tripDate, tripTime, fetchQuote]);

  function validateStep1(): boolean {
    const errs: Record<string, string> = {};
    if (!tripDate) errs.tripDate = w.errors.dateRequired;
    if (!tripTime) errs.tripTime = w.errors.timeRequired;
    if (!pickupAddress.trim()) errs.pickup = w.errors.pickupRequired;
    if (!dropoffAddress.trim()) errs.dropoff = w.errors.dropoffRequired;
    if (
      pickupAddress.trim() &&
      dropoffAddress.trim() &&
      pickupAddress.trim().toLowerCase() === dropoffAddress.trim().toLowerCase()
    ) {
      errs.dropoff = w.errors.sameLocation;
    }
    if (isAirportTrip && !airportId) {
      errs.airport = w.errors.airportRequired;
    }
    if (isAirportPickup && meetAndGreetSign && !nameOnSign.trim()) {
      errs.nameOnSign = w.errors.signNameRequired;
    }
    if (hasSpecialBaggage && !specialBaggageNote.trim()) {
      errs.specialBaggageNote = w.errors.specialBaggageRequired;
    }
    setStep1Errors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleContinueFromStep1() {
    if (!validateStep1()) return;
    setStep(2);
    void fetchQuote();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleContinueFromStep2() {
    if (!selectedCategory) return;
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleConfirmBooking() {
    if (!selectedCategory) return;
    const errs: { passengerName?: string; passengerPhone?: string; agree?: string } = {};
    if (!passengerName.trim()) errs.passengerName = w.errors.passengerNameRequired;
    if (!passengerPhone.trim()) errs.passengerPhone = w.errors.passengerPhoneRequired;
    if (!agreed) errs.agree = w.errors.agreeRequired;
    setStep3Errors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setSubmitPhase("creating");
    setSubmitError(null);

    try {
      const selectedAirport = meta.airports.find((a) => a.id === airportId) ?? null;
      const booking = await limousine.createBooking({
        ...buildQuotePayload(),
        categoryId: selectedCategory.id,
        airportName: selectedAirport
          ? locale === "ar"
            ? selectedAirport.nameAr
            : selectedAirport.nameEn
          : undefined,
        terminal: terminal.trim() || undefined,
        nameOnSign: isAirportPickup && meetAndGreetSign ? nameOnSign.trim() : undefined,
        flightNumber: flightNumber.trim() || undefined,
        notes: notes.trim() || undefined,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
        passengerEmail: passengerEmail.trim() || undefined,
      });

      if (booking.status === "awaiting_payment") {
        setSubmitPhase("redirecting");
        try {
          const payment = await limousine.pay(booking.id, paymentMethod, locale);
          if (payment.checkoutUrl && isSafePaymentUrl(payment.checkoutUrl)) {
            clearLimousineDraft();
            window.location.assign(payment.checkoutUrl);
            return;
          }
        } catch {
          // Booking is created — show confirmation screen so user can pay from My Requests
        }
      }

      clearLimousineDraft();
      setCreatedBooking(booking);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : w.errors.generic);
    } finally {
      setSubmitting(false);
      setSubmitPhase("idle");
    }
  }

  // Confirmation screen (for bookings not redirecting to external gateway)
  if (createdBooking) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 text-center lg:py-24">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-turquoise text-navy">
          <CheckIcon size={32} />
        </span>
        <h1 className="mt-8 text-3xl font-semibold text-navy sm:text-4xl">
          {w.confirmedTitle}
        </h1>
        <p dir="ltr" className="tabular mt-4 text-2xl font-bold text-navy">
          {createdBooking.referenceNumber}
        </p>
        <p className="mx-auto mt-4 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
          {w.confirmedSub}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/${locale}/account/requests`}
            className={buttonClass("primary")}
          >
            {w.viewMyRequests}
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreatedBooking(null);
              setStep(1);
              setSelectedCategory(null);
            }}
            className={buttonClass("outline")}
          >
            {w.bookAnother}
          </button>
        </div>
      </div>
    );
  }

  const timeLabel = isAirportPickup
    ? w.expectedArrivalTime
    : w.requestedPickupTime;
  const timeHint = isAirportPickup
    ? w.expectedArrivalHint
    : w.requestedPickupHint;
  const selectedAirport = meta.airports.find((a) => a.id === airportId) ?? null;
  const equivalentNotice = w.equivalentNotice;

  return (
    <div className="mx-auto max-w-4xl px-5 pb-32 pt-10 lg:px-8 lg:pt-14">
      {/* Header */}
      <div className="mb-8">
        <Link
          href={`/${locale}/limousine`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-navy"
        >
          <BackIcon size={16} />
          {t.breadcrumbLabel}
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-navy sm:text-4xl">
          {w.title}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">{w.sub}</p>
      </div>

      {/* 3-Step Indicator */}
      <ol className="mb-8 grid grid-cols-3 gap-2 sm:gap-4" aria-label="Steps">
        {w.steps.map((label, idx) => {
          const num = (idx + 1) as 1 | 2 | 3;
          const active = step === num;
          const done = step > num;
          const clickable = done || (num === 2 && hasRoute) || (num === 3 && !!selectedCategory);
          return (
            <li key={num}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && setStep(num)}
                className={`flex min-h-12 w-full items-center gap-2 rounded-xl border px-2.5 py-2.5 text-start transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.98] sm:gap-2.5 sm:px-3 sm:py-3 ${
                  active
                    ? "border-turquoise bg-turquoise/10 text-navy"
                    : done
                      ? "border-navy/20 bg-white text-navy hover:border-turquoise"
                      : "border-line bg-bg-light text-ink-muted"
                }`}
              >
                <span
                  className={`tabular flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    active || done
                      ? "bg-navy text-white"
                      : "bg-line text-ink-muted"
                  }`}
                >
                  {done ? <CheckIcon size={13} /> : num}
                </span>
                <span className="truncate text-xs font-semibold sm:text-sm">
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* ── STEP 1: TRIP DETAILS ── */}
      {step === 1 && (
        <div className="flex flex-col gap-6">
          {/* Route */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-navy">{w.routeHeading}</h2>
            <div className="flex flex-col gap-5">
              <LocationMapPicker
                id="limo-pickup"
                label={w.pickupLabel}
                placeholder={w.pickupPlaceholder}
                address={pickupAddress}
                lat={pickupLat}
                lng={pickupLng}
                airportId={pickupAirportId}
                airports={meta.airports}
                locale={locale}
                t={w}
                error={step1Errors.pickup}
                onChange={(next) => {
                  setPickupAddress(next.address);
                  setPickupLat(next.lat);
                  setPickupLng(next.lng);
                  setPickupAirportId(next.airportId);
                  setStep1Errors((e) => ({ ...e, pickup: "" }));
                }}
              />

              <LocationMapPicker
                id="limo-dropoff"
                label={w.dropoffLabel}
                placeholder={w.dropoffPlaceholder}
                address={dropoffAddress}
                lat={dropoffLat}
                lng={dropoffLng}
                airportId={dropoffAirportId}
                airports={meta.airports}
                locale={locale}
                t={w}
                error={step1Errors.dropoff}
                onChange={(next) => {
                  setDropoffAddress(next.address);
                  setDropoffLat(next.lat);
                  setDropoffLng(next.lng);
                  setDropoffAirportId(next.airportId);
                  setStep1Errors((e) => ({ ...e, dropoff: "" }));
                }}
              />
            </div>
          </div>

          {/* Date & Adaptive Time */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-navy">{w.scheduleHeading}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="limo-date" className="text-sm font-semibold text-navy">
                  {w.dateLabel} <span className="text-error">*</span>
                </label>
                <input
                  id="limo-date"
                  type="date"
                  dir="ltr"
                  min={today || undefined}
                  value={tripDate}
                  onChange={(e) => {
                    setTripDate(e.target.value);
                    setStep1Errors((err) => ({ ...err, tripDate: "" }));
                  }}
                  className={`min-h-12 rounded-btn border bg-white px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none ${
                    step1Errors.tripDate ? "border-error" : "border-line"
                  }`}
                />
                {step1Errors.tripDate && (
                  <p className="text-xs font-medium text-error">{step1Errors.tripDate}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="limo-time" className="text-sm font-semibold text-navy">
                  {timeLabel} <span className="text-error">*</span>
                </label>
                <input
                  id="limo-time"
                  type="time"
                  dir="ltr"
                  value={tripTime}
                  onChange={(e) => {
                    setTripTime(e.target.value);
                    setStep1Errors((err) => ({ ...err, tripTime: "" }));
                  }}
                  className={`min-h-12 rounded-btn border bg-white px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none ${
                    step1Errors.tripTime ? "border-error" : "border-line"
                  }`}
                />
                <p className="text-xs text-ink-muted">{timeHint}</p>
                {step1Errors.tripTime && (
                  <p className="text-xs font-medium text-error">{step1Errors.tripTime}</p>
                )}
              </div>
            </div>
          </div>

          {/* Conditional Airport Group */}
          <AirportFieldsGroup
            isAirportPickup={isAirportPickup}
            isAirportDropoff={isAirportDropoff}
            airports={meta.airports}
            addons={meta.addons}
            airportId={airportId}
            terminal={terminal}
            meetAndGreetSign={meetAndGreetSign}
            nameOnSign={nameOnSign}
            flightNumber={flightNumber}
            locale={locale}
            t={w}
            errors={{
              airport: step1Errors.airport,
              nameOnSign: step1Errors.nameOnSign,
            }}
            onChange={(patch) => {
              if (patch.airportId !== undefined) setAirportId(patch.airportId);
              if (patch.terminal !== undefined) setTerminal(patch.terminal);
              if (patch.meetAndGreetSign !== undefined)
                setMeetAndGreetSign(patch.meetAndGreetSign);
              if (patch.nameOnSign !== undefined) setNameOnSign(patch.nameOnSign);
              if (patch.flightNumber !== undefined)
                setFlightNumber(patch.flightNumber);
              setStep1Errors((e) => ({ ...e, airport: "", nameOnSign: "" }));
            }}
          />

          {/* Passengers, Baggage, Children & Notes */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-navy">
              {w.capacityHeading}
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <StepperField
                label={w.passengersLabel}
                value={passengerCount}
                min={1}
                max={20}
                required
                onChange={setPassengerCount}
              />
              <StepperField
                label={w.largeBagsLabel}
                value={largeBagCount}
                min={0}
                max={20}
                onChange={setLargeBagCount}
              />
              <StepperField
                label={w.smallBagsLabel}
                value={smallBagCount}
                min={0}
                max={20}
                onChange={setSmallBagCount}
              />
            </div>

            {/* Special Baggage */}
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-bg-light p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-navy">
                  {w.specialBaggageLabel}
                </span>
                <YesNoToggle
                  value={hasSpecialBaggage}
                  yesLabel={w.yes}
                  noLabel={w.no}
                  onChange={(v) => {
                    setHasSpecialBaggage(v);
                    if (!v) setSpecialBaggageNote("");
                  }}
                />
              </div>
              {hasSpecialBaggage && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="limo-special-bag"
                    className="text-xs font-semibold text-navy"
                  >
                    {w.specialBaggageDescLabel} <span className="text-error">*</span>
                  </label>
                  <input
                    id="limo-special-bag"
                    type="text"
                    value={specialBaggageNote}
                    onChange={(e) => {
                      setSpecialBaggageNote(e.target.value);
                      setStep1Errors((err) => ({ ...err, specialBaggageNote: "" }));
                    }}
                    placeholder={w.specialBaggageDescPlaceholder}
                    className={`min-h-11 rounded-btn border bg-white px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none ${
                      step1Errors.specialBaggageNote ? "border-error" : "border-line"
                    }`}
                  />
                  {step1Errors.specialBaggageNote && (
                    <p className="text-xs font-medium text-error">
                      {step1Errors.specialBaggageNote}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Children & Child Seats */}
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line bg-bg-light p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-navy">
                  {w.childrenLabel}
                </span>
                <YesNoToggle
                  value={hasChildren}
                  yesLabel={w.yes}
                  noLabel={w.no}
                  onChange={(v) => {
                    setHasChildren(v);
                    if (!v) {
                      setChildrenCount(1);
                      setChildSeatQty(0);
                    }
                  }}
                />
              </div>
              {hasChildren && (
                <div className="grid gap-4 pt-1 sm:grid-cols-2">
                  <StepperField
                    label={w.childrenCountLabel}
                    value={childrenCount}
                    min={1}
                    max={10}
                    onChange={setChildrenCount}
                  />
                  <StepperField
                    label={w.childSeatsLabel}
                    value={childSeatQty}
                    min={0}
                    max={6}
                    onChange={setChildSeatQty}
                  />
                </div>
              )}
            </div>

            {/* Optional Notes */}
            <div className="mt-5 flex flex-col gap-1.5">
              <label htmlFor="limo-notes" className="text-sm font-semibold text-navy">
                {w.notesLabel}
              </label>
              <textarea
                id="limo-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={w.notesPlaceholder}
                className="rounded-btn border border-line px-3.5 py-2.5 text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleContinueFromStep1}
              className={buttonClass("primary", "min-h-13 px-8 text-base")}
            >
              {w.seeCategories}
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2: ELIGIBLE CATEGORIES ONLY ── */}
      {step === 2 && (
        <div className="flex flex-col gap-6">
          <EligibleCategoryGrid
            loading={quoting}
            error={quoteError}
            quote={quote}
            selectedCategoryId={selectedCategory?.id ?? null}
            equivalentNotice={equivalentNotice}
            locale={locale}
            t={t}
            onSelect={(item) => setSelectedCategory(item)}
            onRetry={() => void fetchQuote()}
            onEditDetails={() => setStep(1)}
          />

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={buttonClass("outline", "min-h-12 px-6 text-sm")}
            >
              <BackIcon size={16} />
              {w.back}
            </button>
            <button
              type="button"
              disabled={!selectedCategory}
              onClick={handleContinueFromStep2}
              className={buttonClass("primary", "min-h-12 px-8 text-sm")}
            >
              {w.next}
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: REVIEW & PAY ── */}
      {step === 3 && selectedCategory && (
        <div className="flex flex-col gap-6">
          <BookingReviewStep
            locale={locale}
            t={t}
            authStatus={authStatus}
            tripType={tripType}
            tripDate={tripDate}
            tripTime={tripTime}
            pickupAddress={pickupAddress}
            dropoffAddress={dropoffAddress}
            passengerCount={passengerCount}
            largeBagCount={largeBagCount}
            smallBagCount={smallBagCount}
            hasSpecialBaggage={hasSpecialBaggage}
            specialBaggageNote={specialBaggageNote}
            hasChildren={hasChildren}
            childrenCount={childrenCount}
            childSeatQty={childSeatQty}
            notes={notes}
            airport={selectedAirport}
            terminal={terminal}
            meetAndGreetSign={meetAndGreetSign}
            nameOnSign={nameOnSign}
            flightNumber={flightNumber}
            selectedCategory={selectedCategory}
            passengerName={passengerName}
            passengerPhone={passengerPhone}
            passengerEmail={passengerEmail}
            paymentMethod={paymentMethod}
            agreed={agreed}
            submitting={submitting}
            submitPhase={submitPhase}
            error={submitError}
            fieldErrors={step3Errors}
            onContactChange={(patch) => {
              if (patch.passengerName !== undefined)
                setPassengerName(patch.passengerName);
              if (patch.passengerPhone !== undefined)
                setPassengerPhone(patch.passengerPhone);
              if (patch.passengerEmail !== undefined)
                setPassengerEmail(patch.passengerEmail);
              setStep3Errors({});
            }}
            onPaymentMethodChange={setPaymentMethod}
            onAgreeChange={(checked) => {
              setAgreed(checked);
              setStep3Errors((e) => ({ ...e, agree: undefined }));
            }}
            onBeforeAuthRedirect={() => saveLimousineDraft(buildDraft())}
            onSubmit={() => void handleConfirmBooking()}
          />

          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => setStep(2)}
              className={buttonClass("outline", "min-h-12 px-6 text-sm")}
            >
              <BackIcon size={16} />
              {w.back}
            </button>
          </div>
        </div>
      )}

      {/* Auto-Appearing FloatingPriceCard */}
      <FloatingPriceCard
        visible={hasRoute}
        step={step}
        loading={quoting}
        quote={quote}
        selectedCategory={step >= 2 ? selectedCategory : null}
        locale={locale}
        t={w}
        onPrimaryAction={
          step === 1
            ? handleContinueFromStep1
            : step === 2
              ? handleContinueFromStep2
              : undefined
        }
        primaryLabel={step === 1 ? w.seeCategories : w.next}
        primaryDisabled={step === 2 && !selectedCategory}
      />
    </div>
  );
}

function StepperField({
  label,
  value,
  min,
  max,
  required,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  required?: boolean;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-bg-light p-3.5">
      <span className="text-xs font-semibold text-navy">
        {label} {required && <span className="text-error">*</span>}
      </span>
      <div className="mt-1 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Decrease ${label}`}
          className="flex size-11 items-center justify-center rounded-lg border border-line bg-white text-base font-bold text-navy transition-[transform,background-color,border-color] duration-150 ease-out hover:border-navy/40 active:scale-95 disabled:opacity-40 disabled:active:scale-100"
        >
          −
        </button>
        <span dir="ltr" className="tabular tabular-nums text-base font-bold text-navy">
          {value}
        </span>
        <button
          type="button"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`Increase ${label}`}
          className="flex size-11 items-center justify-center rounded-lg border border-line bg-white text-base font-bold text-navy transition-[transform,background-color,border-color] duration-150 ease-out hover:border-navy/40 active:scale-95 disabled:opacity-40 disabled:active:scale-100"
        >
          +
        </button>
      </div>
    </div>
  );
}

function YesNoToggle({
  value,
  yesLabel,
  noLabel,
  onChange,
}: {
  value: boolean;
  yesLabel: string;
  noLabel: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="inline-flex rounded-btn border border-line bg-white p-1">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`min-h-10 min-w-[44px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
          value ? "bg-navy text-white" : "text-ink-muted hover:text-navy"
        }`}
      >
        {yesLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`min-h-10 min-w-[44px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
          !value ? "bg-navy text-white" : "text-ink-muted hover:text-navy"
        }`}
      >
        {noLabel}
      </button>
    </div>
  );
}
