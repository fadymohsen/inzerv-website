"use client";
import { useState, useEffect, useRef } from "react";
import type { Dict } from "@/dictionaries/en";
import { models, notice, type Config, type Car, type Label } from "@/lib/ride";
import { Select } from "@/components/Select";
import { PhoneField } from "@/components/PhoneField";
import { LocationMapPicker } from "@/components/limousine/LocationMapPicker";
import { toE164, isPhoneLengthValid, type CountryCode } from "@/lib/phone";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { CheckIcon, ArrowIcon, CarIcon } from "@/components/Icons";
import { useSession } from "@/components/SessionProvider";
import { auth } from "@/lib/api-client";
import Link from "next/link";
import { Vehicle } from "../Fleet";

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
const initial = {
  from: "",
  to: "",
  day: "",
  time: "",
  returnDay: "",
  returnTime: "",
  passengers: "1",
  bags: "0",
  name: "",
  phone: "",
  guestName: "",
  guestPhone: "",
  flight: "",
  airline: "",
  arrival: "",
  terminal: "",
  notes: "",
};
type Quote = {
  available: boolean;
  reason?: string;
  car?: Car;
  rackFee: number;
  fare: number;
  extras: (Label & { price: number })[];
  total: number;
  revision: number;
};
const empty = {
  address: "",
  lat: null as number | null,
  lng: null as number | null,
};
function digits(s: string) {
  return s.replace(/[٠-٩۰-۹]/g, (n) => String(n.charCodeAt(0) % 16));
}
export default function RideRequest({
  lang,
  wizard,
}: {
  lang: "ar" | "en";
  wizard: Dict["limousine"]["wizard"];
}) {
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const [config, setConfig] = useState<Config | null>(null),
    [failed, setFailed] = useState(false),
    [retry, setRetry] = useState(0);
  const [step, setStep] = useState(0),
    [form, setForm] = useState(initial),
    [round, setRound] = useState(false),
    [other, setOther] = useState(false);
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
  const update = (key: keyof typeof form, value: string) => {
    setError("");
    setForm((f) => ({ ...f, [key]: value }));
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
  const estimated = config?.estimated;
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
  const { from, to, day, time, returnDay, returnTime } = form;
  const departure = day + "T" + time,
    back = round ? returnDay + "T" + returnTime : "";
  const passengers = Number(form.passengers),
    bags = Number(form.bags);
  const place = (id: string) => config?.places.find((p) => p.id === id);
  const airport = place(from)?.airport;
  const counts = !!form.bags && passengers > 0 && bags >= 0;
  const key =
    config && !failed && counts
      ? JSON.stringify({
          from,
          to,
          back: round ? "round" : "",
          passengers,
          bags,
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
  const quote = result?.key === key ? result.quote : undefined;
  const car = quote?.car;
  const min = timeInEgypt(
    Math.ceil((now + (config?.leadMinutes ?? 60) * 60000) / 60000) * 60000,
  );
  const start = place(from)?.[lang],
    end = place(to)?.[lang];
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
    setExtras([]);
    setRetry((x) => x + 1);
  };
  const move = (n: number) => {
    setStep(n);
    setError("");
    top.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  const field = (
    k: keyof typeof form,
    label: string,
    type = "text",
    minimum?: string,
    max = 120,
  ) => (
    <label className="rq-field">
      {label}
      <input
        lang={type === "text" ? lang : "en"}
        dir={type === "text" ? "auto" : "ltr"}
        required={k !== "terminal"}
        maxLength={max}
        className="rq-input"
        type={type}
        name={k}
        min={minimum}
        value={form[k]}
        onChange={(e) => update(k, digits(e.target.value))}
      />
    </label>
  );
  const location = (k: "from" | "to", label: string) => (
    <div className="rq-field">
      <label htmlFor={"ride-" + k}>{label}</label>
      <Select
        id={"ride-" + k}
        required
        searchable
        searchPlaceholder={t("ابحث بالاسم", "Search by name")}
        placeholder={t("مدينة أو مطار", "City or airport")}
        options={(config?.places ?? []).map((p) => ({
          value: p.id,
          label: p[lang],
        }))}
        value={form[k]}
        onChange={(v) => {
          update(k, v);
          if (k === "from") setPickup(empty);
          else setDropoff(empty);
        }}
      />
    </div>
  );
  const stepper = (k: "passengers" | "bags", label: string, minV: number, maxV = 30) => (
    <div className="rq-field">
      <label htmlFor={`rq-${k}`}>{label}</label>
      <div className="rq-stepper">
        <button
          type="button"
          className="rq-stepper-btn"
          disabled={Number(form[k]) <= minV}
          onClick={() => update(k, String(Math.max(minV, Number(form[k]) - 1)))}
          aria-label="decrease"
        >−</button>
        <input
          id={`rq-${k}`}
          className="rq-stepper-val"
          dir="ltr"
          required
          inputMode="numeric"
          pattern="[0-9]+"
          maxLength={3}
          value={form[k]}
          onChange={(e) => {
            const v = digits(e.target.value);
            if (/^\d*$/.test(v)) update(k, v);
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
          aria-label="increase"
        >+</button>
      </div>
    </div>
  );
  const phone = (guest: boolean) => {
    const k = guest ? "guestPhone" : "phone";
    return (
      <div className="rq-field">
        <label htmlFor={k}>
          {guest
            ? t("موبايل المسافر", "Passenger mobile")
            : t("رقم الموبايل", "Mobile number")}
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
          invalid={false}
        />
      </div>
    );
  };
  const address = (first: boolean) => {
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
        airports={[]}
        airportId={null}
        locale={lang}
        t={wizard}
        onChange={(v) => (first ? setPickup : setDropoff)(v)}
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
    extras,
    departure,
    back,
    car: car?.id,
    total: quote?.total,
    revision: quote?.revision,
    name: form.name.trim(),
    phone: toE164(form.phone, country),
    pickup: pickup.address.trim(),
    dropoff: dropoff.address.trim(),
    pin: pin(pickup),
    endPin: pin(dropoff),
    notes: form.notes.trim() || undefined,
    ...(other
      ? {
          guestName: form.guestName.trim(),
          guestPhone: toE164(form.guestPhone, guestCode),
        }
      : {}),
    ...(airport
      ? {
          flight: form.flight.trim(),
          airline: form.airline.trim(),
          arrival: form.arrival,
          terminal: form.terminal.trim() || undefined,
        }
      : {}),
  };
  const submit = async () => {
    if (!config || busy || !counts || !quote?.available || !start || !end)
      return;
    if (
      departure < min ||
      (round && (!returnDay || !returnTime || back <= departure))
    ) {
      move(0);
      setError(
        t(
          "راجع موعد الاستلام والعودة والحد الأدنى للحجز.",
          "Check pickup, return and minimum booking time.",
        ),
      );
      return;
    }
    if (step === 0) {
      move(1);
      return;
    }
    if (
      !data.name ||
      !data.pickup ||
      !data.dropoff ||
      !isPhoneLengthValid(form.phone, country) ||
      !data.phone ||
      (other &&
        (!data.guestName ||
          !isPhoneLengthValid(form.guestPhone, guestCode) ||
          !data.guestPhone)) ||
      (airport && (!data.flight || !data.airline || !data.arrival))
    ) {
      move(1);
      setError(
        t(
          "تأكد من صحة الأسماء وأرقام الهاتف والعناوين وبيانات الطيران.",
          "Check names, phone numbers, addresses and flight details.",
        ),
      );
      return;
    }
    if (step === 1) {
      move(2);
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
      setReference(receipt.referenceNumber);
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
  const row = (label: string, value?: string | number | null) =>
    value != null && value !== "" ? (
      <div className="rq-row">
        <span>{label}</span>
        <bdi>{value}</bdi>
      </div>
    ) : null;
  const total = quote?.available && (
    <div className="rq-price" aria-live="polite">
      {row(t("سعر الرحلة", "Trip fare"), money(quote.fare))}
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
          {t("احجز الليموزين", "Book your ride")}
        </h1>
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
              <Link className="rq-success-cta" href={`/${lang}/account/requests`}>
                {t("تابع طلبك", "Track your request")}
                <ArrowIcon size={18} />
              </Link>
            </div>
          ) : (
            <form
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
                        <div className="rq-toggle">
                          {[false, true].map((v) => (
                            <button
                              key={String(v)}
                              type="button"
                              aria-pressed={round === v}
                              onClick={() => setRound(v)}
                            >
                              {v
                                ? t("ذهاب وعودة", "Round trip")
                                : t("ذهاب فقط", "One way")}
                            </button>
                          ))}
                        </div>
                        <div className="rq-pair">
                          {location("from", t("مكان الاستلام", "Pickup"))}
                          {location("to", t("الوجهة", "Destination"))}
                        </div>
                        <div className="rq-pair">
                          <DateField
                            label={t("تاريخ الذهاب", "Departure date")}
                            value={form.day}
                            min={min.slice(0, 10)}
                            onChange={(v) => update("day", v)}
                            lang={lang}
                          />
                          <TimeField
                            label={t("وقت الاستلام", "Pickup time")}
                            value={form.time}
                            min={day === min.slice(0, 10) ? min.slice(11) : undefined}
                            onChange={(v) => update("time", v)}
                            lang={lang}
                          />
                        </div>
                        {round && (
                          <div className="rq-pair">
                            <DateField
                              label={t("تاريخ العودة", "Return date")}
                              value={form.returnDay}
                              min={day || min.slice(0, 10)}
                              onChange={(v) => update("returnDay", v)}
                              lang={lang}
                            />
                            <TimeField
                              label={t("وقت العودة", "Return time")}
                              value={form.returnTime}
                              min={returnDay === day ? time : undefined}
                              onChange={(v) => update("returnTime", v)}
                              lang={lang}
                            />
                          </div>
                        )}
                        <p className="rq-hint">
                          {t(
                            "بتوقيت مصر · الحد الأدنى للحجز المسبق",
                            "Egypt local time · Book at least",
                          )}{" "}
                          {config?.leadMinutes ?? 60}{" "}
                          {t("دقيقة", "minutes ahead")}
                        </p>
                      </div>
                    </div>

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("الركاب والحقائب", "Passengers & bags")}
                      </div>
                      <div className="rq-details-body">
                        <div className="rq-pair">
                          {stepper("passengers", t("عدد الركاب", "Passengers"), 1, 20)}
                          {stepper("bags", t("عدد الحقائب", "Bags"), 0, 30)}
                        </div>
                        {!counts && (
                          <p role="alert">
                            {t(
                              "أدخل عدد الركاب والحقائب. الحد الأدنى راكب واحد.",
                              "Enter both counts with at least one passenger.",
                            )}
                          </p>
                        )}
                      </div>
                    </div>

                    {failed || (config && !config.routes.length) ? (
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

                    {car && (
                      <>
                        <div className="rq-car">
                          <div>
                            {car.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={car.image} alt={models[car.id][lang]} />
                            ) : (
                              <Vehicle name={car.id} id="quote-vehicle" />
                            )}
                          </div>
                          <div>
                            <small>
                              {t(
                                "السيارة المناسبة لرحلتك",
                                "Your recommended ride",
                              )}
                            </small>
                            <h2>{car.id}</h2>
                            <p>{models[car.id][lang]}</p>
                            <p>
                              {t("حتى", "Up to")} {car.seats}{" "}
                              {t("ركاب", "passengers")} ·{" "}
                              {quote?.rackFee ? 20 : car.bags}{" "}
                              {t("حقائب", "bags")}
                            </p>
                            {car.id === "SUV" && (
                              <small>
                                {t(
                                  "حتى 4 ركاب مع 6 حقائب، أو 5 مع حقيبة، أو 6 بدون حقائب.",
                                  "4 passengers with 6 bags, 5 with 1, or 6 without bags.",
                                )}
                              </small>
                            )}
                            {quote?.available && (
                              <strong>{money(quote.total)}</strong>
                            )}
                          </div>
                        </div>
                        <p className="rq-hint">{notice[lang]}</p>
                      </>
                    )}

                    {key && result?.key !== key && (
                      <p role="status">
                        {t("جارٍ تحديد السيارة…", "Finding your ride…")}
                      </p>
                    )}

                    {!!config?.routes.length &&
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
                        {field("name", t("الاسم بالكامل", "Full name"))}
                        {phone(false)}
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
                            {field("guestName", t("اسم المسافر", "Passenger name"))}
                            {phone(true)}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("العناوين", "Addresses")}
                      </div>
                      <div className="rq-details-body">
                        {address(true)}
                        {address(false)}
                      </div>
                    </div>

                    {airport && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">
                          {t("بيانات رحلة الطيران", "Flight details")}
                        </div>
                        <div className="rq-details-body">
                          <div className="rq-pair">
                            {field(
                              "flight",
                              t("رقم الرحلة", "Flight number"),
                              "text",
                              undefined,
                              20,
                            )}
                            {field("airline", t("شركة الطيران", "Airline"))}
                          </div>
                          {field(
                            "arrival",
                            t(
                              "موعد الوصول المتوقع بتوقيت مصر",
                              "Expected arrival in Egypt local time",
                            ),
                            "datetime-local",
                          )}
                          {field(
                            "terminal",
                            t("صالة الوصول (اختياري)", "Terminal (optional)"),
                            "text",
                            undefined,
                            80,
                          )}
                        </div>
                      </div>
                    )}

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
                          {car.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={car.image} alt={models[car.id][lang]} />
                          ) : (
                            <Vehicle name={car.id} id="review-vehicle" />
                          )}
                        </div>
                        <div className="rq-review-mini-car-info">
                          <strong>{car.id}</strong>
                          <span>{models[car.id][lang]}</span>
                          <span>
                            {t("حتى", "Up to")} {car.seats}{" "}
                            {t("ركاب", "passengers")} ·{" "}
                            {quote?.rackFee ? 20 : car.bags}{" "}
                            {t("حقائب", "bags")}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("تفاصيل الرحلة", "Trip details")}
                      </div>
                      {row(t("المسار", "Route"), start + t(" ← ", " → ") + end)}
                      {row(t("الذهاب", "Departure"), departure.replace("T", " "))}
                      {round && row(t("العودة", "Return"), back.replace("T", " "))}
                      {row(t("الركاب", "Passengers"), passengers)}
                      {row(t("الحقائب", "Bags"), bags)}
                    </div>

                    <div className="rq-review-group">
                      <div className="rq-review-heading">
                        {t("بيانات التواصل", "Contact")}
                      </div>
                      {row(t("الاسم", "Name"), data.name)}
                      {row(t("الموبايل", "Phone"), data.phone)}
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
                          data.pin.lat + ", " + data.pin.lng,
                        )}
                      {row(t("الوصول", "Destination"), data.dropoff)}
                      {data.endPin &&
                        row(
                          t("موقع الوصول", "Destination pin"),
                          data.endPin.lat + ", " + data.endPin.lng,
                        )}
                    </div>

                    {airport && (
                      <div className="rq-review-group">
                        <div className="rq-review-heading">
                          {t("بيانات الطيران", "Flight details")}
                        </div>
                        {row(t("رقم الرحلة", "Flight"), data.flight)}
                        {row(t("شركة الطيران", "Airline"), data.airline)}
                        {row(
                          t("الوصول المتوقع", "Expected arrival"),
                          data.arrival?.replace("T", " "),
                        )}
                        {row(t("الصالة", "Terminal"), data.terminal)}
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
                      disabled={busy || !quote?.available || !counts}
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
                  {estimated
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

function DateField({
  label, value, min: minProp, onChange, lang,
}: {
  label: string; value: string; min?: string;
  onChange: (v: string) => void; lang: "ar" | "en";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pad = (n: number) => String(n).padStart(2, "0");
  const sel = value ? new Date(value + "T12:00") : null;
  const minD = minProp ? new Date(minProp + "T12:00") : null;
  const [todayD] = useState<Date>(() => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; });
  const [vy, setVy] = useState(() => sel?.getFullYear() ?? new Date().getFullYear());
  const [vm, setVm] = useState(() => sel?.getMonth() ?? new Date().getMonth());
  const months = lang === "ar"
    ? ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
    : ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dows = lang === "ar"
    ? ["أح","إث","ثل","أر","خم","جم","سب"]
    : ["S","M","T","W","T","F","S"];
  const toggleOpen = () => {
    if (!open) {
      const d = sel ?? (minD && minD > todayD ? minD : todayD);
      setVy(d.getFullYear()); setVm(d.getMonth());
    }
    setOpen((o) => !o);
  };
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  const startDow = new Date(vy, vm, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const prevM = () => { if (vm === 0) { setVm(11); setVy((y) => y - 1); } else setVm((m) => m - 1); };
  const nextM = () => { if (vm === 11) { setVm(0); setVy((y) => y + 1); } else setVm((m) => m + 1); };
  const selectDay = (d: number) => { onChange(`${vy}-${pad(vm + 1)}-${pad(d)}`); setOpen(false); };
  const isDisabled = (d: number) => !!minD && new Date(vy, vm, d, 12) < minD;
  const isSel = (d: number) => !!sel && sel.getFullYear() === vy && sel.getMonth() === vm && sel.getDate() === d;
  const isToday = (d: number) => todayD.getFullYear() === vy && todayD.getMonth() === vm && todayD.getDate() === d;
  const display = sel ? `${pad(sel.getDate())}/${pad(sel.getMonth() + 1)}/${sel.getFullYear()}` : "";
  return (
    <div className="rq-field" ref={ref} style={{ position: "relative" }}>
      <label>{label}</label>
      <button type="button" className="rq-input rq-date-trigger" onClick={toggleOpen} aria-haspopup="dialog" aria-expanded={open}>
        <span style={{ flex: 1, textAlign: "start" }}>
          {display || <span style={{ opacity: 0.38, fontWeight: 400 }}>DD/MM/YYYY</span>}
        </span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2.5" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>
      {open && (
        <div className="rq-cal-pop" role="dialog" dir="ltr">
          <div className="rq-cal-header">
            <button type="button" className="rq-cal-nav" onClick={prevM}>‹</button>
            <span>{months[vm]} {vy}</span>
            <button type="button" className="rq-cal-nav" onClick={nextM}>›</button>
          </div>
          <div className="rq-cal-grid">
            {dows.map((d, i) => <span key={i} className="rq-cal-dow">{d}</span>)}
            {cells.map((d, i) =>
              d ? (
                <button key={i} type="button" disabled={isDisabled(d)} onClick={() => selectDay(d)}
                  className={`rq-cal-day${isSel(d) ? " rq-cal-sel" : ""}${isToday(d) && !isSel(d) ? " rq-cal-today" : ""}`}
                >{d}</button>
              ) : <span key={i} />
            )}
          </div>
          <div className="rq-cal-footer">
            <button type="button" className="rq-cal-foot-btn" onClick={() => { onChange(""); setOpen(false); }}>
              {lang === "ar" ? "مسح" : "Clear"}
            </button>
            <button type="button" className="rq-cal-foot-btn" onClick={() => {
              const d = new Date();
              onChange(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
              setOpen(false);
            }}>
              {lang === "ar" ? "اليوم" : "Today"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TimeField({
  label, value, min: minTime, onChange, lang,
}: {
  label: string; value: string; min?: string;
  onChange: (v: string) => void; lang: "ar" | "en";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const to24 = (h12: number, m: number, ap: "AM" | "PM") => {
    const h = ap === "PM" ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };
  const parse = (v: string) => {
    if (!v || !/^\d{2}:\d{2}$/.test(v)) return { h12: 12, m: 0, ap: "PM" as const };
    const [hh, mm] = v.split(":").map(Number);
    const rounded = Math.round(mm / 5) * 5;
    return {
      h12: hh === 0 ? 12 : hh > 12 ? hh - 12 : hh,
      m: rounded >= 60 ? 55 : rounded,
      ap: (hh < 12 ? "AM" : "PM") as "AM" | "PM",
    };
  };
  const { h12, m: selMin, ap: ampm } = parse(value);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const isDisabled = (h2: number, m2: number, a2: "AM" | "PM") =>
    !!minTime && to24(h2, m2, a2) < minTime;
  const set = (h2: number, m2: number, a2: "AM" | "PM") => onChange(to24(h2, m2, a2));
  const display = value ? `${h12}:${String(selMin).padStart(2, "0")} ${ampm}` : "";
  return (
    <div className="rq-field" ref={ref} style={{ position: "relative" }}>
      <label>{label}</label>
      <button type="button" className="rq-input rq-time-trigger" onClick={() => setOpen((o) => !o)} aria-haspopup="dialog" aria-expanded={open}>
        <span style={{ flex: 1, textAlign: "start" }}>
          {display || <span style={{ opacity: 0.38, fontWeight: 400 }}>--:-- --</span>}
        </span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 12" />
        </svg>
      </button>
      {open && (
        <div className="rq-time-pop" role="dialog" dir="ltr">
          <div className="rq-time-col-labels">
            <span>{lang === "ar" ? "الساعة" : "Hour"}</span>
            <span>{lang === "ar" ? "الدقيقة" : "Min"}</span>
            <span />
          </div>
          <div className="rq-time-cols">
            <div className="rq-time-col">
              {hours.map((h) => (
                <button key={h} type="button" disabled={isDisabled(h, selMin, ampm)}
                  onClick={() => set(h, selMin, ampm)}
                  className={`rq-time-btn${h === h12 ? " rq-time-sel" : ""}`}
                >{h}</button>
              ))}
            </div>
            <div className="rq-time-col">
              {minutes.map((m) => (
                <button key={m} type="button" disabled={isDisabled(h12, m, ampm)}
                  onClick={() => set(h12, m, ampm)}
                  className={`rq-time-btn${m === selMin ? " rq-time-sel" : ""}`}
                >{String(m).padStart(2, "0")}</button>
              ))}
            </div>
            <div className="rq-time-col">
              {(["AM", "PM"] as const).map((a) => (
                <button key={a} type="button" disabled={isDisabled(h12, selMin, a)}
                  onClick={() => set(h12, selMin, a)}
                  className={`rq-time-btn${a === ampm ? " rq-time-sel" : ""}`}
                >{a}</button>
              ))}
            </div>
          </div>
          <button type="button" className="rq-time-done" onClick={() => setOpen(false)}>
            {lang === "ar" ? "تأكيد" : "Done"}
          </button>
        </div>
      )}
    </div>
  );
}
