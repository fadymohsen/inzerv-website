import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnonStrip } from "@/components/auth/AnonStrip";
import { ArrowIcon } from "@/components/Icons";
import { getCatalog } from "@/lib/catalog";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary, money } from "@/lib/dictionaries";
import { firstSentence, pad2, processingTime, serviceDescription, serviceName } from "@/lib/format";
import { hasLocale } from "@/lib/i18n";
import { serviceNotices } from "@/lib/service-rules";

export async function generateMetadata({ params }: PageProps<"/[lang]/request">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).request.title, robots: { index: false } };
}

export default async function RequestPage({ params }: PageProps<"/[lang]/request">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { services } = await getCatalog();

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-24">
        <ol className="mb-12 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-ink-muted sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-2" aria-label={t.request.title}>
          {t.request.steps.map((s, i) => (
            <li key={s} className={`flex items-center gap-2 ${i === 0 ? "font-semibold text-navy" : ""}`}>
              <span className="tabular flex size-6 items-center justify-center rounded-full border border-line text-xs">
                {pad2(i + 1, lang).slice(1)}
              </span>
              {s}
            </li>
          ))}
        </ol>

        <h1 className="max-w-[16ch] text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] rtl:leading-[1.3]">
          {t.request.title}
        </h1>
        <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-muted">{t.request.sub}</p>
        <AnonStrip lang={lang} text={t.request.anonText} signIn={t.nav.signIn} create={t.nav.createAccount} />

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {services.map((s, i) => {
            const notices = serviceNotices(s, lang, t.checkout.rules);
            const blocked = !!s.isBlocked;
            const displayName = serviceName(s, lang);
            const waText = lang === "ar"
              ? `أرغب في التسجيل في الخدمة (${s.nameAr || displayName})`
              : `I would like to register for the service (${displayName})`;
            const whatsappContacts = WHATSAPP_CONTACTS.map(({ digits, name }) => ({
              href: `https://wa.me/${digits}?text=${encodeURIComponent(waText)}`,
              label: lang === "ar" ? `واتساب · ${name}` : `WhatsApp · ${name}`,
            }));
            const cardClass =
              "flex w-full flex-col rounded-card border border-line bg-white p-6 lg:p-7";
            return (
              <li key={s.type} className="flex">
                <div className={`${cardClass}${blocked ? " opacity-80" : ""}`}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="tabular flex size-10 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                      {pad2(i + 1, lang)}
                    </span>
                    {blocked && (
                      <span className="rounded-full bg-error/10 px-3 py-1 text-xs font-semibold text-error">
                        {t.checkout.rules.blocked}
                      </span>
                    )}
                  </span>
                  <span className="mt-6 block text-2xl font-semibold leading-tight tracking-[-0.02em] rtl:leading-snug">
                    {displayName}
                  </span>
                  <span className="mt-3 line-clamp-3 block leading-relaxed text-ink-muted">
                    {firstSentence(serviceDescription(s, lang))}
                  </span>

                  <span className="mt-auto block pt-7">
                    <span className="flex items-end justify-between gap-4 border-t border-line pt-5">
                      <span className="block text-sm text-ink-muted">
                        {t.request.time}
                        <span className="mt-0.5 block text-base font-medium text-navy">{processingTime(s, lang)}</span>
                      </span>
                      <span className="tabular block text-end text-3xl font-semibold leading-none tracking-tight">
                        {money(s.servicePrice, lang)}
                        <span className="mt-1.5 block text-xs font-normal tracking-normal text-ink-muted">
                          {t.common.perCopy}
                        </span>
                      </span>
                    </span>
                    {blocked ? (
                      <span className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-btn border border-line px-6 text-[0.9375rem] font-medium text-ink-muted">
                        {t.checkout.rules.blocked}
                      </span>
                    ) : (
                      <span className="mt-5 flex flex-col gap-3">
                        <Link
                          href={`/${lang}/checkout?service=${s.type}`}
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-btn bg-turquoise px-4 text-[0.9375rem] font-medium text-navy transition-colors duration-150 hover:bg-navy hover:text-white"
                        >
                          {lang === "ar" ? "تسجيل عبر الويبسايت" : "Register via Website"}
                          <ArrowIcon size={18} />
                        </Link>
                        {whatsappContacts.map((c) => (
                          <a
                            key={c.href}
                            href={c.href}
                            target="_blank"
                            rel="noopener"
                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-btn border border-line px-4 text-[0.9375rem] font-medium text-navy transition-colors duration-150 hover:border-[#25D366] hover:bg-[#25D366]/5"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                            {c.label}
                          </a>
                        ))}
                      </span>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
