"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { buttonClass } from "@/components/Button";
import { Field, describedBy, inputClass } from "@/components/forms";
import { CheckIcon } from "@/components/Icons";
import { PhoneField } from "@/components/PhoneField";
import { Select } from "@/components/Select";
import { useSession } from "@/components/SessionProvider";
import type { Dict } from "@/dictionaries/en";
import { ApiError, auth } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n";
import { DEFAULT_PHONE_COUNTRY, flagEmoji, isPhoneLengthValid, toE164, type CountryCode } from "@/lib/phone";
import { safeNext } from "@/lib/safe-next";
import { PasswordInput } from "./PasswordInput";
import { getCountries } from "libphonenumber-js";

const emailRe = /^\S+@\S+\.\S+$/;

export function SignUpForm({
  locale,
  t,
  legal,
  phoneCountryLabel,
  searchCountryLabel,
}: {
  locale: Locale;
  t: Dict["auth"];
  legal: { terms: string; privacy: string };
  phoneCountryLabel: string;
  searchCountryLabel: string;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const { status, setUser } = useSession();
  const nextParam = search.get("next");
  const next = safeNext(nextParam, locale, `/${locale}/request`);
  const nextQuery = nextParam ? `?next=${encodeURIComponent(next)}` : "";

  const [f, setF] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "",
    password: "",
    confirm: "",
  });
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>(DEFAULT_PHONE_COUNTRY);
  const countryOptions = useMemo(() => {
    const display = new Intl.DisplayNames([locale], { type: "region" });
    return getCountries()
      .map((code) => {
        const name = display.of(code) ?? code;
        const flag = flagEmoji(code as CountryCode);
        return { value: code, label: `${flag} ${name}` };
      })
      .sort((a, b) => a.label.replace(/^[^\p{L}]+/u, "").localeCompare(b.label.replace(/^[^\p{L}]+/u, ""), locale));
  }, [locale]);
  const [consent, setConsent] = useState(false);
  const [ageOk, setAgeOk] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pwChecks = [f.password.length >= 8, /[A-Z]/.test(f.password), /\d/.test(f.password), /[^A-Za-z0-9]/.test(f.password)];
  const pwStrong = pwChecks.every(Boolean);
  const [step, setStep] = useState<"form" | "verify">("form");
  const [otp, setOtp] = useState("");
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (status === "authenticated") router.replace(next);
  }, [status, router, next]);

  function mapApiError(err: unknown) {
    if (err instanceof ApiError) {
      return err.status === 0 || err.status === 503
        ? t.errors.network
        : err.status === 409
          ? /phone/i.test(err.message)
            ? t.errors.phoneExists
            : t.errors.emailExists
          : err.status === 429
            ? t.errors.tooMany
            : err.status === 400
              ? err.message
              : t.errors.generic;
    }
    return t.errors.generic;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!f.firstName.trim()) found.firstName = t.errors.required;
    if (!f.lastName.trim()) found.lastName = t.errors.required;
    if (!emailRe.test(f.email.trim())) found.email = t.errors.email;
    if (!f.phone.trim()) found.phone = t.errors.required;
    else if (!isPhoneLengthValid(f.phone, phoneCountry)) found.phone = t.errors.phoneInvalid;
    if (!pwStrong) found.password = t.errors.password;
    if (f.confirm !== f.password) found.confirm = t.errors.match;
    if (!ageOk) found.age = t.signup.ageRequired;
    if (!consent) found.consent = t.errors.consent;
    setErrors(found);
    setError("");
    if (Object.keys(found).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setBusy(true);
    try {
      await auth.sendRegisterOtp({
        email: f.email.trim().toLowerCase(),
        phone: toE164(f.phone, phoneCountry) ?? f.phone.trim(),
        firstName: f.firstName.trim(),
      });
      setOtp("");
      setResent(false);
      setStep("verify");
    } catch (err) {
      setError(mapApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function onVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanOtp = otp.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setErrors({ otp: t.signup.codeInvalid });
      return;
    }
    setErrors({});
    setError("");
    setBusy(true);
    try {
      const { user } = await auth.register({
        firstName: f.firstName.trim(),
        lastName: f.lastName.trim(),
        email: f.email.trim().toLowerCase(),
        password: f.password,
        phone: toE164(f.phone, phoneCountry) ?? f.phone.trim(),
        countryOfResidence: f.country.trim() || undefined,
        otp: cleanOtp,
      });
      setUser(user);
      router.replace(next);
    } catch (err) {
      setError(mapApiError(err));
      setBusy(false);
    }
  }

  async function onResendOtp() {
    if (resending || busy) return;
    setResending(true);
    setError("");
    setResent(false);
    try {
      await auth.sendRegisterOtp({
        email: f.email.trim().toLowerCase(),
        phone: toE164(f.phone, phoneCountry) ?? f.phone.trim(),
        firstName: f.firstName.trim(),
      });
      setResent(true);
    } catch (err) {
      setError(mapApiError(err));
    } finally {
      setResending(false);
    }
  }

  const terms = (
    <Link key="terms" href={`/${locale}/terms`} target="_blank" className="font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-4">
      {legal.terms}
    </Link>
  );
  const privacy = (
    <Link key="privacy" href={`/${locale}/privacy-policy`} target="_blank" className="font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-4">
      {legal.privacy}
    </Link>
  );
  const consentParts = t.signup.consent.split(/(\{terms\}|\{privacy\})/).map((p, i) =>
    p === "{terms}" ? terms : p === "{privacy}" ? privacy : <span key={i}>{p}</span>,
  );

  if (step === "verify") {
    const emailClean = f.email.trim().toLowerCase();
    const subParts = t.signup.verifySub.split("{email}");
    return (
      <form onSubmit={onVerifySubmit} noValidate className="flex flex-col gap-6">
        <div className="rounded-btn border border-line bg-surface-soft px-4 py-4">
          <p className="font-medium text-navy">{t.signup.verifyTitle}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {subParts[0]}
            <strong dir="ltr" className="inline-block font-semibold text-navy">
              {emailClean}
            </strong>
            {subParts[1] ?? ""}
          </p>
        </div>

        <Field id="su-otp" label={t.signup.codeLabel} error={errors.otp} required>
          <input
            id="su-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            maxLength={6}
            autoFocus
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            aria-invalid={!!errors.otp}
            aria-describedby={describedBy("su-otp", !!errors.otp, false)}
            placeholder="000000"
            className={`${inputClass} text-center text-2xl font-semibold tracking-[0.4em]`}
          />
        </Field>

        {resent && (
          <p role="status" className="rounded-btn border border-turquoise/40 bg-turquoise/10 px-4 py-3 text-sm text-navy">
            {t.signup.resent}
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-btn border border-error/40 px-4 py-3 text-sm text-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={buttonClass("primary", "w-full")}>
          {busy ? "…" : t.signup.verifySubmit}
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <button
            type="button"
            disabled={resending || busy}
            onClick={onResendOtp}
            className="font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-4 disabled:opacity-50"
          >
            {resending ? "…" : t.signup.resend}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setStep("form");
              setError("");
              setErrors({});
              setResent(false);
            }}
            className="text-ink-muted underline underline-offset-4 hover:text-navy"
          >
            {t.signup.editDetails}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id="su-first" label={t.signup.firstName} error={errors.firstName} required>
          <input
            id="su-first"
            autoComplete="given-name"
            value={f.firstName}
            onChange={(e) => set("firstName")(e.target.value)}
            aria-invalid={!!errors.firstName}
            aria-describedby={describedBy("su-first", !!errors.firstName, false)}
            className={inputClass}
          />
        </Field>
        <Field id="su-last" label={t.signup.lastName} error={errors.lastName} required>
          <input
            id="su-last"
            autoComplete="family-name"
            value={f.lastName}
            onChange={(e) => set("lastName")(e.target.value)}
            aria-invalid={!!errors.lastName}
            aria-describedby={describedBy("su-last", !!errors.lastName, false)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id="su-email" label={t.email} error={errors.email} required>
        <input
          id="su-email"
          type="email"
          inputMode="email"
          dir="ltr"
          autoComplete="email"
          value={f.email}
          onChange={(e) => set("email")(e.target.value)}
          aria-invalid={!!errors.email}
          aria-describedby={describedBy("su-email", !!errors.email, false)}
          className={`${inputClass} text-start`}
        />
      </Field>

      <Field id="su-phone" label={t.signup.phone} error={errors.phone} required>
        <PhoneField
          id="su-phone"
          locale={locale}
          countryLabel={phoneCountryLabel}
          searchPlaceholder={searchCountryLabel}
          country={phoneCountry}
          onCountryChange={setPhoneCountry}
          value={f.phone}
          onChange={set("phone")}
          invalid={!!errors.phone}
          describedBy={describedBy("su-phone", !!errors.phone, false)}
        />
      </Field>

      <Field id="su-country" label={t.signup.country}>
        <Select
          id="su-country"
          value={f.country}
          options={countryOptions}
          placeholder={locale === "ar" ? "اختر الدولة" : "Select a country"}
          onChange={set("country")}
          searchable
          searchPlaceholder={searchCountryLabel}
        />
      </Field>

      <Field id="su-password" label={t.password} error={errors.password} required>
        <PasswordInput
          id="su-password"
          value={f.password}
          onChange={set("password")}
          autoComplete="new-password"
          invalid={!!errors.password}
          describedBy={describedBy("su-password", !!errors.password, false)}
          showLabel={t.show}
          hideLabel={t.hide}
        />
      </Field>

      <ul className="-mt-2 flex flex-col gap-2 text-sm" aria-label={t.password}>
        {t.signup.rules.map((r, i) => (
          <li key={r} className={`flex items-center gap-2 ${pwChecks[i] ? "text-navy" : "text-ink-muted"}`}>
            <span className={`flex size-5 items-center justify-center rounded-full ${pwChecks[i] ? "bg-turquoise text-navy" : "border border-line"}`}>
              {pwChecks[i] && <CheckIcon size={12} />}
            </span>
            {r}
          </li>
        ))}
      </ul>

      <Field id="su-confirm" label={t.signup.confirm} error={errors.confirm} required>
        <PasswordInput
          id="su-confirm"
          value={f.confirm}
          onChange={set("confirm")}
          autoComplete="new-password"
          invalid={!!errors.confirm}
          describedBy={describedBy("su-confirm", !!errors.confirm, false)}
          showLabel={t.show}
          hideLabel={t.hide}
        />
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={ageOk}
            onChange={(e) => setAgeOk(e.target.checked)}
            aria-invalid={!!errors.age}
            aria-describedby={errors.age ? "su-age-err" : undefined}
            className="mt-1 size-5 shrink-0 accent-navy"
          />
          <span className="leading-relaxed">{t.signup.ageConfirm}</span>
        </label>
        {errors.age && (
          <p id="su-age-err" role="alert" className="mt-2 text-sm text-error">
            {errors.age}
          </p>
        )}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "su-consent-err" : undefined}
            className="mt-1 size-5 shrink-0 accent-navy"
          />
          <span className="leading-relaxed">{consentParts}</span>
        </label>
        {errors.consent && (
          <p id="su-consent-err" role="alert" className="mt-2 text-sm text-error">
            {errors.consent}
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-btn border border-error/40 px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={buttonClass("primary", "w-full")}>
        {busy ? "…" : t.signup.submit}
      </button>

      <p className="text-center text-sm text-ink-muted">
        {t.signup.haveAccount}{" "}
        <Link
          href={`/${locale}/signin${nextQuery}`}
          className="font-medium text-navy underline decoration-turquoise decoration-2 underline-offset-4"
        >
          {t.signup.signIn}
        </Link>
      </p>
    </form>
  );
}
