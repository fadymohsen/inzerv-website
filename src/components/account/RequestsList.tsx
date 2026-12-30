"use client";

import { MapLink } from "@/components/limousine/MapLink";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/Button";
import { CarIcon, ChevronDownIcon, DocumentIcon, PhoneIcon, Spinner } from "@/components/Icons";
import { RateTripModal } from "@/components/limousine/RateTripModal";
import { Modal } from "@/components/Modal";
import type { Dict } from "@/dictionaries/en";
import {
  isSafePaymentUrl,
  limousine,
  orders,
  payments,
  type RequestDetail,
  type StatusHistoryEntry,
  type UserRequest,
} from "@/lib/api-client";
import { clearCheckoutDraft } from "@/lib/checkout-draft";
import type { Locale } from "@/lib/i18n";
import type { LimousineBooking, LimousineStatusHistoryEntry } from "@/lib/types";

type Tab = "all" | "ongoing" | "completed" | "cancelled";
type ServiceFilter = "all" | "documents" | "limousine";

type UnifiedItem =
  | { kind: "doc"; id: string; status: string; createdAt: string; data: UserRequest }
  | { kind: "limo"; id: string; status: string; createdAt: string; data: LimousineBooking };

// Direct cancel: all gov doc statuses except cancelled, in_progress, completed, under_delivery, cancellation_requested
const CANCELLABLE = new Set(["requested", "received", "under_review", "action_required"]);
// Request cancel: in_progress only (team reviews the request)
const REQUEST_CANCELLABLE = new Set(["in_progress"]);

// Statuses where a driver has been (or is being) assigned — reveal fulfilment info
const DRIVER_ACTIVE = new Set([
  "driver_assigned",
  "driver_en_route",
  "driver_arrived",
  "trip_in_progress",
]);

// Limousine cancellable statuses before vehicle departs / trip starts
const LIMO_CANCELLABLE = new Set([
  "awaiting_payment",
  "request_received",
  "availability_verification",
  "booking_confirmed",
  "confirmed",
  "driver_assigned",
]);

const STATUS_COLOR: Record<string, string> = {
  requested: "bg-amber-100 text-amber-800",
  received: "bg-sky-100 text-sky-800",
  under_review: "bg-blue-100 text-blue-800",
  action_required: "bg-orange-100 text-orange-800",
  in_progress: "bg-violet-100 text-violet-800",
  under_delivery: "bg-cyan-100 text-cyan-800",
  cancellation_requested: "bg-rose-100 text-rose-700",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-gray-100 text-gray-600",
  service_unavailable: "bg-rose-100 text-rose-700",
  // Limousine statuses
  awaiting_payment: "bg-amber-100 text-amber-800",
  request_received: "bg-sky-100 text-sky-800",
  availability_verification: "bg-blue-100 text-blue-800",
  booking_confirmed: "bg-sky-100 text-sky-800",
  confirmed: "bg-sky-100 text-sky-800",
  driver_assigned: "bg-indigo-100 text-indigo-800",
  driver_en_route: "bg-cyan-100 text-cyan-800",
  driver_arrived: "bg-teal-100 text-teal-800",
  trip_in_progress: "bg-violet-100 text-violet-800",
};

const DOT_COLOR: Record<string, string> = {
  requested: "bg-amber-400",
  received: "bg-sky-400",
  under_review: "bg-blue-500",
  action_required: "bg-orange-500",
  in_progress: "bg-violet-500",
  under_delivery: "bg-cyan-500",
  cancellation_requested: "bg-rose-500",
  completed: "bg-emerald-500",
  cancelled: "bg-gray-400",
  service_unavailable: "bg-rose-500",
  // Limousine statuses
  awaiting_payment: "bg-amber-400",
  request_received: "bg-sky-400",
  availability_verification: "bg-blue-500",
  booking_confirmed: "bg-sky-500",
  confirmed: "bg-sky-500",
  driver_assigned: "bg-indigo-500",
  driver_en_route: "bg-cyan-500",
  driver_arrived: "bg-teal-500",
  trip_in_progress: "bg-violet-500",
};

function groupItems(list: UnifiedItem[]) {
  const ongoing: UnifiedItem[] = [];
  const completed: UnifiedItem[] = [];
  const cancelled: UnifiedItem[] = [];
  for (const item of list) {
    if (item.status === "completed") completed.push(item);
    else if (item.status === "cancelled" || item.status === "service_unavailable") cancelled.push(item);
    else ongoing.push(item);
  }
  return { all: list, ongoing, completed, cancelled };
}

