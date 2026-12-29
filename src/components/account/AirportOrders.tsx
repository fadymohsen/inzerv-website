"use client";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/Button";
import { SUPPORT_PHONE_MOBILE } from "@/lib/config";
import type { Locale } from "@/lib/i18n";
type Order = {
  id: string;
  reference: string;
  status: string;
  trip: { flight: string; code: string; time: string; total: number };
  pack: { ar: string; en: string };
  pending: boolean;
  reason?: string;
  proposal?: string;
  card?: string;
};
const labels: Record<string, [string, string]> = {
  new: ["جديد", "New"],
  review: ["قيد المراجعة", "Under review"],
  needs_info: ["معلومات مطلوبة", "Information needed"],
  awaiting_payment: ["بانتظار الدفع", "Awaiting payment"],
  paid_review: [
    "تم الدفع، جارٍ مراجعة التوافر",
    "Paid, availability under review",
  ],
  confirmed: ["مؤكد", "Confirmed"],
  in_progress: ["قيد التنفيذ", "In progress"],
  completed: ["مكتمل", "Completed"],
  unavailable: ["غير متاح", "Unavailable"],
  cancelled: ["ملغي", "Cancelled"],
};
const base = "/api/backend/airport/orders";
export function AirportOrders({ locale }: { locale: Locale }) {
  const [orders, set] = useState<Order[]>([]),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  const t = (ar: string, en: string) => (locale === "ar" ? ar : en);
  const error = t(
    "تعذر تحديث طلب المطار. تواصل مع الدعم.",
    "Could not update airport request. Contact support.",
  );
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(base, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.ok) set(await r.json());
        else say(error);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) say(error);
      });
    return () => ctrl.abort();
  }, [error]);
  async function act(o: Order, action: string, data: unknown) {
    wait(true);
    say("");
    try {
      const r = await fetch(base + "/" + o.id + "/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw Error();
      const result = await r.json();
      if (
        result.checkoutUrl &&
        new URL(result.checkoutUrl).protocol === "https:"
      ) {
        location.assign(result.checkoutUrl);
        return;
      }
      if (action === "report") say(t("تم تسجيل البلاغ.", "Report received."));
      const latest = await fetch(base);
      if (latest.ok) set(await latest.json());
    } catch {
      say(error);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="grid gap-3 my-4">
      {msg && <p role="status">{msg}</p>}
      {orders.map((o) => (
        <article
          key={o.id}
          className="grid gap-3 rounded-2xl border border-line bg-white p-5 text-navy"
        >
          <div className="flex flex-wrap justify-between font-bold">
            <bdi>{o.reference}</bdi>
            {t(...labels[o.status])}
          </div>
          <p>
            {o.pack[locale]} ·{" "}
            <bdi>
              {o.trip.code} {o.trip.flight} · {o.trip.time.replace("T", " ")}
            </bdi>{" "}
            · {o.trip.total} EGP
          </p>
          {o.reason && <p>{o.reason}</p>}
          {o.proposal && (
            <p>
              {t("تغيير الرحلة قيد المراجعة", "Flight change under review")}
            </p>
          )}
          {o.status === "awaiting_payment" && !o.proposal && (
            <button
              disabled={busy}
              className={buttonClass("primary")}
              onClick={() => act(o, "pay", {})}
            >
              {o.pending
                ? t("التحقق من الدفع أو استكماله", "Verify or resume payment")
                : t("ادفع الآن", "Pay now")}
            </button>
          )}
          {o.card && (
            <>
              <p className="rounded-lg bg-bg-light p-3">{o.card}</p>
              <button
                onClick={async () => {
                  if (navigator.share)
                    await navigator.share({ text: o.card }).catch(() => {});
                  else {
                    await navigator.clipboard.writeText(o.card!);
                    say(t("تم النسخ", "Copied"));
                  }
                }}
              >
                {t("مشاركة بطاقة الخدمة", "Share service card")}
              </button>
              <a
                className="underline"
                onClick={() => void act(o, "report", { issue: true })}
                href={"tel:+2" + SUPPORT_PHONE_MOBILE}
              >
                {t(
                  "لا أجد المندوب، اتصل بإنزيرف",
                  "Cannot find my representative? Call INZERV",
                )}
              </a>
            </>
          )}
          <a href={"tel:+2" + SUPPORT_PHONE_MOBILE}>
            INZERV · {SUPPORT_PHONE_MOBILE}
          </a>
          {!["completed", "cancelled", "unavailable"].includes(o.status) && (
            <details>
              <summary className="cursor-pointer">
                {t("الإبلاغ عن تغيير الرحلة", "Report flight change")}
              </summary>
              <form
                className="grid gap-3 py-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void act(
                    o,
                    "report",
                    Object.fromEntries(new FormData(e.currentTarget)),
                  );
                }}
              >
                <label>
                  {t("رقم الرحلة", "Flight number")}{" "}
                  <input
                    className="border rounded-lg p-2"
                    name="flight"
                    required
                    defaultValue={o.trip.flight}
                  />
                </label>
                <label>
                  {t("الموعد بتوقيت مصر", "Egypt time")}{" "}
                  <input
                    className="border rounded-lg p-2"
                    type="datetime-local"
                    name="time"
                    required
                    defaultValue={o.trip.time}
                  />
                </label>
                <button disabled={busy} className={buttonClass("primary")}>
                  {t("إرسال للمراجعة", "Send for review")}
                </button>
              </form>
            </details>
          )}
        </article>
      ))}
    </section>
  );
}
