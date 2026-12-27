import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, MailIcon, PhoneIcon, ClipboardListIcon, HeadsetIcon } from "@/components/Icons";
import "./contact.css";
import { SocialLinks } from "@/components/SocialLinks";
import { SUPPORT_EMAIL, SUPPORT_PHONE_MOBILE, SUPPORT_PHONE_MOBILE_2, SUPPORT_PHONE_LANDLINE, WHATSAPP_CONTACTS } from "@/lib/config";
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
            {WHATSAPP_CONTACTS.map(c => (
              <a key={c.digits} href={`https://wa.me/${c.digits}`} target="_blank" rel="noopener noreferrer">
                <span className="contact-whatsapp"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden fill="currentColor" className="shrink-0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></span>
                <div>{t.phoneLabel} · <bdi>{c.name}</bdi><bdi dir="ltr">{displayMobile(c.digits)}</bdi></div>
                <ArrowIcon size={18} />
              </a>
            ))}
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
