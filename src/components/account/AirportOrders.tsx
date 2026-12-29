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
    [expanded, setExpanded] = useState<string | null>(null),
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
      {orders.map((o) => {
        const status = labels[o.status] ?? labels.new;
        const open = expanded === o.id;
        return (
          <article key={o.id} className="request-card overflow-hidden">
            <button type="button" className="request-summary w-full text-start" aria-expanded={open}
              onClick={() => setExpanded(open ? null : o.id)}>
              <span className="request-kind">
                <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-[#e3f7f4] text-[#08767c]">✈</span>
                {t("خدمات المطار", "Airport assistance")}
                <span className="request-status bg-[#e5f3f4] text-[#08767c]">{t(...status)}</span>
              </span>
              <strong>{o.pack[locale]}</strong>
              <span className="request-ref">{t("رقم الطلب", "Request")} <bdi dir="ltr">{o.reference}</bdi></span>
              <span className="request-meta">
                <span>{o.trip.code} · {o.trip.flight}</span>
                <span dir="ltr" className="tabular">{o.trip.time.replace("T", " · ")}</span>
                <bdi className="font-semibold text-navy">{o.trip.total.toLocaleString("en-EG")} {t("ج.م", "EGP")}</bdi>
                <span className="request-expand">{open ? t("إخفاء التفاصيل", "Hide details") : t("عرض التفاصيل", "View details")}</span>
              </span>
            </button>
            {open && <div className="grid gap-4 border-t border-line bg-bg-light px-4 py-5 sm:px-5">
              <section className="grid gap-3 rounded-xl border border-line bg-white p-4">
                <h3 className="font-semibold">{t("تفاصيل الرحلة", "Flight details")}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <p>{t("المطار", "Airport")} <bdi>{o.trip.code}</bdi></p>
                  <p>{t("رقم الرحلة", "Flight")} <bdi>{o.trip.flight}</bdi></p>
                  <p>{t("موعد الرحلة", "Flight time")} <bdi dir="ltr">{o.trip.time.replace("T", " · ")}</bdi></p>
                  <p>{t("الباقة", "Package")} {o.pack[locale]}</p>
                </div>
              </section>
              <section className="grid gap-3 rounded-xl border border-line bg-white p-4">
                <h3 className="font-semibold">{t("السعر وحالة الطلب", "Price & request status")}</h3>
                <p className="text-lg font-bold text-[#08767c]">{o.trip.total.toLocaleString("en-EG")} {t("جنيه", "EGP")}</p>
                {o.reason && <p>{o.reason}</p>}
                {o.proposal && <p>{t("تغيير الرحلة قيد المراجعة", "Flight change under review")}</p>}
              </section>
              {o.status === "awaiting_payment" && !o.proposal && <button disabled={busy} className={buttonClass("primary")} onClick={() => act(o,"pay",{})}>
                {o.pending ? t("التحقق من الدفع أو استكماله", "Verify or resume payment") : t("ادفع الآن", "Pay now")}
              </button>}
              {o.card && <>
                <p className="rounded-xl border border-line bg-white p-4">{o.card}</p>
                <div className="flex flex-wrap gap-3">
                  <button className={buttonClass("outline")} onClick={async()=>{if(navigator.share) await navigator.share({text:o.card}).catch(()=>{});else{await navigator.clipboard.writeText(o.card!);say(t("تم النسخ","Copied"));}}}>{t("مشاركة بطاقة الخدمة","Share service card")}</button>
                  <a className="self-center underline" href={"tel:+2"+SUPPORT_PHONE_MOBILE}>{t("لا أجد المندوب، اتصل بإنزيرف","Cannot find my representative? Call INZERV")}</a>
                </div>
              </>}
              {!["completed","cancelled","unavailable"].includes(o.status) && <details className="rounded-xl border border-line bg-white p-4">
                <summary className="cursor-pointer font-semibold">{t("الإبلاغ عن تغيير الرحلة","Report flight change")}</summary>
                <form className="grid gap-3 py-3" onSubmit={e=>{e.preventDefault();void act(o,"report",Object.fromEntries(new FormData(e.currentTarget)));}}>
                  <label className="grid gap-1">{t("رقم الرحلة","Flight number")}<input className="min-h-11 rounded-lg border border-line p-2" name="flight" required defaultValue={o.trip.flight}/></label>
                  <label className="grid gap-1">{t("الموعد بتوقيت مصر","Egypt time")}<input className="min-h-11 rounded-lg border border-line p-2" type="datetime-local" name="time" required defaultValue={o.trip.time}/></label>
                  <button disabled={busy} className={buttonClass("primary")}>{t("إرسال للمراجعة","Send for review")}</button>
                </form>
              </details>}
              <a className="text-sm text-ink-muted" href={"tel:+2"+SUPPORT_PHONE_MOBILE}>INZERV · {SUPPORT_PHONE_MOBILE}</a>
            </div>}
          </article>
        );
      })}
    </section>
  );
}
