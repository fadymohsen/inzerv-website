"use client";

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

type Tab = "ongoing" | "completed" | "cancelled";
type ServiceFilter = "all" | "documents" | "limousine";

type UnifiedItem =
  | { kind: "doc"; id: string; status: string; createdAt: string; data: UserRequest }
  | { kind: "limo"; id: string; status: string; createdAt: string; data: LimousineBooking };

// Direct cancel: all gov doc statuses except cancelled, in_progress, completed, under_delivery, cancellation_requested
const CANCELLABLE = new Set(["requested", "received", "under_review", "action_required"]);
// Request cancel: in_progress only (team reviews the request)
const REQUEST_CANCELLABLE = new Set(["in_progress"]);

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
    else if (item.status === "cancelled") cancelled.push(item);
    else ongoing.push(item);
  }
  return { ongoing, completed, cancelled };
}

export function RequestsList({ locale, t }: { locale: Locale; t: Dict["account"]["requests"] }) {
  const [docData, setDocData] = useState<UserRequest[] | null>(null);
  const [limoData, setLimoData] = useState<LimousineBooking[] | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>("ongoing");
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(msg: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }

  function load() {
    setError(false);
    Promise.all([
      orders.list().catch(() => null),
      limousine.listBookings().catch(() => [] as LimousineBooking[]),
    ]).then(async ([docs, limos]) => {
      if (docs === null && (!limos || limos.length === 0)) {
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
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-sm text-ink-muted">{t.loadFailed}</p>
        <button type="button" onClick={load} className={buttonClass("outline")}>{t.retry}</button>
      </div>
    );
  }

  if (docData === null || limoData === null) {
    return (
      <div className="flex justify-center py-10">
        <div className="size-7 animate-spin rounded-full border-[3px] border-line border-t-turquoise" />
      </div>
    );
  }

  const allItems: UnifiedItem[] = [
    ...docData.map((r): UnifiedItem => ({ kind: "doc", id: r.id, status: r.status, createdAt: r.createdAt, data: r })),
    ...limoData.map((b): UnifiedItem => ({ kind: "limo", id: b.id, status: b.status, createdAt: b.createdAt, data: b })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (allItems.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-turquoise/12 text-turquoise">
          <DocumentIcon size={28} />
        </div>
        <p className="text-ink-muted">{t.empty}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}/request`} className={buttonClass("primary")}>{t.startRequest}</Link>
          <Link href={`/${locale}/limousine/book`} className={buttonClass("outline")}>{t.bookLimo}</Link>
        </div>
      </div>
    );
  }

  const filteredByService =
    serviceFilter === "all"
      ? allItems
      : allItems.filter((item) =>
          serviceFilter === "documents" ? item.kind === "doc" : item.kind === "limo",
        );

  const groups = groupItems(filteredByService);
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "ongoing", label: t.tabs.ongoing, count: groups.ongoing.length },
    { key: "completed", label: t.tabs.completed, count: groups.completed.length },
    { key: "cancelled", label: t.tabs.cancelled, count: groups.cancelled.length },
  ];
  const visible = groups[tab];

  const filterPills: { key: ServiceFilter; label: string; count: number }[] = [
    { key: "all", label: t.filters.all, count: allItems.length },
    { key: "documents", label: t.filters.documents, count: docData.length },
    { key: "limousine", label: t.filters.limousine, count: limoData.length },
  ];

  return (
    <div>
      {/* Service filter pills */}
      <div className="mb-3 flex flex-wrap gap-2">
        {filterPills.map((pill) => (
          <button
            key={pill.key}
            type="button"
            onClick={() => setServiceFilter(pill.key)}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] ${
              serviceFilter === pill.key
                ? "border-navy bg-navy text-white"
                : "border-line bg-white text-ink-muted hover:border-navy/40 hover:text-navy"
            }`}
          >
            {pill.key === "limousine" && <CarIcon size={14} />}
            {pill.key === "documents" && <DocumentIcon size={14} />}
            <span>{pill.label}</span>
            <span className="tabular tabular-nums opacity-75">({pill.count})</span>
          </button>
        ))}
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 rounded-btn bg-bg-light p-1">
        {tabs.map((tb) => (
          <button
            key={tb.key}
            type="button"
            onClick={() => setTab(tb.key)}
            className={`min-h-11 flex-1 rounded-[10px] px-3 py-2 text-sm font-medium transition-[transform,background-color,color,box-shadow] duration-150 ease-out active:scale-[0.98] ${
              tab === tb.key ? "bg-white text-navy shadow-sm" : "text-ink-muted hover:text-navy"
            }`}
          >
            {tb.label}
            {tb.count > 0 && (
              <span
                className={`tabular tabular-nums ms-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  tab === tb.key ? "bg-turquoise/15 text-turquoise" : "bg-line text-ink-muted"
                }`}
              >
                {tb.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">{t.empty}</p>
      ) : (
        <ul className="mb-16 mt-4 flex flex-col gap-3">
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
        className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-[transform,opacity] duration-200 ease-out ${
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

  function toggle() {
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
          setDetail(b);
          setOpen(true);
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
  const catName = b.category
    ? locale === "ar"
      ? b.category.nameAr
      : b.category.nameEn
    : t.limoBadge;
  const statusLabel = t.limoStatus[b.status] ?? b.status;
  const colorClass = STATUS_COLOR[b.status] ?? "bg-gray-100 text-gray-600";
  const amount = Number(b.totalAmount ?? 0);
  const canCancel = LIMO_CANCELLABLE.has(b.status);
  const canPay = b.status === "awaiting_payment";
  const canRate = b.status === "completed" && ratedStars == null;

  return (
    <li className="overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-md">
      <button type="button" onClick={toggle} className="w-full p-4 text-start sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-turquoise/12 px-2 py-0.5 text-[11px] font-semibold text-navy">
                <CarIcon size={12} className="text-turquoise" />
                {t.limoBadge}
              </span>
              <p className="truncate font-semibold text-navy">{catName}</p>
            </div>
            <p dir="ltr" className="mt-1 text-start text-xs text-ink-muted">
              {t.ref} {b.referenceNumber}
            </p>
            <p className="mt-1.5 truncate text-xs text-ink-muted">
              {b.pickupAddress} → {b.dropoffAddress}
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
            {statusLabel}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
          <span dir="ltr" className="tabular">
            {b.tripDate} · {b.tripTime}
          </span>
          <span className="hidden sm:inline">·</span>
          <span dir="ltr" className="tabular font-semibold text-navy">
            {amount.toLocaleString("en-EG")} {locale === "ar" ? "ج.م" : "EGP"}
          </span>
          <span className="ms-auto flex items-center gap-1 text-xs font-medium text-turquoise">
            {loading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-turquoise/30 border-t-turquoise" />
            ) : (
              <ChevronDownIcon size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            )}
          </span>
        </div>
      </button>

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
  const vehicleMake = detail.vehicleSnapshot?.make ?? null;
  const vehicleModel = detail.vehicleSnapshot?.model ?? null;
  const vehicleYear = detail.vehicleSnapshot?.year ?? null;
  const plateNumber = detail.vehicleSnapshot?.plateNumber ?? null;
  const vehicleDesc = [vehicleMake, vehicleModel, vehicleYear].filter(Boolean).join(" ");

  const isAirportPickup = detail.tripType === "airport_pickup";
  const timeLabel = isAirportPickup ? ld.expectedArrival : ld.requestedPickup;
  const paxText =
    detail.passengerCount === 1
      ? ld.onePassenger
      : ld.passengers.replace("{n}", String(detail.passengerCount));
  const bagsText = ld.bags
    .replace("{l}", String(detail.largeBagCount ?? 0))
    .replace("{s}", String(detail.smallBagCount ?? 0));
  const isTerminal = detail.status === "completed" || detail.status === "cancelled";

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
          <div className="rounded-btn border border-line bg-white px-4 py-3 text-xs text-ink-muted">
            {ld.fulfilmentPending}
          </div>
        )
      )}

      {/* Timeline */}
      {history.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-navy">{t.detail.timeline}</h3>
          <Timeline history={history} locale={locale} statusLabels={t.limoStatus} />
        </div>
      )}

      {/* Trip Summary & Price */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-btn border border-line bg-white p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {ld.tripSummary}
          </h4>
          <InfoRow label={ld.pickup} value={detail.pickupAddress} />
          <InfoRow label={ld.dropoff} value={detail.dropoffAddress} />
          <InfoRow label={timeLabel} value={`${detail.tripDate} · ${detail.tripTime}`} dir="ltr" />
          <InfoRow label="" value={`${paxText} · ${bagsText}`} />
          {detail.airportName && <InfoRow label={ld.airport} value={detail.airportName} />}
          {detail.terminal && <InfoRow label={ld.terminal} value={detail.terminal} />}
          {detail.flightNumber && <InfoRow label={ld.flight} value={detail.flightNumber} dir="ltr" />}
          {detail.meetAndGreetSign && detail.nameOnSign && (
            <InfoRow label={ld.signName} value={detail.nameOnSign} />
          )}
        </div>

        <div className="rounded-btn border border-line bg-white p-4">
          {detail.priceSnapshot ? (
            <>
              <PriceRow
                label={locale === "ar" ? "التعريفة الأساسية" : "Base fare"}
                amount={Number(detail.priceSnapshot.baseFare ?? 0)}
                locale={locale}
              />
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
              <div className="mt-2 border-t border-line pt-2">
                <PriceRow
                  label={t.detail.total}
                  amount={Number(detail.priceSnapshot.totalAmount ?? detail.totalAmount)}
                  locale={locale}
                  bold
                />
              </div>
            </>
          ) : (
            <PriceRow label={t.detail.total} amount={Number(detail.totalAmount ?? 0)} locale={locale} bold />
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

  function toggle() {
    if (!open && !detail) {
      setLoading(true);
      orders
        .detail(r.id)
        .then((d) => {
          setDetail(d);
          setOpen(true);
        })
        .catch(() => {})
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
    <li className="overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-md">
      <button type="button" onClick={toggle} className="w-full p-4 text-start sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-navy/8 px-2 py-0.5 text-[11px] font-semibold text-navy">
                <DocumentIcon size={12} />
                {t.docBadge}
              </span>
              <p className="truncate font-semibold text-navy">{serviceName}</p>
            </div>
            <p dir="ltr" className="mt-1 text-start text-xs text-ink-muted">
              {t.ref} {r.referenceNumber}
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
            {statusLabel}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
          <span>{date}</span>
          <span className="hidden sm:inline">·</span>
          <span>{copies}</span>
          <span className="hidden sm:inline">·</span>
          <span dir="ltr" className="tabular font-semibold text-navy">
            {amount.toLocaleString("en-EG")} {locale === "ar" ? "ج.م" : "EGP"}
          </span>
          <span className="ms-auto flex items-center gap-1 text-xs font-medium text-turquoise">
            {loading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-turquoise/30 border-t-turquoise" />
            ) : (
              <ChevronDownIcon size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            )}
          </span>
        </div>
      </button>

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

  const isCancelled = detail.status === "cancelled";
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

function InfoRow({ label, value, dir }: { label: string; value: string; dir?: string }) {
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
