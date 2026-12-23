import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { Faq } from "@/components/Faq";
import {
  ArrowIcon,
  CarIcon,
  CheckIcon,
  DocumentIcon,
  GlobeIcon,
  HeartIcon,
  HomeIcon,
} from "@/components/Icons";
import { IPhone } from "@/components/IPhone";
import { HeroWords, ScrollWords } from "@/components/Motion";
import { PointerStage } from "@/components/PointerStage";
import { Rings } from "@/components/Rings";
import { StickyCta } from "@/components/StickyCta";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { getDictionary } from "@/lib/dictionaries";
import { pad2 } from "@/lib/format";
import { hasLocale } from "@/lib/i18n";

const vars = (o: Record<string, string>) => o as React.CSSProperties;

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const h = t.home;

  const titleWords = h.hero.title.split(" ").length;
  const waDigits = WHATSAPP_CONTACTS[0].digits;
  const phoneDigits = WHATSAPP_CONTACTS[1].digits;

  const statusColors: Record<string, string> = {
    under_review: "bg-amber-50 text-amber-700 border-amber-200",
    received: "bg-turquoise/10 text-turquoise border-turquoise/25",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <>
      <StickyCta href={`/${lang}/request`} label={h.stickyCta} heroSelector="#hero" />

      {/* ── Hero ── */}
      <section id="hero" className="relative overflow-hidden bg-navy text-white">
        <div className="hero-rings pointer-events-none absolute -end-[16rem] top-[48%] w-[62rem] -translate-y-1/2 sm:-end-[10rem] lg:end-[-4rem] lg:w-[68rem]">
          <Rings className="w-full" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-6 px-5 pt-14 lg:min-h-[47rem] lg:grid-cols-[1.08fr_1fr] lg:px-8 lg:pt-24">
          <div className="flex flex-col pb-10 lg:justify-center lg:pb-16">
            <h1 className="text-[clamp(2.6rem,5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.04em] rtl:leading-[1.2]">
              <HeroWords text={h.hero.title} />{" "}
              <HeroWords text={h.hero.titleAccent} accent startDelay={titleWords * 80} />
            </h1>
            <p
              className="fade-up mt-6 max-w-[46ch] text-base leading-relaxed text-white/80 sm:mt-8 sm:text-xl"
              style={vars({ "--d": "650ms" })}
            >
              {h.hero.sub}
            </p>
            <div className="fade-up mt-10 flex flex-wrap gap-3" style={vars({ "--d": "800ms" })}>
              <ButtonLink
                href={`/${lang}/services`}
                className="min-h-14 flex-1 px-6 text-base sm:flex-none sm:px-8 sm:text-lg"
              >
                {h.hero.primary}
                <ArrowIcon size={22} />
              </ButtonLink>
            </div>
          </div>

          {/* iPhone cluster */}
          <PointerStage className="relative -mx-5 h-[25rem] overflow-hidden sm:mx-0 sm:h-[36rem] sm:overflow-visible lg:h-auto">
            <div
              className="rise absolute left-1/2 top-0 z-20 w-[13.25rem] -translate-x-1/2 sm:w-[17.5rem] lg:w-[15.5rem] xl:w-[19rem]"
              style={vars({ "--rise-from": "90px", "--rise-delay": "250ms" })}
            >
              <div className="hero-par" style={vars({ "--par": "5rem" })}>
                <div className="tilt">
                  <IPhone
                    shot="track"
                    locale={lang}
                    t={t.app}
                    priority
                    sizes="(min-width: 1280px) 19rem, 17.5rem"
                    className="drop-shadow-[0_2.5rem_3rem_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            </div>
            <div
              className="rise absolute start-[-1.75rem] top-[5.5rem] z-10 w-[8.75rem] sm:start-[-1rem] sm:top-[8rem] sm:w-[12.5rem] lg:start-[0.5rem] lg:top-[9rem] lg:w-[10.5rem] xl:start-[-2.5rem] xl:w-[14rem]"
              style={vars({ "--rise-from": "70px", "--rise-delay": "450ms" })}
            >
              <div className="hero-par" style={vars({ "--par": "9rem" })}>
                <div className="depth-a">
                  <div className="-rotate-[7deg] origin-bottom">
                    <IPhone
                      shot="home"
                      locale={lang}
                      t={t.app}
                      sizes="14rem"
                      className="drop-shadow-[0_2rem_2.5rem_rgba(0,0,0,0.4)]"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div
              className="rise absolute end-[-1.75rem] top-[7.5rem] z-10 w-[8.75rem] sm:end-[-1rem] sm:top-[11rem] sm:w-[12.5rem] lg:end-[-0.5rem] lg:top-[12rem] lg:w-[10.5rem] xl:end-[-2.5rem] xl:w-[14rem]"
              style={vars({ "--rise-from": "70px", "--rise-delay": "550ms" })}
            >
              <div className="hero-par" style={vars({ "--par": "7rem" })}>
                <div className="depth-b">
                  <div className="rotate-[7deg] origin-bottom">
                    <IPhone
                      shot="catalog"
                      locale={lang}
                      t={t.app}
                      sizes="14rem"
                      className="drop-shadow-[0_2rem_2.5rem_rgba(0,0,0,0.4)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </PointerStage>
        </div>
      </section>

      {/* ── Service Cards ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <h2 className="reveal text-center text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
            {h.serviceCards.title}
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {/* Government Documents */}
            <div className="reveal flex flex-col rounded-2xl border border-navy/10 bg-bg-light p-7 transition-shadow hover:shadow-md">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-turquoise/15 text-turquoise">
                <DocumentIcon size={22} />
              </div>
              <h3 className="text-xl font-semibold">{h.serviceCards.docs.name}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-ink-muted">{h.serviceCards.docs.desc}</p>
              <ButtonLink href={`/${lang}/services`} variant="outline" className="mt-6 self-start">
                {h.serviceCards.docs.cta}
                <ArrowIcon size={18} />
              </ButtonLink>
            </div>
            {/* Limousine */}
            <div className="reveal flex flex-col rounded-2xl border border-navy/10 bg-bg-light p-7 transition-shadow hover:shadow-md">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-turquoise/15 text-turquoise">
                <CarIcon size={22} />
              </div>
              <h3 className="text-xl font-semibold">{h.serviceCards.limo.name}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-ink-muted">{h.serviceCards.limo.desc}</p>
              <ButtonLink href={`/${lang}/limousine`} variant="outline" className="mt-6 self-start">
                {h.serviceCards.limo.cta}
                <ArrowIcon size={18} />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Inzerv ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-32">
          <h2 className="reveal text-center text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
            {h.whyUs.title}
          </h2>

          <div className="mt-14 flex flex-col gap-10 lg:gap-16">
            {h.whyUs.items.map((item, i) => {
              const reverse = i % 2 === 1;
              return (
                <article key={item.num} className="reveal grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                  {/* Text */}
                  <div className={`flex flex-col ${reverse ? "lg:order-2 lg:ps-4" : "lg:pe-4"}`}>
                    <span className="tabular text-sm font-medium text-ink-muted">{item.num}</span>
                    <h3 className="mt-3 text-[clamp(1.6rem,2.8vw,2.25rem)] font-semibold leading-snug tracking-[-0.02em] rtl:leading-[1.3]">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-ink-muted">{item.text}</p>
                  </div>

                  {/* Visual */}
                  <div className={`flex items-center justify-center ${reverse ? "lg:order-1" : ""}`}>
                    {i === 0 && (
                      <div className="w-full max-w-sm rounded-2xl border border-navy/10 bg-white p-7 shadow-sm">
                        <div className="flex flex-col gap-5">
                          {h.whyUs.costItems.map((label) => (
                            <div
                              key={label}
                              className="flex items-center justify-between gap-4 font-medium text-navy"
                            >
                              <span>{label}</span>
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-turquoise/20 text-turquoise">
                                <CheckIcon size={11} />
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {i === 1 && (
                      <div className="w-full max-w-sm rounded-2xl border border-navy/10 bg-white p-7 shadow-sm">
                        <p className="mb-5 text-center text-sm font-semibold text-navy">
                          {h.whyUs.trackLabel}
                        </p>
                        <div className="relative flex items-start justify-between">
                          {h.whyUs.trackStates.map((state, si) => (
                            <div key={state} className="flex flex-1 flex-col items-center gap-2">
                              <div
                                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                                  si === 1
                                    ? "bg-turquoise"
                                    : si === 0
                                      ? "bg-turquoise/40"
                                      : "bg-navy/15"
                                }`}
                              >
                                {si === 1 && <div className="h-2 w-2 rounded-full bg-white" />}
                              </div>
                              <span
                                className={`text-center text-xs leading-tight ${
                                  si === 1 ? "font-semibold text-turquoise" : "text-ink-muted"
                                }`}
                              >
                                {state}
                              </span>
                            </div>
                          ))}
                          {/* Connecting lines */}
                          <div className="pointer-events-none absolute start-[16.6%] end-[16.6%] top-2 flex -translate-y-px">
                            <div className="h-px flex-1 bg-turquoise/50" />
                            <div className="h-px flex-1 bg-navy/15" />
                          </div>
                        </div>
                      </div>
                    )}
                    {i === 2 && (
                      <div className="flex h-56 w-full max-w-sm items-center justify-center rounded-2xl border border-navy/10 bg-white">
                        <GlobeIcon size={88} className="text-turquoise opacity-70" />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="reveal mt-14 flex justify-center">
            <ButtonLink href={`/${lang}/request`} className="min-h-14 px-8 text-base sm:text-lg">
              {h.whyUs.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="layer bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-32">
          <div className="reveal text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-turquoise">
              {h.howItWorks.title}
            </p>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] rtl:leading-[1.3]">
              {h.howItWorks.tagline}
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Connecting line behind steps */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-5 hidden h-px w-full bg-navy/10 md:block"
            />
            <div
              aria-hidden
              className="grow-x pointer-events-none absolute top-5 hidden h-[2px] w-full bg-turquoise md:block"
              style={vars({ "--grow-delay": "300ms" })}
            />
            <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
              {h.steps.items.map((step, i) => (
                <li
                  key={step.title}
                  className="reveal flex flex-col items-center text-center md:items-start md:text-start"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-turquoise bg-white text-sm font-bold text-turquoise">
                    {pad2(i + 1, lang)}
                  </div>
                  <h3 className="mt-4 text-base font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="reveal mt-14 flex justify-center">
            <ButtonLink href={`/${lang}/request`} className="min-h-14 px-8 text-base sm:text-lg">
              {h.howItWorks.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── About Teaser ── */}
      <section className="layer relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -start-[12rem] top-1/2 w-[46rem] -translate-y-1/2 opacity-30"
        >
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-32">
          {/* Decorative logo mark */}
          <div className="flex items-center justify-center">
            <div className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-6 rounded-full border border-white/10" />
              <div className="absolute inset-12 rounded-full border border-white/10" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-turquoise/20 ring-1 ring-turquoise/40">
                <Image
                  src="/logo_mark.jpg"
                  alt="Inzerv"
                  width={52}
                  height={52}
                  className="rounded-full"
                />
              </div>
            </div>
          </div>
          {/* Text */}
          <div className="reveal-start">
            <span className="text-sm font-semibold uppercase tracking-widest text-turquoise">
              {h.aboutTeaser.tag}
            </span>
            <h2 className="mt-3 max-w-[14ch] text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] rtl:leading-[1.3]">
              {h.aboutTeaser.title}
            </h2>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-white/75">
              {h.aboutTeaser.text}
            </p>
            <ButtonLink
              href={`/${lang}/about`}
              variant="outline-light"
              className="mt-8 min-h-14 px-7 text-base"
            >
              {h.aboutTeaser.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── My Orders ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-32">
          {/* Mock orders panel */}
          <div className="reveal-scale flex justify-center">
            <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
              {/* Panel header */}
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <span className="font-semibold text-navy">
                  {lang === "ar" ? "طلباتي" : "My Requests"}
                </span>
                <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs text-ink-muted">
                  {h.myOrders.mockLabel}
                </span>
              </div>
              {/* Order rows */}
              {h.myOrders.mockOrders.map((order) => (
                <div
                  key={order.name}
                  className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-b-0"
                >
                  <span className="text-sm font-medium text-navy">{order.name}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColors[order.status] ?? ""}`}
                    >
                      {h.myOrders.mockStatuses[order.status]}
                    </span>
                    <span className="text-xs text-turquoise underline underline-offset-2">
                      {h.myOrders.mockViewDetails} ←
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Text */}
          <div className="reveal-start">
            <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] rtl:leading-[1.3]">
              {h.myOrders.title}
            </h2>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink-muted">
              {h.myOrders.text}
            </p>
            <ButtonLink
              href={`/${lang}/account`}
              variant="outline"
              className="mt-8 min-h-14 px-7 text-base"
            >
              {h.myOrders.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── Coming Soon ── */}
      <section className="layer bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="reveal text-center">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
              {h.comingSoon.title}
            </h2>
            <p className="mt-3 text-lg text-ink-muted">{h.comingSoon.sub}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {/* Real Estate */}
            <div className="reveal flex flex-col rounded-2xl border border-dashed border-navy/20 bg-navy/[0.02] p-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy/[0.06] text-navy/35">
                  <HomeIcon size={22} />
                </div>
                <span className="rounded-full border border-navy/20 bg-white px-3 py-1 text-xs font-medium text-ink-muted">
                  {t.common.comingSoon}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-navy/60">{h.comingSoon.items[0].name}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted/70">{h.comingSoon.items[0].text}</p>
            </div>
            {/* Healthcare */}
            <div className="reveal flex flex-col rounded-2xl border border-dashed border-navy/20 bg-navy/[0.02] p-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy/[0.06] text-navy/35">
                  <HeartIcon size={22} />
                </div>
                <span className="rounded-full border border-navy/20 bg-white px-3 py-1 text-xs font-medium text-ink-muted">
                  {t.common.comingSoon}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-navy/60">{h.comingSoon.items[1].name}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted/70">{h.comingSoon.items[1].text}</p>
            </div>
          </div>
          <div className="reveal mt-10 flex justify-center">
            <ButtonLink href={`/${lang}/contact`} variant="outline" className="min-h-14 px-8 text-base">
              {h.comingSoon.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1fr_1.7fr] lg:gap-24 lg:px-8 lg:py-32">
          <div className="reveal-start self-start lg:sticky lg:top-28">
            <h2 className="max-w-[13ch] text-[clamp(2.25rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] rtl:leading-[1.3]">
              {h.faq.title}
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg text-ink-muted">{h.faq.sub}</p>
            <ButtonLink href={`/${lang}/contact`} variant="outline" className="mt-6 min-h-12 px-6">
              {t.nav.contact}
              <ArrowIcon size={18} />
            </ButtonLink>
          </div>
          <Faq items={h.faq.items} />
        </div>
      </section>

      {/* ── Support ── */}
      <section className="layer bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="reveal mx-auto max-w-2xl text-center">
            <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
              {h.support.title}
            </h2>
            <p className="mt-4 text-lg text-ink-muted">{h.support.text}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href={`tel:+${phoneDigits}`}
                className="group/btn inline-flex min-h-14 items-center gap-2 rounded-btn border border-navy/30 px-7 text-base font-medium text-navy transition-colors hover:border-navy hover:bg-navy/5"
              >
                {h.support.ctaCall}
                <ArrowIcon size={18} />
              </a>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex min-h-14 items-center gap-2 rounded-btn bg-turquoise px-7 text-base font-medium text-navy transition-colors hover:bg-[#0FA3A9]"
              >
                {h.support.ctaWhatsapp}
                <ArrowIcon size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-20">
          <h2 className="reveal mb-10 text-center text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
            {h.trust.title}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.trust.items.map((item) => (
              <li
                key={item}
                className="reveal flex items-center gap-3 rounded-2xl border border-navy/10 bg-white px-5 py-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-turquoise/15 text-turquoise">
                  <CheckIcon size={14} />
                </span>
                <span className="text-sm font-medium leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="layer relative overflow-hidden bg-turquoise">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-5 py-16 text-center lg:min-h-[28rem] lg:justify-center lg:px-8 lg:py-28">
          <h2 className="max-w-[22ch] text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.0] tracking-[-0.04em] text-navy rtl:leading-[1.2]">
            <ScrollWords text={h.finalCta.title} />
          </h2>
          <ButtonLink
            href={`/${lang}/request`}
            variant="navy"
            className="reveal min-h-14 px-10 text-lg"
          >
            {h.finalCta.cta}
            <ArrowIcon size={22} />
          </ButtonLink>
        </div>
      </section>

      {/* FAQPage structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: h.faq.items.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          }),
        }}
      />
    </>
  );
}
