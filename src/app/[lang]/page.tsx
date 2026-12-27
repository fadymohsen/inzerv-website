import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, buttonClass } from "@/components/Button";
import { Faq } from "@/components/Faq";
import "./home.css";
import { EgyptReach } from "@/components/EgyptReach";
import { ServiceArtwork } from "@/components/ServiceArtwork";
import { HomeMotion } from "@/components/HomeMotion";
import { ServiceStory } from "@/components/ServiceStory";
import {
  ArrowIcon,
  CheckIcon,
} from "@/components/Icons";
import { HeroWords, ScrollWords } from "@/components/Motion";
import { Rings } from "@/components/Rings";
import { getDictionary } from "@/lib/dictionaries";
import { StepCards } from "@/components/StepCards";
import { hasLocale } from "@/lib/i18n";

const vars = (o: Record<string, string>) => o as React.CSSProperties;

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const h = t.home;

  const titleWords = h.hero.title.split(" ").length;

  const statusColors: Record<string, string> = {
    under_review: "bg-amber-50 text-amber-700 border-amber-200",
    received: "bg-turquoise/10 text-turquoise border-turquoise/25",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <div className="inzerv-home">
      <HomeMotion />
      {/* ── Hero ── */}
      <section id="hero" className="relative overflow-hidden bg-navy text-white">
        <div className="relative mx-auto grid max-w-7xl items-center gap-2 px-5 pt-8 sm:pt-12 xl:grid-cols-[1.08fr_1fr] xl:gap-x-6 xl:gap-y-0 xl:px-8 xl:pt-6">
          <div className="relative z-10 flex flex-col items-center text-center xl:items-start xl:text-start">
            <h1 className="text-[clamp(2.1rem,10vw,2.6rem)] xl:text-[clamp(2.6rem,5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.04em] rtl:leading-[1.35] rtl:tracking-normal">
              <HeroWords text={h.hero.title} />
              <br />
              <HeroWords text={h.hero.titleAccent} accent startDelay={titleWords * 80} />
            </h1>
            <p
              className="fade-up mt-6 max-w-[46ch] text-base leading-relaxed text-white/80 sm:mt-8 sm:text-xl"
              style={vars({ "--d": "650ms" })}
            >
              {h.hero.sub}
            </p>
          </div>

          <ServiceStory stages={h.hero.stages} pause={h.hero.pause} play={h.hero.play} />
        </div>
      </section>

      {/* ── Service Grid ── */}
      <section className="layer services-panel bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="mb-5 flex items-center justify-between gap-3 md:mb-8">
            <h2 className="reveal text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-[-0.02em] rtl:leading-[1.3]">
              {h.serviceGrid.title}
            </h2>
            <Link
              href={`/${lang}/services`}
              className={buttonClass("outline", "shrink-0 min-h-10 px-4 text-sm")}
            >
              {h.serviceGrid.allServices}
              <ArrowIcon size={15} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:gap-8">
            {h.serviceGrid.cards.map((card) => (
              <Link
                key={card.slug}
                href={`/${lang}/services/${card.slug}`}
                className={`service-choice group reveal ${card.slug}`}
              >
                <div className="choice-body">
                  <div className="choice-visual">
                    <ServiceArtwork airport={card.slug === "airport-limousine"} />
                  </div>
                  <div className="choice-copy">
                    <h3>{card.name}</h3>
                    <p>{card.desc}</p>
                  </div>
                </div>
                <div className="choice-action">
                  {card.cta}
                  <div className="choice-arrow grid size-11 place-items-center rounded-full">
                    <ArrowIcon size={21} className="rtl:-scale-x-100" />
                  </div>
                </div>
              </Link>
            ))}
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
                <article key={item.num} className="reveal grid items-center gap-8 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-10 xl:last:gap-y-6">
                  {/* Text */}
                  <div className={`flex flex-col ${reverse ? "lg:order-2 lg:ps-4" : "lg:pe-4"}`}>
                    <span className="tabular text-sm font-medium text-ink-muted">{item.num}</span>
                    <h3 className="mt-3 text-[clamp(1.6rem,2.8vw,2.25rem)] font-semibold leading-snug tracking-[-0.02em] rtl:leading-[1.3]">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-ink-muted">
                      {item.text}
                    </p>
                  </div>

                  {/* Visual */}
                  <div className={`benefit-art flex items-center justify-center ${reverse ? "lg:order-1" : ""} ${i === 2 ? "xl:col-start-2 xl:row-span-2 xl:row-start-1" : ""}`}>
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
                          <div className="pointer-events-none absolute start-[16.6%] end-[16.6%] top-2 flex -translate-y-px">
                            <div className="h-px flex-1 bg-turquoise/50" />
                            <div className="h-px flex-1 bg-navy/15" />
                          </div>
                        </div>
                      </div>
                    )}
                    {i === 2 && <EgyptReach />}
                  </div>
                  {i === h.whyUs.items.length - 1 && (
                    <ButtonLink
                      href={`/${lang}/services`}
                      variant="navy"
                      className="min-h-14 w-full max-w-sm justify-self-center text-base lg:col-span-2 xl:col-span-1 xl:col-start-1 xl:row-start-2 xl:w-fit xl:justify-self-start"
                    >
                      {h.whyUs.cta}
                      <ArrowIcon size={20} className="rtl:-scale-x-100" />
                    </ButtonLink>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="layer bg-white">
        <StepCards lang={lang} copy={h.howItWorks} steps={h.steps.items} />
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
          {/* Text — left in EN (col 1 LTR), right in AR (col 1 RTL) */}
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
              className="mt-8 min-h-14 px-7 text-base"
            >
              {h.aboutTeaser.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
          {/* Logo — right in EN (col 2 LTR), left in AR (col 2 RTL) */}
          <div className="flex items-center justify-center">
            <div className="brand-orbit relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-6 rounded-full border border-white/10" />
              <div className="absolute inset-12 rounded-full border border-white/10" />
              <div className="relative h-24 w-24 overflow-hidden rounded-[1.6rem] shadow-lg ring-2 ring-white/15 sm:h-28 sm:w-28">
                <Image
                  src="/logo_icon.jpg"
                  alt="Inzerv"
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── My Orders ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-32">
          {/* Mock orders panel — left in EN, right in AR */}
          <div className={`reveal-scale flex justify-center ${lang === "ar" ? "lg:order-2" : ""}`}>
            <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <span className="font-semibold text-navy">
                  {lang === "ar" ? "طلباتي" : "My Requests"}
                </span>
                <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs text-ink-muted">
                  {h.myOrders.mockLabel}
                </span>
              </div>
              {h.myOrders.mockOrders.map((order) => (
                <div
                  key={order.name}
                  className="order-line flex items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-b-0"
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
          {/* Text — right in EN, left in AR */}
          <div className={`reveal-start ${lang === "ar" ? "lg:order-1" : ""}`}>
            <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] rtl:leading-[1.3]">
              {h.myOrders.title}
            </h2>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink-muted">
              {h.myOrders.text}
            </p>
            <ButtonLink
              href={`/${lang}/account`}
              className="mt-8 min-h-14 px-7 text-base"
            >
              {h.myOrders.cta}
              <ArrowIcon size={20} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="layer bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1fr_1.7fr] lg:gap-24 lg:px-8 lg:py-32">
          <div className="reveal-start self-start lg:sticky lg:top-28">
            <h2 className="max-w-[13ch] text-[clamp(2.25rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] rtl:leading-[1.3]">
              {h.faq.title}
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg text-ink-muted">{h.faq.sub}</p>
            <Link
              href={`/${lang}/contact`}
              className="group/btn mt-5 inline-flex items-center gap-2 font-medium text-turquoise"
            >
              <ArrowIcon size={18} className="rtl:-scale-x-100" />
              {t.nav.contact}
            </Link>
          </div>
          <Faq items={h.faq.items} />
        </div>
      </section>

      {/* Customer Reviews — hidden until real reviews are available */}

      {/* ── Trust ── */}
      <section className="layer bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-20">
          <h2 className="reveal mb-10 text-center text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
            {h.trust.title}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.trust.items.map((item) => (
              <li
                key={item}
                className="reveal flex items-center gap-3 rounded-2xl border border-navy/10 bg-bg-light px-5 py-4"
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
      <section className="layer bg-navy">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-20">
          <h2 className="reveal max-w-[28ch] text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-snug tracking-[-0.03em] text-white rtl:leading-[1.3]">
            <ScrollWords text={h.finalCta.title} />
          </h2>
          <ButtonLink
            href={`/${lang}/request`}
            className="reveal shrink-0 min-h-14 px-8 text-base"
          >
            {h.finalCta.cta}
            <ArrowIcon size={20} />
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
    </div>
  );
}
