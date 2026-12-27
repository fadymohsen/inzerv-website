import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import Link from "next/link";
import { HeroWords } from "@/components/Motion";
import { AboutScene } from "./AboutScene";
import "./about.css";
import { ArrowIcon, CarIcon, DocumentIcon, GlobeIcon, HeartIcon, HomeIcon, TagIcon, ClipboardListIcon } from "@/components/Icons";

import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.about.title,
    description: t.meta.pages.about,
    alternates: {
      canonical: `https://inzerv.com/${lang}/about`,
      languages: {
        en: "https://inzerv.com/en/about",
        ar: "https://inzerv.com/ar/about",
        "ar-EG": "https://inzerv.com/ar/about",
        "ar-SA": "https://inzerv.com/ar/about",
        "ar-AE": "https://inzerv.com/ar/about",
        "ar-KW": "https://inzerv.com/ar/about",
        "x-default": "https://inzerv.com/en/about",
      },
    },
    openGraph: {
      title: t.about.title,
      description: t.meta.pages.about,
      url: `https://inzerv.com/${lang}/about`,
    },
  };
}

const valueIcons = [TagIcon, ClipboardListIcon, GlobeIcon];
const services = [
  { Icon: DocumentIcon, path: "services/government-documents" },
  { Icon: CarIcon, path: "limousine" },
];
const plannedIcons = [HomeIcon, HeartIcon];

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.about;
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-wrap">
          <div>
            <p className="about-label">{t.title}</p>
            <h1><HeroWords text={t.headline} /><br />
              <span><HeroWords text={t.accent} startDelay={180} /></span>
            </h1>
            <p className="about-lead">{t.lead}</p>
            <div className="about-actions">
              <ButtonLink href="#about-services">{dict.nav.services}<ArrowIcon size={18} /></ButtonLink>
            </div>
          </div>
          <AboutScene />
        </div>
      </section>

      <section id="our-story" className="about-wrap">
        <div className="about-story">
          <h2>{t.missionTitle}</h2>
          <div>{t.mission.map(text => <p key={text}>{text}</p>)}</div>
        </div>
        <h2 className="about-values-title">{t.valuesTitle}</h2>
        <div className="about-values">
          {t.values.map((value, i) => {
            const Icon = valueIcons[i];
            return (
              <article key={value.title}>
                <Icon size={32} />
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-services" id="about-services">
        <div className="about-wrap">
          <h2>{t.roadmapTitle}</h2>
          <p>{t.roadmapSub}</p>
          <div className="about-live">
            {t.roadmap.map((service, i) => {
              const { Icon, path } = services[i];
              return (
                <Link key={path} className="group/btn" href={`/${lang}/${path}`}>
                  <div><Icon size={30} /><span>{t.statusLive}</span></div>
                  <h3>{service.name}</h3>
                  <p>{service.text}</p>
                  <strong>{service.link}<ArrowIcon size={19} /></strong>
                </Link>
              );
            })}
          </div>
          <h3 className="about-planned-title">{t.statusPlanned}</h3>
          <div className="about-planned">
            {t.planned.map((item, i) => {
              const Icon = plannedIcons[i];
              return (
                <div key={item.name}>
                  <Icon size={25} />
                  <div><h4>{item.name}</h4><p>{item.text}</p></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="about-contact">
        <div className="about-wrap">
          <h2>{t.ctaTitle}</h2>
          <ButtonLink href={`/${lang}/contact`} variant="navy">{t.ctaButton}<ArrowIcon size={18} /></ButtonLink>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: `https://inzerv.com/${lang}` },
              { "@type": "ListItem", position: 2, name: t.title, item: `https://inzerv.com/${lang}/about` },
            ],
          }),
        }}
      />
    </div>
  );
}
