import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, buttonClass } from "@/components/Button";
import { RequestPreview, QuestionFinder, TrustPanel } from "@/components/HomePanels";
import "./panels.css";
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

import { getDictionary } from "@/lib/dictionaries";
import { StepCards } from "@/components/StepCards";
import { pageMetadata } from "@/lib/page-metadata";
import { hasLocale } from "@/lib/i18n";

const vars = (o: Record<string, string>) => o as React.CSSProperties;

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "home") : {};
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const h = t.home;

  const titleWords = h.hero.title.split(" ").length;

  return (
    <div className="inzerv-home">
      <HomeMotion />
      {/* ── Hero ── */}
      <section id="hero" className="relative overflow-hidden bg-navy text-white">
        <div className="relative mx-auto grid max-w-7xl items-center gap-2 px-5 xl:px-8">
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
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
            {h.serviceGrid.cards.map((card) => (
              <Link
                key={card.slug}
                href={`/${lang}/${card.slug === "government-documents" ? "services/" + card.slug : card.slug}`}
                className={`service-choice group reveal ${card.slug}`}
              >
                <div className="choice-body">
                  <div className="choice-visual">
                    <ServiceArtwork airport={card.slug === "airport"} ride={card.slug === "limousine"} />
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

      <section className="layer story-panel text-white">
        <div className="panel-wrap">
          <div>
            <p className="panel-label">{h.aboutTeaser.tag}</p>
            <h2>{h.aboutTeaser.title}</h2>
            <ButtonLink href={`/${lang}/about`} className="mt-6">
              {h.aboutTeaser.cta}<ArrowIcon size={18} />
            </ButtonLink>
          </div>
          <div className="story-dialogue">
            <p>{h.aboutTeaser.question}</p>
            <div>
              <Image src="/logo_icon.jpg" width={44} height={44} alt="Inzerv" />
              <p>{h.aboutTeaser.answer}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="layer bg-bg-light">
        <div className="panel-wrap">
          <div>
            <h2>{h.myOrders.title}</h2>
            <p className="panel-body">{h.myOrders.text}</p>
            <ButtonLink href={`/${lang}/account`} variant="navy" className="mt-6">
              {h.myOrders.cta}<ArrowIcon size={18} />
            </ButtonLink>
          </div>
          <RequestPreview copy={h.myOrders} />
        </div>
      </section>

      <section className="layer bg-white">
        <div className="panel-wrap question-panel">
          <div>
            <h2>{h.faq.title}</h2>
            <p className="panel-body">{h.faq.sub}</p>
            <ButtonLink href={`/${lang}/contact`} variant="outline" className="mt-5">
              {t.nav.contact}<ArrowIcon size={18} />
            </ButtonLink>
          </div>
          <QuestionFinder copy={h.faq} />
        </div>
      </section>

      <section className="layer trust-panel">
        <div className="panel-wrap">
          <div className="trust-intro">
            <svg viewBox="0 0 152 164" fill="none" aria-hidden>
              <path d="M76 7Q50 26 12 29v40q0 60 64 88 64-28 64-88V29Q102 26 76 7Z" fill="#062544"/>
              <path d="M76 22Q50 38 25 40v29q0 47 51 73 51-26 51-73V40Q102 38 76 22Z" stroke="#51dcd3" strokeWidth="2"/>
              <path className="trust-check" pathLength="1" d="m49 79 19 19 37-43" stroke="#73f4de" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h2>{h.trust.title}</h2>
          </div>
          <TrustPanel copy={h.trust} lang={lang} />
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="layer bg-navy">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-20">
          <h2 className="reveal max-w-[28ch] text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-snug tracking-[-0.03em] text-white rtl:leading-[1.3]">
            <ScrollWords text={h.finalCta.title} />
          </h2>
          <ButtonLink
            href={`/${lang}/services`}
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
