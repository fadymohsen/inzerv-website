"use client";
import { DateField, TimeField } from "@/components/BookingPickers";
import { Select } from "@/components/Select";
import { CheckIcon } from "@/components/Icons";
import { useState, useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n";
import { PhoneField } from "@/components/PhoneField";
import { toE164, isPhoneLengthValid, type CountryCode } from "@/lib/phone";
import { eligible, type Airport, type Offer } from "./flight";
import { RideIcon } from "../limousine/RideIcon";
import { buttonClass } from "@/components/Button";
import { tripAttachments } from "@/lib/api-client";

const initial = {
  direction: "arrival",
  code: "",
  terminal: "",
  type: "international",
  date: "",
  clock: "",
  counts: [1, 0, 0],
  flight: "",
  airline: "",
  otherAirport: "",
  large: 0,
  small: 0,
  unusual: "",
  notes: "",
  mobility: "",
  other: false,
  name: "",
  phone: "",
  email: "",
  traveller: "",
  contact: "",
  companions: [] as string[],
  extras: [] as string[],
  country: "EG" as CountryCode,
  guestCountry: "EG" as CountryCode,
  packageId: "",
  key: "",
};
const cache = "inzerv-airport-draft-v1";
async function request(path: string, data?: unknown) {
  const r = await fetch(
    "/api/backend/airport/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (!r.ok) throw Error(String(r.status));
  const result = await r.json();
  if (path === "config" && (!Array.isArray(result?.airports) ||
    !result.airports.length || !result.airports.every((a: Airport) =>
      typeof a?.code === "string" && typeof a.ar === "string" &&
      typeof a.en === "string" && Array.isArray(a.terminals) &&
      a.terminals.every(x => typeof x === "string")))) throw Error("Invalid airport list");
  if (path === "search" && (!Array.isArray(result?.offers) ||
    !result.offers.every((p: Offer) => typeof p?.id === "string" && Array.isArray(p.rates))))
    throw Error("Invalid airport offers");
  if (path === "orders" && !result?.reference) throw Error("Missing order reference");
  return result;
}
export function Assistance({ lang }: { lang: Locale }) {
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const [f, set] = useState(initial),
    [step, go] = useState(0),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [receipt, done] = useState(""),
    [receiptId, setReceiptId] = useState(""),
    [login, sign] = useState(false);
  const [ticketFile, setTicketFile] = useState<File | null>(null);
  const [passengerPhoto, setPassengerPhoto] = useState<File | null>(null);
  const ticketInputRef = useRef<HTMLInputElement>(null);
  const passengerPhotoInputRef = useRef<HTMLInputElement>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [bookingCodeHidden, setBookingCodeHidden] = useState(false);
  const [attachmentError, setAttachmentError] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [attempt, reload] = useState(0);
  const [airports, load] = useState<Airport[]>([]),
    [offers, list] = useState<Offer[]>([]),
    [revision, version] = useState(0);
  const out = f.direction === "departure",
    airport = airports.find((a) => a.code === f.code),
    pack = offers.find((p) => p.id === f.packageId);
  const photoConsentInvalid = !out && (photoConsent !== !!passengerPhoto);
  const n = f.counts.reduce((a, b) => a + b, 0);
  const total =
    (pack?.total || 0) +
    (f.extras.includes("porter") ? pack?.porter || 0 : 0) +
    (f.extras.includes("lounge") ? pack?.lounge || 0 : 0);
  const time = f.date + "T" + f.clock;
  const [now, setNow] = useState(0);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => window.clearInterval(timer);
  }, []);
  const cairo = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const [firstDate, firstTime] = cairo.format(Math.ceil(now / 60000) * 60000 + 86400000).split(" ");
  const trip = {
    code: f.code,
    type: f.type,
    direction: f.direction,
    terminal: f.terminal,
    time,
    counts: f.counts,
  };
  const cutoff = t(
    "يجب الحجز قبل موعد الرحلة بـ٢٤ ساعة على الأقل.",
    "Book at least 24 hours before the flight.",
  );
  const retry = t(
    "تعذر تحميل الخدمة. حاول مرة أخرى.",
    "Could not load the service. Please retry.",
  );
  const move = (i: number) => {
    go(i);
    fail("");
    requestAnimationFrame(() =>
      document.querySelector("#assistance")?.scrollIntoView({ block: "start" }),
    );
  };
  const patch = (v: Partial<typeof initial>) => {
    if (airports.length) fail("");
    set((old) => ({ ...old, ...v }));
  };
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const config = await request("config");
        if (!active) return;
        load(config.airports);
        const raw = sessionStorage.getItem(cache);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (Date.now() - saved.at > 3600000) {
          sessionStorage.removeItem(cache);
          return;
        }
        set(saved.form);
        if (saved.step > 0) {
          const data = await request("search", {
            code: saved.form.code,
            type: saved.form.type,
            direction: saved.form.direction,
            terminal: saved.form.terminal,
            counts: saved.form.counts,
            time: saved.form.date + "T" + saved.form.clock,
          });
          if (!active) return;
          list(data.offers);
          version(data.revision);
          go(
            data.revision === saved.revision &&
              data.offers.some((p: Offer) => p.id === saved.form.packageId)
              ? saved.step
              : 1,
          );
        }
      } catch {
        if (active) fail(retry);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, [retry, attempt]);
  useEffect(() => {
    if (!airports.length || receipt) return;
    try {
      sessionStorage.setItem(
        cache,
        JSON.stringify({ form: f, step, revision, at: Date.now() }),
      );
    } catch {}
  }, [airports, f, step, revision, receipt]);
  const countLabels = [
    t("بالغون", "Adults"),
    t("أطفال", "Children"),
    t("رضّع", "Infants"),
  ];
  const steps = [
    t("الرحلة", "Flight"),
    t("الباقات", "Packages"),
    t("البيانات", "Details"),
    t("المراجعة", "Review"),
  ];
  const label = (p: Offer) => p[lang];
  const subtotal = (v: number) => v.toLocaleString("en-US") + t(" ج.م", " EGP");
  const summary = [
    airport?.[lang],
    out ? t("المغادرة", "Departure") : t("الوصول", "Arrival"),
    f.type === "domestic"
      ? t("داخلية", "Domestic")
      : t("دولية", "International"),
    f.terminal || t("الصالة غير معلومة", "Terminal unknown"),
    time.replace("T", " "),
  ].join(" · ");
  const contact = (guest: boolean) => {
    const id = guest ? "contact" : "phone",
      country = guest ? f.guestCountry : f.country;
    return (
      <div className="min-w-0">
        <label className="block mb-2 text-sm font-semibold" htmlFor={id}>
          {guest
            ? t("هاتف المسافر", "Traveller mobile")
            : t("رقم الهاتف", "Mobile")}{" "}
          *
        </label>
        <PhoneField
          id={id}
          countryLabel={t("رمز الدولة", "Country code")}
          locale={lang}
          country={country}
          onCountryChange={(c) =>
            patch(guest ? { guestCountry: c } : { country: c })
          }
          value={f[id]}
          onChange={(v) => patch({ [id]: v })}
          invalid={!!error && !isPhoneLengthValid(f[id], country)}
        />
      </div>
    );
  };
  const input = (
    id:
      | "name"
      | "flight"
      | "email"
      | "traveller"
      | "airline"
      | "notes"
      | "mobility"
      | "unusual"
      | "otherAirport",
    title: string,
    required = false,
  ) => (
    <label className="air-field">
      {title}
      {required ? " *" : ""}
      <input
        name={id}
        type={id === "email" ? "email" : "text"}
        maxLength={id === "flight" ? 20 : 160}
        required={required}
        pattern={required ? ".*\\S.*" : undefined}
        value={f[id]}
        onChange={(e) => patch({ [id]: id === "flight" ? e.target.value.toUpperCase() : e.target.value })}
      />
    </label>
  );
  const counter = (
    name: string,
    value: number,
    change: (v: number) => void,
  ) => (
    <div className="air-count" key={name}>
      <span>{name}</span>
      <div dir="ltr">
        <button
          type="button"
          aria-label={"− " + name}
          disabled={!value}
          onClick={() => change(value - 1)}
        >
          −
        </button>
        <b>{value}</b>
        <button
          type="button"
          aria-label={"+ " + name}
          disabled={value >= 99}
          onClick={() => change(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
  const breakdown = (p: Offer) => (
    <div className="grid gap-1">
      {f.counts.map(
        (v, i) =>
          v > 0 && (
            <div key={i} className="flex justify-between gap-2 text-sm">
              <span>
                {countLabels[i]}{" "}
                <bdi>
                  {v} × {p.rates[i]}
                </bdi>
              </span>
              <bdi>{subtotal(v * p.rates[i])}</bdi>
            </div>
          ),
      )}
    </div>
  );
  async function submit() {
    if (busy) return;
    if (!airports.length) return fail(retry);
    if (!airport) return fail(t("اختر المطار.", "Select an airport."));
    if (!f.date || !f.clock) return fail(t("اختر تاريخ الرحلة ووقتها.", "Choose the flight date and time."));
    if (!eligible(time, Date.now())) {
      move(0);
      fail(cutoff);
      return;
    }
    if (!n)
      return fail(
        t("أضف مسافرًا واحدًا على الأقل.", "Add at least one traveller."),
      );
    if (step === 0) {
      wait(true);
      try {
        const data = await request("search", trip);
        list(data.offers);
        version(data.revision);
        const selected =
          data.offers.find((p: Offer) => p.id === f.packageId) ||
          data.offers[0];
        patch({
          key: f.key || crypto.randomUUID(),
          packageId: selected?.id || "",
          extras: f.extras.filter(
            (k) => selected?.id === f.packageId && selected?.[k],
          ),
          mobility: selected?.mobility ? f.mobility : "",
        });
        move(1);
      } catch {
        fail(retry);
      } finally {
        wait(false);
      }
      return;
    }
    if (!pack) return;
    if (step === 2) {
      if (photoConsentInvalid) {
        return fail(passengerPhoto
          ? t("وافق على مشاركة الصورة أو أزل الصورة للمتابعة.", "Check the consent box or remove the photo to continue.")
          : t("حددت الموافقة دون إرفاق صورة. ارفع صورة المسافر من الحقل أعلاه أو ألغِ تحديد الموافقة.", "You checked consent but no photo is attached. Upload the passenger photo in the field above or uncheck consent."));
      }
      const flightNumber = f.flight.trim().toUpperCase().replace(/\s+/g, " ");
      const validFlight = /^(?:[A-Z0-9]{2,3} ?[A-Z0-9]{2,5}|\d{3,4}(?: ?\d{1,4})?)$/.test(flightNumber);
      if (!validFlight) {
        return fail(t("أدخل رقم رحلة كاملًا، مثل 985 أو 321 5 أو MS985. تُراجع الرحلة الفعلية بواسطة فريق التشغيل.", "Enter a complete flight number, such as 985, 321 5, or MS985. Operations will verify the actual flight."));
      }
      if (
        !isPhoneLengthValid(f.phone, f.country) ||
        (f.other && !isPhoneLengthValid(f.contact, f.guestCountry))
      )
        return fail(
          t(
            "راجع رقم الهاتف ورمز الدولة.",
            "Check the mobile number and country code.",
          ),
        );
      move(3);
      return;
    }
    wait(true);
    try {
      const data = await request("orders", {
        ...trip,
        total,
        revision,
        key: f.key,
        lang,
        packageId: pack.id,
        extras: f.extras,
        name: f.name.trim(),
        phone: toE164(f.phone, f.country),
        email: f.email.trim(),
        flight: f.flight.trim().toUpperCase().replace(/\s+/g, " "),
        airline: f.airline,
        otherAirport: f.otherAirport,
        large: f.large,
        small: f.small,
        unusual: f.unusual,
        notes: f.notes,
        mobility: pack.mobility ? f.mobility : "",
        other: f.other,
        traveller: f.other ? f.traveller : f.name,
        contact: f.other
          ? toE164(f.contact, f.guestCountry)
          : toE164(f.phone, f.country),
        companions: pack.companions ? f.companions.slice(0, n - 1) : [],
      });
      done(data.reference);
      setReceiptId(data.id || "");
      sessionStorage.removeItem(cache);
      if (data.id && (ticketFile || (passengerPhoto && photoConsent))) {
        setUploadingFiles(true);
        try {
          if (ticketFile) await tripAttachments.upload("airport", data.id, out ? "ticket-departure" : "ticket-arrival", ticketFile, { bookingCodeHidden });
          if (passengerPhoto && photoConsent && !out) await tripAttachments.upload("airport", data.id, "passenger-photo", passengerPhoto, { consent: true });
        } catch {
          setAttachmentError(t("تم استلام الطلب، لكن تعذر رفع أحد الملفات. أعد المحاولة من هنا.", "Your request was received, but an attachment did not upload. Retry it here."));
        } finally {
          setUploadingFiles(false);
        }
      }
      move(4);
    } catch (e) {
      if (String(e) === "Error: 401") sign(true);
      else if (String(e) === "Error: 409") {
        move(0);
        fail(
          t(
            "تغيرت الأسعار. استعرض الباقات مرة أخرى.",
            "Rates changed. Browse again.",
          ),
        );
      } else fail(retry);
    } finally {
      wait(false);
    }
  }
  const options = [
    {
      icon: "arrival",
      title: t("الوصول", "Arrival"),
      body: t(
        "يقابلك المندوب في نقطة اللقاء المحددة ويرافقك حتى نهاية المسار المتفق عليه. اسأل عن المساعدة في حمل الحقائب.",
        "Meet your representative at the designated point and follow them to the agreed endpoint. Ask whether baggage assistance is included.",
      ),
    },
    {
      icon: "departure",
      title: t("المغادرة", "Departure"),
      body: t(
        "يقابلك المندوب عند المدخل المتفق عليه قبل الإقلاع. نرسل لك موعد اللقاء منفصلًا عن موعد الرحلة.",
        "Meet your representative at the agreed entrance before takeoff. Your meeting time is shared separately and may fall on the previous day.",
      ),
    },
  ] as const;
  const extra = (k: string) =>
    k === "porter"
      ? t("حمل الحقائب", "Porter")
      : t("دخول الاستراحة", "Lounge access");
  return (
    <section
      id="assistance"
      className="scroll-mt-20 bg-bg-light px-4 py-12 text-navy sm:py-20"
    >
      <div className="mx-auto max-w-4xl">
        <ol className="air-steps">
          {steps.map((v, i) => (
            <li key={v} aria-current={step === i ? "step" : undefined}>
              <b>{i + 1}</b>
              {v}
            </li>
          ))}
        </ol>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-error">
            {error}
            {!airports.length && (
              <button type="button" className="ms-3 font-bold underline"
                onClick={() => { fail(""); reload(i => i + 1); }}>
                {t("إعادة المحاولة", "Retry")}
              </button>
            )}
          </p>
        )}
        {receipt ? (
          <div className="air-offer" role="status">
            <h2 className="font-bold text-xl">
              {t("استلمنا طلبك", "Request received")} <bdi>{receipt}</bdi>
            </h2>
            {summary}
            <p>
              {t(
                "سنبلغك عند تأكيد التوافر لتتمكن من الدفع.",
                "We’ll notify you when availability is verified so you can pay.",
              )}
            </p>
            {uploadingFiles && <p role="status">{t("جارٍ رفع الملفات بأمان…", "Securely uploading files…")}</p>}
            {attachmentError && <p role="alert" className="text-error">{attachmentError}</p>}
            {attachmentError && receiptId && (
              <button type="button" className={buttonClass("outline")} disabled={uploadingFiles}
                onClick={async () => {
                  setUploadingFiles(true);
                  try {
                    if (ticketFile) await tripAttachments.upload("airport", receiptId, out ? "ticket-departure" : "ticket-arrival", ticketFile, { bookingCodeHidden });
                    if (passengerPhoto && photoConsent && !out) await tripAttachments.upload("airport", receiptId, "passenger-photo", passengerPhoto, { consent: true });
                    setAttachmentError("");
                  } catch { setAttachmentError(t("تعذر الرفع. تحقق من الاتصال وحاول مجددًا.", "Upload failed. Check your connection and retry.")); }
                  finally { setUploadingFiles(false); }
                }}>
                {t("إعادة رفع الملفات", "Retry file upload")}
              </button>
            )}
            <a
              className={buttonClass("primary")}
              href={"/" + lang + "/account/requests"}
            >
              {t("تتبع الطلب", "Track request")}
            </a>
          </div>
        ) : (
          <form
            className="air-book"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {step === 0 && (
              <div>
                <h2
                  id="assistance-title"
                  className="text-2xl font-semibold sm:text-3xl"
                >
                  {t("متى تحتاج المساعدة؟", "When do you need assistance?")}
                </h2>
                <p className="mt-1 mb-5 text-ink-muted">
                  {t(
                    "اختر خدمة واحدة بالضغط على البطاقة.",
                    "Select one service by tapping a card.",
                  )}
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby="assistance-title"
                  className="grid gap-4 sm:grid-cols-2"
                >
                  {options.map(({ title, body, icon }, i) => (
                    <label key={icon} className="air-choice">
                      <input
                        className="sr-only"
                        type="radio"
                        name="airport-service"
                        value={icon}
                        checked={Number(out) === i}
                        aria-labelledby={icon + "-title"}
                        aria-describedby={icon + "-description"}
                        onChange={() => {
                          patch({ direction: icon, packageId: "", extras: [] });
                        }}
                      />
                      <span className="flex items-center gap-3">
                        <span className="rounded-xl bg-turquoise p-2.5 text-navy">
                          <RideIcon name={icon} />
                        </span>
                        <span
                          id={icon + "-title"}
                          className="text-xl font-bold sm:text-2xl"
                        >
                          {title}
                        </span>
                        <span className="air-choice-mark" aria-hidden="true">
                          {Number(out) === i && <CheckIcon size={19} />}
                        </span>
                      </span>
                      <span
                        id={icon + "-description"}
                        className="mt-3 block leading-relaxed opacity-90"
                      >
                        {body}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            {step === 0 && (
              <div className="grid gap-5">
                <div className="air-flight">
                  <div className="air-airport">
                    <label htmlFor="air-airport">{t("المطار في مصر", "Airport in Egypt")} <span className="text-error">*</span></label>
                    <Select id="air-airport" fitViewport required value={f.code}
                      placeholder={t("اختر المطار", "Select airport")}
                      options={airports.map(a => ({value: a.code, label: a[lang] + " (" + a.code + ")"}))}
                      onChange={code => patch({code, terminal: ""})} />
                  </div>
                  <div>
                    <label htmlFor="air-terminal">{out ? t("صالة المغادرة", "Departure terminal") : t("صالة الوصول", "Arrival terminal")}</label>
                    <Select id="air-terminal" fitViewport value={f.terminal}
                      options={[{value: "", label: t("لا أعرف", "I don’t know")},
                        ...(airport?.terminals ?? []).map(value => ({value, label: value}))]}
                      onChange={terminal => patch({terminal})} />
                  </div>
                  <div>
                    <label htmlFor="air-type">{t("نوع الرحلة", "Flight type")}</label>
                    <Select id="air-type" fitViewport value={f.type}
                      options={[{value: "international", label: t("دولية", "International")},
                        {value: "domestic", label: t("داخلية", "Domestic")}]}
                      onChange={type => patch({type})} />
                  </div>
                  <DateField lang={lang} value={f.date} today={cairo.format(now).slice(0,10)} min={firstDate}
                    label={out ? t("تاريخ الإقلاع", "Takeoff date") : t("تاريخ الهبوط", "Landing date")}
                    onChange={date => patch({date, clock: date === firstDate && f.clock < firstTime ? "" : f.clock})} />
                  <TimeField lang={lang} value={f.clock} min={f.date === firstDate ? firstTime : undefined}
                    label={out ? t("وقت الإقلاع", "Takeoff time") : t("وقت الهبوط", "Landing time")}
                    onChange={clock => patch({clock})} />
                </div>
                <p className="text-sm text-ink-muted">
                  {t(
                    "استخدم توقيت مصر الموضح بالتذكرة.",
                    "Use Egypt local time on the ticket.",
                  )}{" "}
                  {cutoff}{" "}
                  {out &&
                    t(
                      "قد يكون اللقاء في اليوم السابق للإقلاع.",
                      "The meeting may be the previous day.",
                    )}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {countLabels.map((v, i) =>
                    counter(v, f.counts[i], (x) =>
                      patch({
                        counts: f.counts.map((j, k) => (i === k ? x : j)),
                      }),
                    ),
                  )}
                </div>
              </div>
            )}
            {step > 0 && (
              <div className="air-summary">
                {summary}
                <button type="button" onClick={() => move(0)}>
                  {t("تعديل", "Edit")}
                </button>
              </div>
            )}
            {step === 1 &&
              (offers.length === 0 ? (
                <div role="status">
                  <h3 className="font-bold">
                    {t(
                      "لا توجد باقات متاحة لهذه الرحلة.",
                      "No packages available for this flight.",
                    )}
                  </h3>
                  <p>
                    {t(
                      "جرّب تعديل المطار أو الصالة أو نوع الرحلة.",
                      "Try changing the airport, terminal or flight type.",
                    )}
                  </p>
                </div>
              ) : (
                offers.map((p) => (
                  <article key={p.id} className="air-offer">
                    <h3 className="text-xl font-bold">{label(p)}</h3>
                    {p.terminal && (
                      <b>
                        {t("الصالة", "Terminal")} {p.terminal}
                      </b>
                    )}
                    <p>
                      {t(p.startAr, p.startEn)} {t("←", "→")}{" "}
                      {t(p.endAr, p.endEn)}
                    </p>
                    <p>{t(p.detailsAr, p.detailsEn)}</p>
                    {breakdown(p)}
                    {(["porter", "lounge"] as const).map(
                      (k) =>
                        p[k] && (
                          <p key={k}>
                            {extra(k)} +{subtotal(p[k])}
                          </p>
                        ),
                    )}
                    <div className="flex flex-wrap gap-3 justify-between items-center">
                      <strong>{subtotal(p.total)}</strong>
                      <button
                        type="button"
                        className={buttonClass("primary")}
                        onClick={() => {
                          if (p.id !== f.packageId)
                            patch({
                              packageId: p.id,
                              extras: [],
                              mobility: "",
                            });
                          move(2);
                        }}
                      >
                        {t("اختر الباقة", "Select package")}
                      </button>
                    </div>
                  </article>
                ))
              ))}
            {pack && step >= 2 && (
              <>
                <div className="air-summary">
                  {label(pack)}
                  <button type="button" onClick={() => move(1)}>
                    {t("تغيير الباقة", "Change package")}
                  </button>
                </div>
                {step === 2 ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {input("flight", t("رقم الرحلة", "Flight number"), true)}
                      {input("airline", t("شركة الطيران", "Airline"))}
                      {input(
                        "otherAirport",
                        out
                          ? t("مطار الوجهة", "Destination airport")
                          : t("مطار الإقلاع", "Origin airport"),
                      )}
                      {input("email", t("البريد الإلكتروني", "Email"))}
                      {input("name", t("اسم صاحب الحجز", "Booker name"), true)}
                      {contact(false)}
                      <label className="sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={f.other}
                          onChange={(e) => patch({ other: e.target.checked })}
                        />{" "}
                        {t("أحجز لشخص آخر", "Booking for someone else")}
                      </label>
                      {f.other && (
                        <>
                          {input(
                            "traveller",
                            t("اسم المسافر", "Lead traveller"),
                            true,
                          )}
                          {contact(true)}
                        </>
                      )}
                      {pack.companions &&
                        Array.from({ length: n - 1 }, (_, i) => (
                          <label className="air-field" key={i}>
                            {t("اسم المرافق", "Companion")} {i + 1} *
                            <input
                              required
                              pattern=".*\S.*"
                              value={f.companions[i] || ""}
                              onChange={(e) => {
                                const a = f.companions.slice();
                                a[i] = e.target.value;
                                patch({ companions: a });
                              }}
                            />
                          </label>
                        ))}
                      {counter(t("حقائب كبيرة", "Large bags"), f.large, (x) =>
                        patch({ large: x }),
                      )}
                      {counter(t("حقائب صغيرة", "Small bags"), f.small, (x) =>
                        patch({ small: x }),
                      )}
                      {input(
                        "unusual",
                        t("وصف الأمتعة غير المعتادة", "Unusual baggage"),
                      )}
                      {pack.mobility &&
                        input(
                          "mobility",
                          t("مساعدة في الحركة", "Mobility requests"),
                        )}
                      {input("notes", t("ملاحظات", "Notes"))}
                    </div>
                    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4" aria-label={t("مرفقات الرحلة", "Trip attachments")}>
                      <h3 className="font-bold">{t("مرفقات الرحلة (اختياري)", "Trip attachments (optional)")}</h3>
                      <label className="air-field mt-3 block">
                        {out ? t("تذكرة الإقلاع · صورة أو PDF", "Departure ticket · image or PDF") : t("تذكرة الوصول · صورة أو PDF", "Arrival ticket · image or PDF")}
                        <input ref={ticketInputRef} type="file" accept="image/*,.pdf,application/pdf" onChange={(e) => setTicketFile(e.target.files?.[0] || null)} />
                      </label>
                      {ticketFile && <div className="mt-1 flex items-center justify-between gap-3 text-sm text-ink-muted"><span className="min-w-0 break-all">{ticketFile.name}</span><button type="button" className="shrink-0 font-bold text-error underline" onClick={() => { setTicketFile(null); setBookingCodeHidden(false); if (ticketInputRef.current) ticketInputRef.current.value = ""; }}>{t("إزالة الملف", "Remove file")}</button></div>}
                      <label className="mt-3 flex items-start gap-2 text-sm">
                        <input type="checkbox" checked={bookingCodeHidden} onChange={(e) => setBookingCodeHidden(e.target.checked)} />
                        <span>{t("رمز الحجز مغطى في النسخة التي أرفقتها", "The booking code is physically covered in the copy I attached")}</span>
                      </label>
                      {!out && <>
                        <label className="air-field mt-4 block">
                          {t("صورة المسافر عند الاستلام (اختياري)", "Passenger photo at pickup (optional)")}
                          <input ref={passengerPhotoInputRef} type="file" accept="image/*,.pdf,application/pdf" capture="environment" onChange={(e) => { setPassengerPhoto(e.target.files?.[0] || null); fail(""); }} />
                        </label>
                        {passengerPhoto && <div className="mt-1 flex items-center justify-between gap-3 text-sm text-ink-muted"><span className="min-w-0 break-all">{passengerPhoto.name}</span><button type="button" className="shrink-0 font-bold text-error underline" onClick={() => { setPassengerPhoto(null); setPhotoConsent(false); if (passengerPhotoInputRef.current) passengerPhotoInputRef.current.value = ""; }}>{t("إزالة الصورة", "Remove photo")}</button></div>}
                        <label className="mt-3 flex items-start gap-2 text-sm">
                          <input type="checkbox" required={!!passengerPhoto} aria-required={!!passengerPhoto} checked={photoConsent} onChange={(e) => { setPhotoConsent(e.target.checked); fail(""); }} />
                          <span>{t("أوافق على مشاركة الصورة مع المندوب المكلّف فقط وحذفها بعد انتهاء الرحلة.", "I consent to sharing this photo only with the assigned representative and deleting it after the trip.")}{passengerPhoto && <b className="ms-1 text-error" aria-hidden="true">*</b>}</span>
                        </label>
                        {photoConsentInvalid && <p className="mt-2 text-sm font-semibold text-error" role="alert">{passengerPhoto ? t("للمتابعة، وافق على مشاركة الصورة أو أزلها.", "To continue, consent to sharing the photo or remove it.") : t("حددت الموافقة دون إرفاق صورة. ارفع صورة المسافر من الحقل أعلاه أو ألغِ تحديد الموافقة.", "Consent is checked but no photo is attached. Upload the passenger photo in the field above or uncheck consent.")}</p>}
                      </>}
                      <p className="mt-3 text-xs text-ink-muted">{t("تُحفظ المرفقات بشكل خاص ولا تظهر إلا لصاحب الطلب والإدارة والمندوب المكلّف. تُحذف بعد الرحلة.", "Files are private and visible only to the booking owner, administrators, and assigned representative. They are deleted after the trip.")}</p>
                    </section>
                    {(["porter", "lounge"] as const).map(
                      (k) =>
                        pack[k] && (
                          <label key={k}>
                            <input
                              type="checkbox"
                              checked={f.extras.includes(k)}
                              onChange={(e) =>
                                patch({
                                  extras: e.target.checked
                                    ? [...f.extras, k]
                                    : f.extras.filter((x) => x !== k),
                                })
                              }
                            />{" "}
                            {extra(k)} +{subtotal(pack[k])}
                          </label>
                        ),
                    )}
                  </>
                ) : (
                  <>
                    <div className="air-review">
                      <section className="air-review-card air-review-flight">
                        <div className="air-review-title">
                          <span className="air-review-icon"><RideIcon name={out ? "departure" : "arrival"} /></span>
                          <div><small>{t("تفاصيل الرحلة", "Flight details")}</small><h3>{t("المطار والموعد", "Airport & schedule")}</h3></div>
                          <button type="button" onClick={() => move(0)}>{t("تعديل", "Edit")}</button>
                        </div>
                        <p>{summary}</p>
                        <div className="air-review-facts">
                          <div><small>{t("رقم الرحلة", "Flight number")}</small><bdi>{f.flight}</bdi></div>
                          {f.airline && <div><small>{t("شركة الطيران", "Airline")}</small>{f.airline}</div>}
                          {f.otherAirport && <div><small>{t("المطار الآخر", "Other airport")}</small>{f.otherAirport}</div>}
                        </div>
                      </section>
                      <section className="air-review-card air-review-package">
                        <div className="air-review-title">
                          <span className="air-review-icon"><RideIcon name="ticket" /></span>
                          <div><small>{t("اختيارك", "Your selection")}</small><h3>{label(pack)}</h3></div>
                          <button type="button" onClick={() => move(1)}>{t("تغيير", "Change")}</button>
                        </div>
                        <p>{t(pack.startAr, pack.startEn)} <span aria-hidden>←</span> {t(pack.endAr, pack.endEn)}</p>
                        <p>{t(pack.detailsAr, pack.detailsEn)}</p>
                        <div className="air-review-facts">
                          <div><small>{t("البالغون", "Adults")}</small>{f.counts[0]}</div>
                          <div><small>{t("الأطفال", "Children")}</small>{f.counts[1]}</div>
                          <div><small>{t("الرضّع", "Infants")}</small>{f.counts[2]}</div>
                          <div><small>{t("الأمتعة", "Bags")}</small>{t("كبيرة", "Large")} {f.large} · {t("صغيرة", "Small")} {f.small}</div>
                        </div>
                        <div className="air-review-pricing">
                          {breakdown(pack)}
                          {f.extras.map(k => <div className="air-review-extra" key={k}>{extra(k)}<bdi>+{subtotal(k === "porter" ? pack.porter! : pack.lounge!)}</bdi></div>)}
                        </div>
                        <p className="air-review-terms">{t(pack.termsAr, pack.termsEn)}</p>
                      </section>
                      <section className="air-review-card air-review-contact">
                        <div className="air-review-title">
                          <span className="air-review-icon"><RideIcon name="sign" /></span>
                          <div><small>{t("بيانات التواصل", "Contact details")}</small><h3>{f.name}</h3></div>
                          <button type="button" onClick={() => move(2)}>{t("تعديل البيانات", "Edit details")}</button>
                        </div>
                        <div className="air-review-facts">
                          <div><small>{t("الهاتف", "Phone")}</small><bdi>{toE164(f.phone, f.country)}</bdi></div>
                          {f.email && <div><small>{t("البريد الإلكتروني", "Email")}</small><bdi>{f.email}</bdi></div>}
                          {f.other && <div><small>{t("المسافر", "Traveller")}</small>{f.traveller} · <bdi>{toE164(f.contact, f.guestCountry)}</bdi></div>}
                          {!!f.companions.filter(Boolean).length && <div><small>{t("المرافقون", "Companions")}</small>{f.companions.filter(Boolean).join("، ")}</div>}
                          {(f.notes || f.unusual || f.mobility) && <div><small>{t("ملاحظات وطلبات", "Notes & requests")}</small>{[f.unusual,f.mobility,f.notes].filter(Boolean).join(" · ")}</div>}
                        </div>
                      </section>
                      <p className="air-review-payment">{t("يتاح الدفع بعد تأكيد التوافر. يتأكد الحجز بعد نجاح الدفع.", "Payment opens after availability is verified. Payment confirms your booking.")}</p>
                      {login && <a className="air-review-login" href={"/" + lang + "/signin?next=/" + lang + "/airport"}>
                        {t("سجل الدخول لإرسال الطلب", "Sign in to submit")}
                      </a>}
                    </div>
                  </>
                )}
              </>
            )}
            {step !== 1 && (
              <div className={step === 0 ? "air-actions" : "air-actions air-actions-sticky"}>
                {pack && step >= 2 && <strong className="air-actions-total"><small>{t("الإجمالي التقديري", "Estimated total")}</small>{subtotal(total)}</strong>}
                <button
                  className={buttonClass("primary", "flex-1")}
                  disabled={busy || photoConsentInvalid}
                >
                  {busy
                    ? "…"
                    : step === 0
                      ? t("استعرض الخدمات", "Browse services")
                      : step === 2
                        ? t("مراجعة الطلب", "Review request")
                        : t("إرسال طلب الحجز", "Submit booking request")}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