export function RequestsList({ locale, t }: { locale: Locale; t: Dict["account"]["requests"] }) {
  const [docData, setDocData] = useState<UserRequest[] | null>(null);
  const [limoData, setLimoData] = useState<LimousineBooking[] | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [partial, setPartial] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(msg: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }

  function load() {
    Promise.all([
      orders.list().catch(() => null),
      limousine.listBookings().catch(() => null),
    ]).then(async ([docs, limos]) => {
      setError(false);
      setPartial(docs === null || limos === null);
      if (docs === null && limos === null) {
        setError(true);
        return;
      }
      const safeDocs = docs ?? [];
      const safeLimos = Array.isArray(limos) ? limos : [];
      setDocData(safeDocs);
      setLimoData(safeLimos);

      // Reconcile any awaiting-payment doc orders with payment gateway
      const pending = safeDocs.filter((r) => r.status === "requested").slice(0, 5);
      if (!pending.length) return;
      const settled = await Promise.all(
        pending.map((r) =>
          payments
            .status(r.id)
            .then((p) => p.status === "success")
            .catch(() => false),
        ),
      );
      if (settled.some(Boolean)) {
        clearCheckoutDraft();
        orders.list().then(setDocData).catch(() => {});
      }
    });
  }

  useEffect(() => {
    load();
    const onShow = () => load();
    const onVis = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  if (error) {
    return (
      <div role="alert" className="requests-empty">
        <p className="text-sm text-ink-muted">{t.loadFailed}</p>
        <button type="button" onClick={load} className={buttonClass("outline")}>{t.retry}</button>
      </div>
    );
  }

  if (docData === null || limoData === null) {
    return (
      <div className="requests-empty" aria-busy="true">
        <div className="size-7 animate-spin rounded-full border-[3px] border-line border-t-turquoise" />
      </div>
    );
  }

  const allItems: UnifiedItem[] = [
    ...docData.map((r): UnifiedItem => ({ kind: "doc", id: r.id, status: r.status, createdAt: r.createdAt, data: r })),
    ...limoData.map((b): UnifiedItem => ({ kind: "limo", id: b.id, status: b.status, createdAt: b.createdAt, data: b })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const warning = partial && (
    <div className="requests-warning" role="alert">
      {t.unavailable}<button type="button" onClick={load}>{t.retry}</button>
    </div>
  );

  if (allItems.length === 0) {
    return (
      <div className="requests-empty">{warning}
        <div className="flex size-14 items-center justify-center rounded-full bg-turquoise/12 text-turquoise">
          <DocumentIcon size={28} />
        </div>
        {!partial && <p className="text-ink-muted">{t.empty}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}/request`} className={buttonClass("primary")}>{t.startRequest}</Link>
          <Link href={`/${locale}/limousine/request`} className={buttonClass("outline")}>{t.bookLimo}</Link>
        </div>
      </div>
    );
  }

  const term = query.trim().toLowerCase();
  const matches = allItems.filter(item => {
    if (!term) return true;
    const fields = item.kind === "doc"
      ? [item.data.govService.nameAr, item.data.govService.nameEn, t.docBadge]
      : [item.data.category?.nameAr, item.data.category?.nameEn, t.limoBadge, item.data.pickupAddress, item.data.dropoffAddress];
    return [item.data.referenceNumber, ...fields].some(value => value?.toLowerCase().includes(term));
  });
  const filtered = matches.filter(item => serviceFilter === "all" ||
    item.kind === (serviceFilter === "documents" ? "doc" : "limo"));
  const groups = groupItems(filtered);
  const tabs: Tab[] = ["all", "ongoing", "completed", "cancelled"];
  const visible = groups[tab];
  const filters: ServiceFilter[] = ["all", "documents", "limousine"];

  return (
    <div>
      {warning}
      <div className="request-tools">
        <label className="request-search">
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" aria-hidden>
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input type="search" value={query} aria-label={t.search} placeholder={t.search}
            onChange={e => { setQuery(e.target.value); setTab("all"); }} />
        </label>
        <div className="request-filters" role="group" aria-label={t.byService}>
          {filters.map(key => (
            <button key={key} type="button" aria-pressed={serviceFilter === key}
              onClick={() => setServiceFilter(key)}>
              {key === "limousine" && <CarIcon size={18} />}
              {key === "documents" && <DocumentIcon size={18} />}
              {t.filters[key]}
            </button>
          ))}
        </div>
        <div className="request-tabs" role="group" aria-label={t.byStatus}>
          {tabs.map(key => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
              {key === "all" ? t.allStatuses : t.tabs[key]}<span>{groups[key].length}</span>
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="requests-empty">
          <p role="status">{t.noResults}</p>
          <button type="button" className={buttonClass("outline")}
            onClick={() => { setTab("all"); setQuery(""); setServiceFilter("all"); }}>
            {t.reset}
          </button>
        </div>
      ) : (
        <ul className="request-results">
          {visible.map((item) =>
            item.kind === "doc" ? (
              <RequestCard
                key={`doc-${item.id}`}
                r={item.data}
                locale={locale}
                t={t}
                onReload={load}
                onCancelSuccess={showToast}
              />
            ) : (
              <LimousineBookingCard
                key={`limo-${item.id}`}
                b={item.data}
                locale={locale}
                t={t}
                onReload={load}
                onToast={showToast}
              />
            ),
          )}
        </ul>
      )}

      {/* Toast notification */}
      <div
        aria-live="polite"
        className={`fixed bottom-24 left-1/2 z-50 -translate-x-1/2 transition-[transform,opacity] duration-200 ease-out ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        {toast && (
          <div className="flex items-center gap-3 rounded-btn bg-navy px-5 py-3.5 text-sm font-medium text-white shadow-lg">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-turquoise text-navy">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Limousine Booking Card ────────────────────────────────── */

function LimousineBookingCard({
  b,
  locale,
  t,
  onReload,
  onToast,
}: {
  b: LimousineBooking;
  locale: Locale;
  t: Dict["account"]["requests"];
  onReload: () => void;
  onToast: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<LimousineBooking | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [paying, setPaying] = useState(false);
  const [showRate, setShowRate] = useState(false);
  const [ratedStars, setRatedStars] = useState<number | null>(
    b.rating?.stars ?? b.rating?.rating ?? (b.rated ? 5 : null),
  );

  const [detailError, setDetailError] = useState(false);

  function toggle() {
    if (loading) return;
    setDetailError(false);
    if (!open && !detail) {
      setLoading(true);
      limousine
        .bookingDetail(b.id)
        .then((d) => {
          setDetail(d);
          const s = d.rating?.stars ?? d.rating?.rating ?? (d.rated ? 5 : null);
          if (s) setRatedStars(s);
          setOpen(true);
        })
        .catch(() => {
          setDetailError(true);
        })
        .finally(() => setLoading(false));
    } else {
      setOpen((v) => !v);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    setCancelError("");
    try {
      await limousine.cancelBooking(b.id);
      setShowCancel(false);
      onReload();
      onToast(t.detail.cancelSuccess);
    } catch {
      setCancelError(t.detail.cancelFailed);
    }
    setCancelling(false);
  }

  async function handlePayNow() {
    setPaying(true);
    try {
      const p = await limousine.pay(b.id, "card", locale);
      if (p.checkoutUrl && isSafePaymentUrl(p.checkoutUrl)) {
        window.location.assign(p.checkoutUrl);
        return;
      }
      onReload();
    } catch {
      onToast(t.detail.cancelFailed);
    }
    setPaying(false);
  }

  const ld = t.limoDetail;
  const catName = b.priceSnapshot?.car?.id ?? (b.category
    ? locale === "ar"
      ? b.category.nameAr
      : b.category.nameEn
    : t.limoBadge);
  const statusLabel = t.limoStatus[b.status] ?? b.status;
  const colorClass = STATUS_COLOR[b.status] ?? "bg-gray-100 text-gray-600";
  const amount = Number(b.totalAmount ?? 0);
  const canCancel = LIMO_CANCELLABLE.has(b.status);
  const canPay = b.status === "awaiting_payment";
  const canRate = b.status === "completed" && ratedStars == null;
  const driverActive = DRIVER_ACTIVE.has(b.status);
  const snap = b.vehicleSnapshot;
  const vehicleDesc = [snap?.color, snap?.make, snap?.model, snap?.year].filter(Boolean).join(" ");

  return (
    <li className="request-card">
      <button type="button" onClick={toggle} aria-expanded={open} aria-busy={loading} className="request-summary">
        <span className="request-kind">
          <CarIcon size={21} />{t.limoBadge}
          <span className={`request-status ${colorClass}`}>{statusLabel}</span>
        </span>
        <strong>{catName}{b.priceSnapshot?.bookingMode==="hourly" && ` · ${b.priceSnapshot.rentalHours} ${locale==="ar"?"ساعة":"h"}`}</strong>
        <span className="request-ref">{t.ref} <bdi dir="ltr">{b.referenceNumber}</bdi></span>
        <span className="request-route"><bdi>{b.pickupAddress}</bdi> {locale === "ar" ? "←" : "→"} <bdi>{b.dropoffAddress}</bdi></span>
        <span className="request-meta">
          <span dir="ltr" className="tabular">
            {b.tripDate} · {b.tripTime}
          </span>
          <span className="hidden sm:inline">·</span>
          <span dir="ltr" className="tabular font-semibold text-navy">
            {b.priceSnapshot?.estimated && b.status === "request_received" && (locale === "ar" ? "تقديري · " : "Estimate · ")}
            {amount === 0 ? (locale === "ar" ? "بانتظار التسعير" : "Quote pending") : amount.toLocaleString("en-EG") + (locale === "ar" ? " ج.م" : " EGP")}
          </span>
          <span className="request-expand">
            {open ? t.detail.collapse : t.expand}
            {loading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-turquoise/30 border-t-turquoise" />
            ) : (
              <ChevronDownIcon size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            )}
          </span>
        </span>
      </button>
      {detailError && <p className="px-5 pb-4 text-sm text-error" role="alert">{t.detailError}</p>}

      {/* Action bar */}
      {(canPay || canCancel || canRate || ratedStars != null) && (
        <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 pb-3 pt-2.5 sm:px-5">
          {canPay && (
            <button
              type="button"
              disabled={paying}
              onClick={handlePayNow}
              className={buttonClass("primary", "min-h-9 px-4 text-xs")}
            >
              {paying ? <Spinner size={14} /> : ld.payNow}
            </button>
          )}
          {canRate && (
            <button
              type="button"
              onClick={() => setShowRate(true)}
              className={buttonClass("primary", "min-h-9 px-4 text-xs")}
            >
              {ld.rateTrip}
            </button>
          )}
          {ratedStars != null && (
            <span className="tabular rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              ★ {ld.ratedBadge.replace("{n}", String(ratedStars))}
            </span>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setShowCancel(true)}
              className="text-sm font-medium text-error underline underline-offset-4 hover:no-underline"
            >
              {t.detail.cancelButton}
            </button>
          )}
        </div>
      )}

      {/* Driver & vehicle banner — visible on the card surface without expanding */}
      {driverActive && (
        b.fulfilmentVisible === true && (b.driverName || vehicleDesc || snap?.plateNumber) ? (
          <div className="border-t border-teal-200 bg-teal-50 px-4 py-3 sm:px-5">
            <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-widest text-teal-700">
              {locale === "ar" ? "السائق والمركبة" : "Driver & vehicle"}
            </p>
            <div className="flex flex-col gap-1.5">
              {b.driverName && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-navy">{b.driverName}</span>
                  {b.driverPhone && (
                    <a
                      href={`tel:${b.driverPhone}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-turquoise/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-turquoise/30"
                    >
                      <PhoneIcon size={13} />
                      {locale === "ar" ? "اتصال بالسائق" : "Call driver"}
                    </a>
                  )}
                </div>
              )}
              {vehicleDesc && (
                <span className="text-xs text-ink-muted">{vehicleDesc}</span>
              )}
              {snap?.plateNumber && (
                <span dir="ltr" className="inline-block w-fit rounded bg-navy/10 px-2 py-0.5 text-xs font-bold tracking-wider text-navy">
                  {snap.plateNumber}
                </span>
              )}
            </div>
          </div>
        ) : !b.fulfilmentVisible ? (
          <div className="flex items-start gap-2 border-t border-line bg-bg-light px-4 py-2.5 sm:px-5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-turquoise" aria-hidden>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p className="text-xs text-ink-muted">
              {locale === "ar"
                ? "ستظهر تفاصيل السائق والمركبة هنا قبل موعد رحلتك بوقت كافٍ."
                : "Driver and vehicle details will appear here ahead of your trip."}
            </p>
          </div>
        ) : null
      )}

      {open && detail && (
        <div className="border-t border-line bg-bg-light px-4 pb-5 pt-4 sm:px-5">
          <LimousineDetailPanel detail={detail} locale={locale} t={t} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-4 w-full text-center text-sm font-medium text-ink-muted hover:text-navy"
          >
            {t.detail.collapse}
          </button>
        </div>
      )}

      <Modal open={showCancel} onClose={() => !cancelling && setShowCancel(false)} label={t.detail.cancelConfirm}>
        <h2 className="text-xl font-semibold">{t.detail.cancelConfirm}</h2>
        <p className="mt-3 text-ink-muted">{t.detail.cancelConfirmText}</p>
        {cancelError && <p className="mt-3 text-sm text-error">{cancelError}</p>}
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancel}
            className={buttonClass("primary", "bg-error hover:bg-error/90")}
          >
            {cancelling ? t.detail.cancelling : t.detail.cancelYes}
          </button>
          <button
            type="button"
            disabled={cancelling}
            onClick={() => setShowCancel(false)}
            className="min-h-12 rounded-btn px-5 font-medium text-navy"
          >
            {t.detail.cancelNo}
          </button>
        </div>
      </Modal>

      <RateTripModal
        open={showRate}
        bookingId={b.id}
        referenceNumber={b.referenceNumber}
        cancelLabel={t.detail.cancelNo}
        t={ld}
        onClose={() => setShowRate(false)}
        onSubmitted={(stars) => {
          setRatedStars(stars);
          onToast(ld.rateSuccess);
        }}
      />
    </li>
  );
}

function LimousineDetailPanel({
  detail,
  locale,
  t,
}: {
  detail: LimousineBooking;
  locale: Locale;
  t: Dict["account"]["requests"];
}) {
  const ld = t.limoDetail;
  const history: LimousineStatusHistoryEntry[] = [...(detail.statusHistory ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  // LIM-08 strictly gated: ONLY reveal driver & vehicle details when backend sets fulfilmentVisible === true
  const showFulfilment = detail.fulfilmentVisible === true;
  const driverName = detail.driverName ?? null;
  const driverPhone = detail.driverPhone ?? null;
  const vs = detail.vehicleSnapshot;
  const vehicleColor = vs?.color ?? null;
  const vehicleMake = vs?.make ?? null;
  const vehicleModel = vs?.model ?? null;
  const vehicleYear = vs?.year ?? null;
  const plateNumber = vs?.plateNumber ?? null;
  const vehicleDesc = [vehicleColor, vehicleMake, vehicleModel, vehicleYear].filter(Boolean).join(" ");
  const detailDriverActive = DRIVER_ACTIVE.has(detail.status);

  const isAirportPickup = detail.tripType === "airport_pickup";
  const snapshot = detail.priceSnapshot;
  const trip = snapshot?.requestOnly ? snapshot : null;
  const tr = (ar:string,en:string)=>locale==="ar"?ar:en;
  const timeLabel = isAirportPickup && !trip ? ld.expectedArrival : ld.requestedPickup;
  const paxText =
    detail.passengerCount === 1
      ? ld.onePassenger
      : ld.passengers.replace("{n}", String(detail.passengerCount));
  const bagsText = trip?.bagSizes
    ? [tr("صغيرة","Small")+" "+trip.bagSizes.small,tr("متوسطة","Medium")+" "+trip.bagSizes.medium,tr("كبيرة","Large")+" "+trip.bagSizes.large].join(" · ")
    : ld.bags
    .replace("{l}", String(detail.largeBagCount ?? 0))
    .replace("{s}", String(detail.smallBagCount ?? 0));
  const isTerminal = detail.status === "completed" || detail.status === "cancelled" || detail.status === "service_unavailable";

  return (
    <div className="flex flex-col gap-5">
      {/* LIM-08 Gated Driver & Vehicle Fulfilment Card */}
      {showFulfilment && (driverName || vehicleDesc || plateNumber) ? (
        <div className="rounded-btn border border-turquoise/40 bg-white p-4">
          <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-turquoise">
            {ld.driverVehicle}
          </h4>
          {driverName && <InfoRow label={ld.driver} value={driverName} />}
          {driverPhone && (
            <div className="flex items-center justify-between py-1">
              <InfoRow label={ld.phone} value={driverPhone} dir="ltr" />
              <a
                href={`tel:${driverPhone}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-turquoise/15 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-turquoise/25"
              >
                <PhoneIcon size={13} />
                {ld.callDriver}
              </a>
            </div>
          )}
          {vehicleDesc && <InfoRow label={ld.vehicle} value={vehicleDesc} />}
          {plateNumber && <InfoRow label={ld.plate} value={plateNumber} dir="ltr" />}
        </div>
      ) : (
        !isTerminal && (
          detailDriverActive ? (
            <div className="rounded-btn border border-teal-200 bg-teal-50 px-4 py-3">
              <div className="flex items-start gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-teal-600" aria-hidden>
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-xs text-teal-800">
                  {locale === "ar"
                    ? "ستظهر تفاصيل السائق والمركبة هنا قبل موعد رحلتك بوقت كافٍ."
                    : "Driver and vehicle details will appear here ahead of your trip."}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-btn border border-line bg-white px-4 py-3 text-xs text-ink-muted">
              {ld.fulfilmentPending}
            </div>
          )
        )
      )}

      {/* Timeline */}
      {history.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-navy">{t.detail.timeline}</h3>
          <Timeline history={history} locale={locale} statusLabels={t.limoStatus} />
        </div>
      )}

      {!isTerminal && detail.status !== "cancellation_requested" && (
        <div className="flex flex-wrap gap-2">
          {detail.status === "booking_confirmed" || detail.status === "driver_assigned" ? (
            <button type="button" onClick={async () => { await limousine.respondToBooking(detail.id, "same_appointment"); window.location.reload(); }} className="rounded-btn bg-turquoise px-4 py-2 text-sm font-semibold text-navy">
              {tr("تأكيد الموعد نفسه", "Same appointment")}
            </button>
          ) : null}
          <button type="button" onClick={async () => { const reason = window.prompt(tr("ما التعديل المطلوب؟", "What change do you need?")); if (!reason?.trim()) return; await limousine.respondToBooking(detail.id, "request_edit", reason); window.location.reload(); }} className="rounded-btn border border-line px-4 py-2 text-sm font-semibold text-navy">
            {tr("طلب تعديل", "Request an edit")}
          </button>
          {detail.returnTripDate && detail.returnStatus !== "completed" && detail.returnStatus !== "cancelled" && (
            <button type="button" onClick={async () => { const reason = window.prompt(tr("سبب طلب إلغاء رحلة العودة؟", "Why do you need to cancel the return leg?")); if (!reason?.trim()) return; await limousine.respondToBooking(detail.id, "request_cancel", reason, "return"); window.location.reload(); }} className="rounded-btn border border-error/30 px-4 py-2 text-sm font-semibold text-error">
              {tr("طلب إلغاء العودة", "Request return cancellation")}
            </button>
          )}
        </div>
      )}

      {/* Trip Summary & Price */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-btn border border-line bg-white overflow-hidden">
          {/* Header */}
          <div className="border-b border-line bg-bg-light px-4 py-2.5">
            <h4 className="text-[0.7rem] font-bold uppercase tracking-widest text-ink-muted">
              {ld.tripSummary}
            </h4>
          </div>

          <div className="flex flex-col gap-4 p-4">
            {/* Route visualization */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center pt-1 flex-shrink-0">
                <span className="size-2.5 rounded-full bg-turquoise ring-2 ring-turquoise/25" />
                <span className="my-1 w-px bg-line flex-1" style={{minHeight:"1.75rem"}} />
                <span className="size-2.5 rounded-full bg-navy ring-2 ring-navy/15" />
              </div>
              <div className="flex flex-col gap-3 flex-1 min-w-0">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-ink-muted">{ld.pickup}</p>
                  <p className="text-sm font-semibold text-navy leading-snug">{detail.pickupAddress}</p>
                </div>
                {detail.returnTripDate && (
                  <div className="min-w-0 border-t border-line pt-3">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-ink-muted">{tr("موعد العودة", "Return leg")}</p>
                    <p className="text-sm font-semibold text-navy leading-snug" dir="ltr">{detail.returnTripDate} · {detail.returnTripTime} · {t.limoStatus[String(detail.returnStatus || "request_received")] || detail.returnStatus}</p>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-ink-muted">{ld.dropoff}</p>
                  <p className="text-sm font-semibold text-navy leading-snug">{detail.dropoffAddress}</p>
                </div>
              </div>
            </div>

            {/* Date · time · vehicle · trip-type chips */}
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg-light px-2.5 py-1 text-xs font-medium text-navy" dir="ltr">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                {detail.tripDate}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg-light px-2.5 py-1 text-xs font-medium text-navy" dir="ltr">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                {detail.tripTime}
              </span>
              {trip?.car?.id && (
                <span className="inline-flex items-center gap-1 rounded-full border border-navy/20 bg-navy/8 px-2.5 py-1 text-xs font-semibold text-navy">
                  <CarIcon size={11} />{trip.car.id}
                </span>
              )}
              <span className="inline-flex items-center rounded-full border border-line bg-bg-light px-2.5 py-1 text-xs text-ink-muted">
                {trip?.bookingMode==="hourly" ? tr("سيارة بسائق","Hourly chauffeur")+" · "+trip.rentalHours+tr(" ساعة"," h") : trip?.bookingMode==="cityRound" ? tr("ذهاب وعودة مع تنقلات داخل المدينة","Round trip with city rides") : trip?.back ? tr("ذهاب وعودة","Round trip") : tr("ذهاب فقط","One way")}
              </span>
            </div>

            {/* Passengers & bags */}
            <div className="flex items-center gap-2 text-sm text-navy">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="shrink-0 text-ink-muted"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span className="font-medium">{paxText}</span>
              <span className="text-ink-muted">·</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="shrink-0 text-ink-muted"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
              <span className="font-medium">{bagsText}</span>
            </div>

            {trip?.childSeatsOutbound != null && <InfoRow label={tr("مقاعد الرضع للذهاب","Outbound infant seats")} value={String(trip.childSeatsOutbound)} />}
            {!!trip?.waitingMinutes && <InfoRow label={tr("الانتظار","Waiting")} value={trip.waitingMinutes + tr(" دقيقة"," min")} />}
            {!!trip?.cityTransferMinutes && <InfoRow label={tr("تنقلات داخل المدينة","City rides")} value={trip.cityTransferMinutes + tr(" دقيقة"," min")} />}
            {trip?.seatBags && <InfoRow label={tr("مثبّتة على المقاعد الخلفية","Secured on rear seats")} value={(trip.seatBags.small ? tr("صغيرة","Small")+" "+trip.seatBags.small+" · " : "")+tr("متوسطة","Medium")+" "+trip.seatBags.medium}/>}
            {trip?.saved && <InfoRow label={tr("التوفير","Savings")} value={trip.saved+tr(" ج.م"," EGP")}/>}
            {trip?.backpackAllowance && <InfoRow label={tr("حقائب ظهر مجانية","Free backpack allowance")} value={String(trip.backpackAllowance)} />}
            {trip?.back && (
              <div className="border-t border-line pt-3">
                <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">{tr("موعد العودة","Return")}</p>
                <p className="text-sm font-semibold text-navy" dir="ltr">{trip.back.replace("T"," ")}</p>
                {trip.returnParty && <>
                  <InfoRow label={tr("فئة العودة","Return vehicle")} value={trip.returnCar ?? trip.car?.id ?? "—"} />
                  <InfoRow label={tr("ركاب العودة","Return passengers")} value={String(trip.returnPassengers)} />
                  <InfoRow label={tr("بالغون / أطفال / رضع","Adults / children / infants")} value={[trip.returnParty.adults,trip.returnParty.children,trip.returnParty.infants].join(" / ")} />
                  <InfoRow label={tr("مقاعد الرضع للعودة","Return infant seats")} value={String(trip.childSeatsReturn ?? 0)} />
                  <InfoRow label={tr("استلام العودة","Return pickup")} value={trip.returnPickup || detail.dropoffAddress || "—"} />
                </>}
              </div>
            )}

            {/* Contact */}
            {(trip?.bookedBy || trip?.contact || (trip?.forAnother && detail.passengerName)) && (
              <div className="border-t border-line pt-3 flex flex-col gap-0.5">
                <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">{tr("التواصل","Contact")}</p>
                {trip?.bookedBy && <InfoRow label={tr("صاحب الطلب","Booked by")} value={trip.bookedBy} />}
                {trip?.contact && <InfoRow label={tr("الهاتف","Phone")} value={trip.contact} dir="ltr" />}
                {trip?.forAnother && detail.passengerName && <InfoRow label={tr("الراكب","Passenger")} value={detail.passengerName} />}
                {trip?.forAnother && detail.passengerPhone && <InfoRow label={tr("هاتف الراكب","Passenger phone")} value={detail.passengerPhone} dir="ltr" />}
              </div>
            )}

            {/* Flight info */}
            {(detail.flightNumber || trip?.airline || trip?.arrival || detail.terminal || detail.airportName) && (
              <div className="border-t border-line pt-3 flex flex-col gap-0.5">
                <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">{tr("بيانات الطيران","Flight")}</p>
                {detail.flightNumber && <InfoRow label={ld.flight} value={detail.flightNumber} dir="ltr" />}
                {trip?.airline && <InfoRow label={tr("شركة الطيران","Airline")} value={trip.airline} />}
                {detail.airportName && <InfoRow label={ld.airport} value={detail.airportName} />}
                {detail.terminal && <InfoRow label={ld.terminal} value={detail.terminal} />}
                {trip?.arrival && <InfoRow label={ld.expectedArrival} value={trip.arrival.replace("T"," ")} dir="ltr" />}
              </div>
            )}

            {/* Meet & greet sign */}
            {detail.meetAndGreetSign && detail.nameOnSign && (
              <div className="border-t border-line pt-3">
                <InfoRow label={ld.signName} value={detail.nameOnSign} />
              </div>
            )}

            {/* GPS coordinates */}
            {(detail.pickupLat != null || detail.dropoffLat != null) && (
              <div className="border-t border-line pt-3 flex flex-col gap-0.5">
                {detail.pickupLat != null && detail.pickupLng != null && (
                  <InfoRow label={tr("موقع الاستلام","Pickup pin")} value={<MapLink lat={detail.pickupLat} lng={detail.pickupLng} locale={locale} />} />
                )}
                {detail.dropoffLat != null && detail.dropoffLng != null && (
                  <InfoRow label={tr("موقع الوصول","Destination pin")} value={<MapLink lat={detail.dropoffLat} lng={detail.dropoffLng} locale={locale} />} />
                )}
              </div>
            )}

            {/* Notes */}
            {detail.notes && (
              <div className="border-t border-line pt-3">
                <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">{tr("ملاحظات","Notes")}</p>
                <p className="text-sm leading-relaxed text-ink-muted">{detail.notes}</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-btn border border-line bg-white p-4">
          {detail.priceSnapshot ? (
            <>
              {trip?.separateReturn ? <>
                <PriceRow label={tr("أجرة الذهاب","Outbound fare")} amount={Number(trip.outboundFare)} locale={locale} />
                <PriceRow label={tr("أجرة العودة","Return fare")} amount={Number(trip.returnFare)} locale={locale} />
              </> : <PriceRow
                label={trip?.back ? tr("سعر الذهاب والعودة","Round-trip base") : tr("التعريفة الأساسية","Base fare")}
                amount={Number(detail.priceSnapshot.baseFare ?? 0)}
                locale={locale}
              />}
              {Number(detail.priceSnapshot.distanceCharge ?? 0) > 0 && (
                <PriceRow
                  label={locale === "ar" ? "رسوم المسافة" : "Distance charge"}
                  amount={Number(detail.priceSnapshot.distanceCharge)}
                  locale={locale}
                />
              )}
              {detail.priceSnapshot.addons?.map((a) => (
                <PriceRow
                  key={a.key}
                  label={locale === "ar" ? a.labelAr : a.labelEn}
                  amount={Number(a.total)}
                  locale={locale}
                />
              ))}
              {trip?.total != null && trip.total !== Number(detail.totalAmount) && <PriceRow label={tr("تعديل السعر","Price adjustment")} amount={Number(detail.totalAmount)-trip.total} locale={locale} />}
              <div className="mt-2 border-t border-line pt-2">
                <PriceRow
                  label={trip?.estimated && detail.status==="request_received" ? tr("الإجمالي التقديري","Estimated total") : t.detail.total}
                  amount={Number(detail.totalAmount ?? detail.priceSnapshot.totalAmount)}
                  locale={locale}
                  bold
                />
              </div>
            </>
          ) : (
            Number(detail.totalAmount) > 0 ? <PriceRow label={t.detail.total} amount={Number(detail.totalAmount)} locale={locale} bold /> : <p>{locale === "ar" ? "بانتظار التسعير" : "Quote pending"}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Gov Document Request Card ─────────────────────────────── */

function RequestCard({
  r,
  locale,
  t,
  onReload,
  onCancelSuccess,
}: {
  r: UserRequest;
  locale: Locale;
  t: Dict["account"]["requests"];
  onReload: () => void;
  onCancelSuccess: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const [detailError, setDetailError] = useState(false);

  function toggle() {
    if (loading) return;
    setDetailError(false);
    if (!open && !detail) {
      setLoading(true);
      orders
        .detail(r.id)
        .then((d) => {
          setDetail(d);
          setOpen(true);
        })
        .catch(() => setDetailError(true))
        .finally(() => setLoading(false));
    } else {
      setOpen((v) => !v);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    setCancelError("");
    try {
      await orders.cancel(r.id);
      clearCheckoutDraft();
      setShowCancel(false);
      onReload();
      onCancelSuccess(canRequestCancel ? t.detail.requestCancelSuccess : t.detail.cancelSuccess);
    } catch {
      setCancelError(t.detail.cancelFailed);
    }
    setCancelling(false);
  }

  const serviceName = locale === "ar" ? r.govService.nameAr : r.govService.nameEn;
  const statusLabel = t.status[r.status] ?? r.status;
  const colorClass = STATUS_COLOR[r.status] ?? "bg-gray-100 text-gray-600";
  const amount = Number(r.totalAmount);
  const paidAmount = r.status !== "requested" ? amount : 0;
  // Always use Western digits (0-9)
  const date = new Date(r.createdAt).toLocaleDateString(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const copies = r.numberOfCopies === 1 ? t.oneCopy : t.copies.replace("{n}", String(r.numberOfCopies));
  const canCancel = CANCELLABLE.has(r.status);
  const canRequestCancel = REQUEST_CANCELLABLE.has(r.status);

  return (
    <li className="request-card">
      <button type="button" onClick={toggle} aria-expanded={open} aria-busy={loading} className="request-summary">
        <span className="request-kind">
          <DocumentIcon size={21} />{t.docBadge}
          <span className={`request-status ${colorClass}`}>{statusLabel}</span>
        </span>
        <strong>{serviceName}</strong>
        <span className="request-ref">{t.ref} <bdi dir="ltr">{r.referenceNumber}</bdi></span>
        <span className="request-meta">
          <span>{date}</span>
          <span className="hidden sm:inline">·</span>
          <span>{copies}</span>
          <span className="hidden sm:inline">·</span>
          <span dir="ltr" className="tabular font-semibold text-navy">
            {amount.toLocaleString("en-EG")} {locale === "ar" ? "ج.م" : "EGP"}
          </span>
          <span className="request-expand">
            {open ? t.detail.collapse : t.expand}
            {loading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-turquoise/30 border-t-turquoise" />
            ) : (
              <ChevronDownIcon size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            )}
          </span>
        </span>
      </button>
      {detailError && <p className="px-5 pb-4 text-sm text-error" role="alert">{t.detailError}</p>}

      {(canCancel || canRequestCancel) && (
        <div className="border-t border-line px-4 pb-3 pt-2 sm:px-5">
          <button
            type="button"
            onClick={() => setShowCancel(true)}
            className={`text-sm font-medium underline underline-offset-4 hover:no-underline ${
              canRequestCancel ? "text-navy" : "text-error"
            }`}
          >
            {canRequestCancel ? t.detail.requestCancelButton : t.detail.cancelButton}
          </button>
        </div>
      )}

      {open && detail && (
        <div className="border-t border-line bg-bg-light px-4 pb-5 pt-4 sm:px-5">
          <DetailPanel detail={detail} locale={locale} t={t} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-4 w-full text-center text-sm font-medium text-ink-muted hover:text-navy"
          >
            {t.detail.collapse}
          </button>
        </div>
      )}

      <Modal
        open={showCancel}
        onClose={() => !cancelling && setShowCancel(false)}
        label={canRequestCancel ? t.detail.requestCancelConfirm : t.detail.cancelConfirm}
      >
        <h2 className="text-xl font-semibold">
          {canRequestCancel ? t.detail.requestCancelConfirm : t.detail.cancelConfirm}
        </h2>
        <p className="mt-3 text-ink-muted">
          {canRequestCancel ? t.detail.requestCancelConfirmText : t.detail.cancelConfirmText}
        </p>
        {!canRequestCancel && paidAmount > 0 && (
          <p className="mt-3 text-sm text-navy">
            {t.detail.refundAmount}:{" "}
            <strong dir="ltr" className="tabular">
              {paidAmount.toLocaleString("en-EG")} {locale === "ar" ? "ج.م" : "EGP"}
            </strong>
          </p>
        )}
        {cancelError && <p className="mt-3 text-sm text-error">{cancelError}</p>}
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancel}
            className={buttonClass("primary", "bg-error hover:bg-error/90")}
          >
            {cancelling
              ? t.detail.cancelling
              : canRequestCancel
                ? t.detail.requestCancelYes
                : t.detail.cancelYes}
          </button>
          <button
            type="button"
            disabled={cancelling}
            onClick={() => setShowCancel(false)}
            className="min-h-12 rounded-btn px-5 font-medium text-navy"
          >
            {t.detail.cancelNo}
          </button>
        </div>
      </Modal>
    </li>
  );
}

/* ── Gov Document Detail panel ─────────────────────────────── */

function DetailPanel({
  detail,
  locale,
  t,
}: {
  detail: RequestDetail;
  locale: Locale;
  t: Dict["account"]["requests"];
}) {
  const d = t.detail;
  const history = [...(detail.statusHistory ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const isCancelled = detail.status === "cancelled" || detail.status === "service_unavailable";
  const totalAmount = Number(detail.totalAmount);
  const refundAmt = detail.refundAmount != null ? Number(detail.refundAmount) : totalAmount;
  const refundStatusLabel = detail.refundStatus === "processed" ? d.refundProcessed : d.refundPending;
  const refundMethodLabel = detail.refundMethod ?? (locale === "ar" ? "نفس وسيلة الدفع" : "Original payment method");
  const showRefund = isCancelled && (detail.refundStatus != null || refundAmt > 0);

  return (
    <div className="flex flex-col gap-5">
      {detail.status === "action_required" && (
        <div className="rounded-btn border border-orange-300 bg-orange-50 px-4 py-3">
          <p className="text-xs font-semibold text-orange-800">{d.actionRequired}</p>
          {detail.actionRequiredMessage && (
            <p className="mt-1 whitespace-pre-line text-sm text-orange-700">{detail.actionRequiredMessage}</p>
          )}
          <Link
            href={`/${locale}/contact?topic=${encodeURIComponent(locale === "ar" ? "بخصوص طلب قائم" : "Regarding an Existing Order")}&ref=${encodeURIComponent(detail.referenceNumber)}`}
            className={buttonClass("primary", "mt-3 text-sm")}
          >
            {d.actionButton}
          </Link>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-semibold text-navy">{d.timeline}</h3>
        <Timeline history={history} locale={locale} statusLabels={t.status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {detail.recipientName && (
          <div className="rounded-btn border border-line bg-white p-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{d.delivery}</h4>
            <InfoRow label={d.recipient} value={detail.recipientName} />
            {detail.recipientPhone && <InfoRow label="" value={detail.recipientPhone} dir="ltr" />}
            {detail.deliveryAddress && <InfoRow label={d.address} value={detail.deliveryAddress} />}
            {detail.deliveryCity && <InfoRow label={d.city} value={detail.deliveryCity} />}
            {detail.deliveryGovernorate && <InfoRow label={d.governorate} value={detail.deliveryGovernorate} />}
          </div>
        )}

        <div className="rounded-btn border border-line bg-white p-4">
          <PriceRow label={d.serviceFee} amount={Number(detail.servicePrice)} locale={locale} />
          <PriceRow label={d.deliveryFee} amount={Number(detail.deliveryFee)} locale={locale} />
          <div className="mt-2 border-t border-line pt-2">
            <PriceRow label={d.total} amount={totalAmount} locale={locale} bold />
          </div>
        </div>
      </div>

      {showRefund && (
        <div className="rounded-btn border border-line bg-white p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{d.refund}</h4>
          <InfoRow label={d.refundAmount} value={`${refundAmt.toLocaleString("en-EG")} ${locale === "ar" ? "ج.م" : "EGP"}`} />
          {detail.refundFee != null && Number(detail.refundFee) > 0 && (
            <InfoRow
              label={locale === "ar" ? "رسوم المعالجة المخصومة" : "Processing fee deducted"}
              value={`${Number(detail.refundFee).toLocaleString("en-EG")} ${locale === "ar" ? "ج.م" : "EGP"}`}
            />
          )}
          <InfoRow label={d.refundMethod} value={refundMethodLabel} />
          <InfoRow label={d.refundStatus} value={refundStatusLabel} />
          <p className="mt-1 text-xs text-ink-muted">{d.refundTimeline}</p>
        </div>
      )}
    </div>
  );
}

/* ── Timeline ──────────────────────────────────────────────── */

const AUTO_NOTE_AR: Record<string, string> = {
  "Request submitted — awaiting payment.": "تم تقديم طلبك — في انتظار الدفع.",
  "Payment confirmed": "تم تأكيد الدفع",
  "Payment received": "تم استلام الدفع",
  "Your request has been received": "استلمنا طلبك",
  "Request received": "استلمنا طلبك",
  "Under review by our team": "قيد المراجعة من فريقنا",
  "Your request is under review": "طلبك قيد المراجعة",
  "Action required": "مطلوب إجراء",
  "Please re-upload the document": "يرجى إعادة رفع المستند",
  "Document re-upload required": "مطلوب إعادة رفع المستند",
  "Your request is in progress": "طلبك قيد التنفيذ",
  "Work has started on your request": "بدأ العمل على طلبك",
  "Your request is under delivery": "طلبك قيد التوصيل",
  "Your request has been completed": "تم إكمال طلبك",
  "Your request has been cancelled": "تم إلغاء طلبك",
  "Cancellation requested": "تم طلب الإلغاء",
  "Cancelled by customer": "ملغي بواسطة العميل",
  "Cancelled by admin": "ملغي بواسطة الإدارة",
};

function localizeNote(note: string | null, noteAr: string | null, locale: Locale): string | null {
  if (locale !== "ar") return note;
  if (noteAr) return noteAr;
  if (note && AUTO_NOTE_AR[note]) return AUTO_NOTE_AR[note];
  return note;
}

function Timeline({
  history,
  locale,
  statusLabels,
}: {
  history: StatusHistoryEntry[];
  locale: Locale;
  statusLabels: Record<string, string>;
}) {
  if (history.length === 0) return null;

  return (
    <ol className="relative ms-3 border-s-2 border-line ps-6">
      {history.map((entry, i) => {
        const isLast = i === history.length - 1;
        const dotColor = DOT_COLOR[entry.status] ?? "bg-gray-400";
        const label = statusLabels[entry.status] ?? entry.status;
        const note = localizeNote(entry.note, entry.noteAr, locale);
        const time = new Date(entry.createdAt).toLocaleDateString(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <li key={entry.id} className={`relative ${i < history.length - 1 ? "pb-5" : ""}`}>
            <span
              className={`absolute -start-[calc(1.5rem+5px)] top-[3px] size-[10px] rounded-full ring-[3px] ring-white ${dotColor} ${
                isLast ? "ring-2 ring-offset-1 ring-offset-white" : ""
              }`}
            />
            <p className={`text-sm font-semibold ${isLast ? "text-navy" : "text-ink-muted"}`}>{label}</p>
            <p className="tabular mt-0.5 text-xs text-ink-muted">{time}</p>
            {note && <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{note}</p>}
          </li>
        );
      })}
    </ol>
  );
}

/* ── Helpers ───────────────────────────────────────────────── */

function InfoRow({ label, value, dir }: { label: string; value: React.ReactNode; dir?: string }) {
  return (
    <div className="flex items-baseline gap-2 py-1">
      {label && <span className="shrink-0 text-xs text-ink-muted">{label}</span>}
      <span dir={dir} className="text-sm font-medium text-navy">
        {value}
      </span>
    </div>
  );
}

function PriceRow({
  label,
  amount,
  locale,
  bold,
}: {
  label: string;
  amount: number;
  locale: Locale;
  bold?: boolean;
}) {
  const formatted = amount.toLocaleString("en-EG");
  const currency = locale === "ar" ? "ج.م" : "EGP";
  return (
    <div
      className={`flex items-center justify-between py-1 text-sm ${
        bold ? "font-semibold text-navy" : "text-ink-muted"
      }`}
    >
      <span>{label}</span>
      <span dir="ltr" className="tabular">
        {formatted} {currency}
      </span>
    </div>
  );
}
