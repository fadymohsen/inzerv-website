"use client";

import { useState } from "react";
import { buttonClass } from "@/components/Button";
import { Spinner } from "@/components/Icons";
import type { Locale } from "@/lib/i18n";

type Status = "idle" | "sending" | "sent" | "error";

const copy = {
  en: {
    title: "Don't see what you need?",
    sub: "Tell us what you're looking for. We'll get back to you.",
    name: "Your name",
    email: "Your email",
    service: "Service you need",
    servicePlaceholder: "Select a service",
    serviceOptions: [
      "Government Documents",
      "Airport Reception & Limousine",
      "Real Estate",
      "Healthcare",
      "Other",
    ],
    message: "Tell us more",
    messagePlaceholder: "Describe what you need from Inzerv…",
    send: "Send enquiry",
    sending: "Sending…",
    successTitle: "Message received",
    successText: "Our team will get back to you during working hours (9 AM – 9 PM Cairo time).",
    errorText: "Something went wrong. Please try again.",
    required: "Required",
    errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email.",
      message: "Please describe what you need.",
    },
  },
  ar: {
    title: "مش لاقي اللي تحتاجه؟",
    sub: "أخبرنا بما تبحث عنه وسنتواصل معك.",
    name: "اسمك",
    email: "بريدك الإلكتروني",
    service: "الخدمة اللي تحتاجها",
    servicePlaceholder: "اختر خدمة",
    serviceOptions: [
      "المستندات الحكومية",
      "الاستقبال المطاري والليموزين",
      "العقارات",
      "الرعاية الصحية",
      "أخرى",
    ],
    message: "أخبرنا أكثر",
    messagePlaceholder: "اوصف اللي تحتاجه من إنزيرف…",
    send: "إرسال الاستفسار",
    sending: "جاري الإرسال…",
    successTitle: "تم استلام رسالتك",
    successText: "سيتواصل معك فريقنا خلال ساعات العمل (٩ صباحًا – ٩ مساءً بتوقيت القاهرة).",
    errorText: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    required: "مطلوب",
    errors: {
      name: "يرجى إدخال اسمك.",
      email: "يرجى إدخال بريد إلكتروني صالح.",
      message: "يرجى وصف ما تحتاجه.",
    },
  },
} as const;

const inputClass =
  "block min-h-12 w-full rounded-btn border border-line bg-white px-4 text-base text-navy placeholder:text-text-secondary focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise aria-[invalid=true]:border-error";

const selectClass =
  `${inputClass} cursor-pointer appearance-none bg-[length:1.25rem_1.25rem] bg-[position:right_0.75rem_center] bg-no-repeat rtl:bg-[position:left_0.75rem_center] bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%230B1F3F' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")]`;

export function ServiceInquiryForm({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "message", string>>>({});

  function validate(data: FormData) {
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const e: typeof errors = {};
    if (!name) e.name = t.errors.name;
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = t.errors.email;
    if (!message) e.message = t.errors.message;
    return e;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const errs = validate(data);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus("sending");
    setErrors({});
    try {
      const service = String(data.get("service") ?? "").trim();
      const topic = service
        ? (locale === "ar" ? `استفسار عن خدمة: ${service}` : `Service Enquiry: ${service}`)
        : (locale === "ar" ? "استفسار عن خدمة" : "Service Enquiry");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name")).trim(),
          email: String(data.get("email")).trim(),
          topic,
          message: String(data.get("message")).trim(),
          locale,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg-light px-8 py-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-turquoise/15 text-turquoise">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-navy">{t.successTitle}</p>
        <p className="max-w-[40ch] text-sm text-ink-muted">{t.successText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className="mb-2 block text-sm font-medium">{t.name}</label>
          <input
            id="inq-name"
            name="name"
            type="text"
            className={inputClass}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="mt-1.5 text-xs text-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="inq-email" className="mb-2 block text-sm font-medium">{t.email}</label>
          <input
            id="inq-email"
            name="email"
            type="email"
            className={inputClass}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="mt-1.5 text-xs text-error">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="inq-service" className="mb-2 block text-sm font-medium">{t.service}</label>
        <select id="inq-service" name="service" className={selectClass} defaultValue="">
          <option value="" disabled>{t.servicePlaceholder}</option>
          {t.serviceOptions.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="inq-message" className="mb-2 block text-sm font-medium">{t.message}</label>
        <textarea
          id="inq-message"
          name="message"
          rows={4}
          className={`${inputClass} resize-none py-3`}
          placeholder={t.messagePlaceholder}
          aria-invalid={!!errors.message}
        />
        {errors.message && <p className="mt-1.5 text-xs text-error">{errors.message}</p>}
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
          {t.errorText}
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className={buttonClass("primary", "min-h-14 text-base")}>
        {status === "sending" ? <><Spinner size={18} />{t.sending}</> : t.send}
      </button>
    </form>
  );
}
