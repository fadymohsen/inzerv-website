import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, MailIcon, PhoneIcon, ClipboardListIcon, HeadsetIcon } from "@/components/Icons";
import "./contact.css";
import { SocialLinks } from "@/components/SocialLinks";
import { SUPPORT_EMAIL, SUPPORT_PHONE_MOBILE, SUPPORT_PHONE_MOBILE_2, SUPPORT_PHONE_LANDLINE } from "@/lib/config";
import { getDictionary } from "@/lib/dictionaries";
import { hasLocale } from "@/lib/i18n";
import { ContactForm } from "./ContactForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.contact.title,
    description: t.meta.pages.contact,
    alternates: {
      canonical: `https://inzerv.com/${lang}/contact`,
      languages: {
        en: "https://inzerv.com/en/contact",
        ar: "https://inzerv.com/ar/contact",
        "ar-EG": "https://inzerv.com/ar/contact",
        "ar-SA": "https://inzerv.com/ar/contact",
        "ar-AE": "https://inzerv.com/ar/contact",
        "ar-KW": "https://inzerv.com/ar/contact",
        "x-default": "https://inzerv.com/en/contact",
      },
    },
    openGraph: {
      title: t.contact.title,
      description: t.meta.pages.contact,
      url: `https://inzerv.com/${lang}/contact`,
    },
  };
}

function displayMobile(digits: string) {
  return "+" + digits.replace(/^(20)(\d{2})(\d{4})(\d{4})$/, "$1 $2 $3 $4");
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).contact;

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: `https://inzerv.com/${lang}` },
              { "@type": "ListItem", position: 2, name: t.title, item: `https://inzerv.com/${lang}/contact` },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: t.title,
            url: `https://inzerv.com/${lang}/contact`,
            mainEntity: {
              "@type": "Organization",
              name: "Inzerv",
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  telephone: `+2${SUPPORT_PHONE_MOBILE}`,
                  email: SUPPORT_EMAIL,
                  hoursAvailable: "Mo-Su 09:00-21:00",
                  availableLanguage: ["English", "Arabic"],
                },
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  telephone: `+2${SUPPORT_PHONE_MOBILE_2}`,
                  contactOption: "TollFree",
                  availableLanguage: ["Arabic"],
                },
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  telephone: `+2${SUPPORT_PHONE_LANDLINE}`,
                  availableLanguage: ["Arabic"],
                },
              ],
            },
          },
        ]),
      }}
    />
    <div className="contact-page">
      <section className="contact-intro">
        <div className="contact-width">
          <div>
            <h1>{t.title}</h1>
            <p>{t.sub}</p>
            <div className="support-hours"><HeadsetIcon size={21} />{t.hours}</div>
          </div>
          <svg className="contact-art" viewBox="0 0 320 180" fill="none" aria-hidden strokeLinecap="round" strokeLinejoin="round">
            <circle cx="160" cy="90" r="87" stroke="#318497" opacity=".5" />
            <circle cx="160" cy="90" r="70" fill="#0c435e" />
            <g className="contact-message">
              <path d="M55 47h111a19 19 0 0 1 19 19v47a19 19 0 0 1-19 19H91l-30 21v-21h-6a19 19 0 0 1-19-19V66a19 19 0 0 1 19-19Z" fill="#65e4d7"/>
              <path d="M64 78h86m-86 22h58" stroke="#062544" strokeWidth="9"/>
            </g>
            <g className="contact-reply">
              <path d="M165 24h88a17 17 0 0 1 17 17v38a17 17 0 0 1-17 17h-4v19l-26-19h-58a17 17 0 0 1-17-17V41a17 17 0 0 1 17-17Z" fill="white"/>
              {[181,209,237].map(x => <circle key={x} cx={x} cy="60" r="7" fill="#08767e"/>)}
            </g>
          </svg>
        </div>
      </section>

      <div className="contact-width contact-grid">
        <section className="contact-channels">
          <h2>{t.channels}</h2>
          <a href="#contact-form" className="contact-jump">{t.formTitle}<span aria-hidden>↓</span></a>
          <div className="contact-list">
            <a href={`mailto:${SUPPORT_EMAIL}`}>
              <span><MailIcon size={23} /></span>
              <div>{t.emailLabel}<bdi dir="ltr">{SUPPORT_EMAIL}</bdi></div>
              <ArrowIcon size={18} />
            </a>
            <a href={`tel:+2${SUPPORT_PHONE_MOBILE}`}>
              <span><PhoneIcon size={23} /></span>
              <div>{t.call}<bdi dir="ltr">{displayMobile("2" + SUPPORT_PHONE_MOBILE)}</bdi></div>
              <ArrowIcon size={18} />
            </a>
          </div>
          <Link href={`/${lang}/account/requests`} className="contact-track">
            <ClipboardListIcon size={26} />
            <div><strong>{t.inAppTitle}</strong><span>{t.trackLink}<ArrowIcon size={18} /></span></div>
          </Link>
          <div className="contact-social"><strong>{t.socialLabel}</strong><SocialLinks variant="light" /></div>
        </section>
        <section id="contact-form" className="contact-box">
          <h2>{t.formTitle}</h2>
          <ContactForm t={t} locale={lang} />
        </section>
      </div>
    </div>
    </>
  );
}
