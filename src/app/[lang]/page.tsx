import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { Faq } from "@/components/Faq";
import {
  ArrowIcon,
  CheckIcon,
  GlobeIcon,
} from "@/components/Icons";
import { HeroWords, ScrollWords } from "@/components/Motion";
import { Rings } from "@/components/Rings";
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

  const statusColors: Record<string, string> = {
    under_review: "bg-amber-50 text-amber-700 border-amber-200",
    received: "bg-turquoise/10 text-turquoise border-turquoise/25",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <>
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

          {/* Phone placeholder cluster */}
          <div className="relative -mx-5 flex h-[25rem] items-end justify-center overflow-hidden pb-6 sm:mx-0 sm:h-[36rem] sm:overflow-visible sm:pb-10 lg:h-auto lg:items-center lg:pb-0">
            <div className="flex items-end justify-center gap-3 sm:gap-5">
              <div className="w-[8.5rem] -rotate-[7deg] origin-bottom opacity-60 sm:w-[11.5rem] lg:w-[10rem] xl:w-[13rem]">
                <div className="aspect-[9/19.5] rounded-[2rem] border-2 border-white/25 bg-white/5 sm:rounded-[2.5rem]" />
              </div>
              <div className="z-10 w-[12.5rem] -translate-y-8 sm:w-[16.5rem] lg:w-[15rem] xl:w-[18.5rem]">
                <div className="aspect-[9/19.5] rounded-[2.5rem] border-2 border-white/35 bg-white/8 shadow-[0_2.5rem_3rem_rgba(0,0,0,0.45)] sm:rounded-[3rem]" />
              </div>
              <div className="w-[8.5rem] rotate-[7deg] origin-bottom opacity-60 sm:w-[11.5rem] lg:w-[10rem] xl:w-[13rem]">
                <div className="aspect-[9/19.5] rounded-[2rem] border-2 border-white/25 bg-white/5 sm:rounded-[2.5rem]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Service Grid ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="reveal text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-[-0.02em] rtl:leading-[1.3]">
              {h.serviceGrid.title}
            </h2>
            <Link
              href={`/${lang}/services`}
              className="group/btn inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-turquoise underline-offset-4 hover:underline"
            >
              <ArrowIcon size={16} className="rtl:-scale-x-100" />
              {h.serviceGrid.allServices}
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {h.serviceGrid.cards.map((card) => {
              const href =
                card.type === "limousine"
                  ? `/${lang}/limousine`
                  : `/${lang}/services/${card.type}`;
              return (
                <div
                  key={card.type}
                  className="reveal flex flex-col rounded-2xl border border-navy/10 bg-bg-light p-5 transition-shadow hover:shadow-md"
                >
                  <h3 className="text-base font-semibold text-navy">{card.name}</h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-muted">{card.desc}</p>
                  <Link
                    href={href}
                    className="group/btn mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-turquoise"
                  >
                    <ArrowIcon size={15} />
                    {card.cta}
                  </Link>
                </div>
              );
            })}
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
                    <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-ink-muted">
                      {item.text}
                    </p>
                    {/* CTA text link on the last item */}
                    {i === h.whyUs.items.length - 1 && (
                      <Link
                        href={`/${lang}/services`}
                        className="group/btn mt-6 inline-flex items-center gap-2 font-medium text-turquoise"
                      >
                        <ArrowIcon size={18} />
                        {h.whyUs.cta}
                      </Link>
                    )}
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

          <div className="reveal mt-10 flex justify-end">
            <Link
              href={`/${lang}/request`}
              className="group/btn inline-flex items-center gap-2 font-medium text-turquoise"
            >
              <ArrowIcon size={18} />
              {h.howItWorks.cta}
            </Link>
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
          {/* Logo mark placeholder */}
          <div className="flex items-center justify-center">
            <div className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-6 rounded-full border border-white/10" />
              <div className="absolute inset-12 rounded-full border border-white/10" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.4rem] bg-navy-deep ring-2 ring-white/15">
                <span className="text-2xl font-bold italic tracking-tight text-turquoise">iz</span>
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
              <ArrowIcon size={18} />
              {t.nav.contact}
            </Link>
          </div>
          <Faq items={h.faq.items} />
        </div>
      </section>

      {/* ── Customer Reviews ── */}
      <section className="layer bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="reveal mb-10 text-end">
            <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
              {h.reviews.title}
            </h2>
            <p className="mt-2 text-lg text-ink-muted">{h.reviews.sub}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="reveal flex flex-col rounded-2xl border border-navy/10 bg-white p-6"
              >
                <p className="text-end font-semibold text-navy">{h.reviews.serviceName}</p>
                <p className="mt-1 text-end text-sm font-semibold text-turquoise">
                  {h.reviews.rating}
                </p>
                <p className="mt-3 flex-1 text-end text-sm leading-relaxed text-ink-muted">
                  {h.reviews.comment}
                </p>
                <Link
                  href={`/${lang}/services`}
                  className="group/btn mt-5 inline-flex items-center gap-1.5 self-end text-sm font-medium text-turquoise"
                >
                  <ArrowIcon size={15} />
                  {h.reviews.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Support ── */}
      <section className="layer bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="reveal grid items-center gap-10 lg:grid-cols-[auto_1fr]">
            {/* Avatar placeholder */}
            <div className="flex justify-center lg:justify-start">
              <div className="h-36 w-36 overflow-hidden rounded-full border-2 border-navy/10 bg-bg-light sm:h-44 sm:w-44">
                {/* Avatar image goes here */}
              </div>
            </div>
            {/* Text */}
            <div className="text-center lg:text-end">
              <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
                {h.support.title}
              </h2>
              <p className="mt-4 text-lg text-ink-muted">{h.support.text}</p>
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
    </>
  );
}
