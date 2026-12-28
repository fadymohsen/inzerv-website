"use client";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { ServiceInquiryForm } from "../services/ServiceInquiryForm";
import { RideIcon } from "../limousine/RideIcon";
import { buttonClass } from "@/components/Button";

function egyptTime(local: string) {
  const utc = Date.parse(local + "Z");
  const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return [2, 3]
    .map((offset) => utc - offset * 3600000)
    .find((ms) => format.format(ms).replace(" ", "T") === local);
}

export function Assistance({ lang }: { lang: Locale }) {
  const t = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const [out, setOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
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
  const counts = [
    t("بالغون", "Adults"),
    t("أطفال", "Children"),
    t("رضّع", "Infants"),
  ];
  const timeLabel = out
    ? t("موعد الإقلاع", "Scheduled takeoff")
    : t("موعد الهبوط", "Scheduled landing");
  return (
    <section
      id="assistance"
      className="scroll-mt-20 bg-bg-light px-4 py-12 text-navy sm:py-20"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">
          {t("متى تحتاج المساعدة؟", "When do you need assistance?")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map(({ title, body, icon }, i) => (
            <button
              key={icon}
              type="button"
              aria-pressed={Number(out) === i}
              onClick={() => {
                setOut(i === 1);
                setError("");
                setMessage("");
              }}
              className="rounded-2xl border border-line bg-white p-5 text-start transition-colors aria-pressed:border-turquoise aria-pressed:bg-navy aria-pressed:text-white"
            >
              <span className="mb-2 flex items-center gap-3 text-xl font-semibold">
                <span className="rounded-xl bg-turquoise p-2 text-navy">
                  <RideIcon name={icon} />
                </span>
                {title}
              </span>
              <span className="leading-relaxed opacity-85">{body}</span>
            </button>
          ))}
        </div>
        <form
          className="mt-5 grid gap-5 rounded-3xl border border-line bg-white p-5 sm:p-8"
          onChange={() => {
            setError("");
            setMessage("");
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const time = String(data.get("time"));
            const ms = egyptTime(time);
            if (!ms || ms - Date.now() < 86400000)
              return setError(
                t(
                  "اختر موعدًا صحيحًا بعد 24 ساعة على الأقل.",
                  "Choose a valid flight time at least 24 hours from now.",
                ),
              );
            if (!counts.some((key) => Number(data.get(key)) > 0))
              return setError(
                t(
                  "أضف مسافرًا واحدًا على الأقل.",
                  "Add at least one traveller.",
                ),
              );
            setMessage(
              [
                options[Number(out)].title,
                data.get("airport"),
                t("الصالة", "Terminal") + " " + (data.get("terminal") || t("غير محددة", "unknown")),
                data.get("type"),
                timeLabel + " " + time.replace("T", " "),
                ...counts.map((key) => key + " " + data.get(key)),
              ].join(" • "),
            );
            requestAnimationFrame(() =>
              document
                .getElementById("air-result")
                ?.scrollIntoView({ block: "center" }),
            );
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="air-field">
              {t("المطار في مصر", "Airport in Egypt")}
              <input
                name="airport"
                required
                pattern=".*\S.*"
                placeholder={t("اسم المطار أو رمزه", "Airport name or code")}
              />
            </label>
            <label className="air-field">
              {t("الصالة", "Terminal")}
              <input
                name="terminal"
                placeholder={t("لا أعرف", "I don’t know")}
              />
            </label>
            <label className="air-field">
              {t("نوع الرحلة", "Flight type")}
              <select name="type">
                <option>{t("دولية", "International")}</option>
                <option>{t("داخلية", "Domestic")}</option>
              </select>
            </label>
            <label className="air-field">
              {timeLabel}
              <input
                type="datetime-local"
                required
                name="time"
                lang="en"
                dir="ltr"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {counts.map((key, i) => (
              <label key={key} className="air-field">
                {key}
                <input
                  type="number"
                  lang="en"
                  dir="ltr"
                  required
                  min="0"
                  defaultValue={i === 0 ? 1 : 0}
                  name={key}
                />
              </label>
            ))}
          </div>
          <p className="text-sm text-ink-muted">
            {t(
              "أدخل الموعد بتوقيت مصر كما يظهر على التذكرة، قبل الرحلة بـ24 ساعة على الأقل.",
              "Use the time on your ticket in Egypt local time, at least 24 hours in advance.",
            )}
          </p>
          {error && (
            <p role="alert" className="text-error">
              {error}
            </p>
          )}
          <button className={buttonClass("primary")}>
            {t("استعرض الخدمات", "Browse services")}
          </button>
        </form>
        {message && (
          <div id="air-result" className="mt-6 rounded-3xl bg-white p-5 sm:p-8">
            <h3 role="status" className="text-xl font-semibold">
              {t(
                "لا توجد باقات منشورة لهذه الرحلة حاليًا",
                "No published packages for this flight yet",
              )}
            </h3>
            <p className="mb-6 mt-2 text-ink-muted">
              {t(
                "عدّل تفاصيل الرحلة أو أرسل استفسارًا للفريق عن التوافر والأسعار. الاستفسار لا يؤكد الحجز.",
                "Change the flight details above or ask our team about availability and prices. Sending an inquiry does not confirm a booking.",
              )}
            </p>
            <ServiceInquiryForm locale={lang} airportMessage={message} />
          </div>
        )}
      </div>
    </section>
  );
}
