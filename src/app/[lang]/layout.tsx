import type { Metadata } from "next";
import Script from "next/script";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SessionProvider } from "@/components/SessionProvider";
import { getDictionary } from "@/lib/dictionaries";
import { SUPPORT_EMAIL, SUPPORT_PHONE_MOBILE, SUPPORT_PHONE_LANDLINE } from "@/lib/config";
import { dirOf, hasLocale, locales } from "@/lib/i18n";
import ScrollToTop from "@/components/ScrollToTop";
import { FloatingContacts } from "@/components/FloatingContacts";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL("https://inzerv.com"),
    title: { default: t.meta.title, template: "%s | Inzerv" },
    description: t.meta.description,
    alternates: {
      canonical: `https://inzerv.com/${lang}`,
      languages: {
        en: "https://inzerv.com/en",
        ar: "https://inzerv.com/ar",
        "ar-EG": "https://inzerv.com/ar",
        "ar-SA": "https://inzerv.com/ar",
        "ar-AE": "https://inzerv.com/ar",
        "ar-KW": "https://inzerv.com/ar",
        "x-default": "https://inzerv.com/en",
      },
    },
    openGraph: {
      type: "website",
      siteName: "Inzerv",
      title: t.meta.title,
      description: t.meta.description,
      url: `https://inzerv.com/${lang}`,
      locale: lang === "ar" ? "ar_EG" : "en_US",
      alternateLocale: lang === "ar" ? ["en_US"] : ["ar_EG"],
    },
    twitter: {
      card: "summary_large_image",
      site: "@inzervcom",
      title: t.meta.title,
      description: t.meta.description,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${inter.variable} ${plexArabic.variable}`}
    >
      <head>
        {/* Geographic meta tags */}
        <meta name="geo.region" content="EG-ALX" />
        <meta name="geo.placename" content="Alexandria, Egypt" />
        <meta name="geo.position" content="31.1980;29.9192" />
        <meta name="ICBM" content="31.1980, 29.9192" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "ProfessionalService",
                name: "Inzerv",
                url: "https://inzerv.com",
                logo: "https://inzerv.com/logo_full_color.jpg",
                image: "https://inzerv.com/logo_full_color.jpg",
                description:
                  "Inzerv handles Egyptian government paperwork on your behalf — birth certificates, family records, marriage documents — and delivers them to you in Egypt or abroad.",
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "Tower 8, Green Towers Compound, Smouha",
                  addressLocality: "Alexandria",
                  addressCountry: "EG",
                },
                telephone: `+2${SUPPORT_PHONE_LANDLINE}`,
                email: SUPPORT_EMAIL,
                areaServed: [
                  { "@type": "Country", name: "Egypt" },
                  { "@type": "Country", name: "Saudi Arabia" },
                  { "@type": "Country", name: "United Arab Emirates" },
                  { "@type": "Country", name: "Kuwait" },
                  { "@type": "Country", name: "Qatar" },
                  { "@type": "Country", name: "Bahrain" },
                  { "@type": "Country", name: "Jordan" },
                  { "@type": "Country", name: "Libya" },
                  { "@type": "Country", name: "United States" },
                  { "@type": "Country", name: "Canada" },
                  { "@type": "Country", name: "United Kingdom" },
                  { "@type": "Country", name: "Germany" },
                  { "@type": "Country", name: "France" },
                  { "@type": "Country", name: "Italy" },
                  { "@type": "Country", name: "Spain" },
                  { "@type": "Country", name: "Australia" },
                ],
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  telephone: `+2${SUPPORT_PHONE_MOBILE}`,
                  email: SUPPORT_EMAIL,
                  hoursAvailable: "Mo-Su 09:00-21:00",
                  availableLanguage: ["English", "Arabic"],
                },
                sameAs: [
                  "https://www.facebook.com/inzervcom",
                  "https://www.instagram.com/inzervcom",
                  "https://x.com/inzervcom",
                ],
                priceRange: "$$",
                openingHours: "Mo-Su 09:00-21:00",
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Inzerv",
                url: "https://inzerv.com",
                inLanguage: ["en", "ar"],
                potentialAction: {
                  "@type": "SearchAction",
                  target: {
                    "@type": "EntryPoint",
                    urlTemplate: `https://inzerv.com/${lang}/services`,
                  },
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        />
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-PLLSNHRL');`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="flex min-h-dvh flex-col bg-white pb-20 text-navy">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PLLSNHRL"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <SessionProvider>
          <ScrollToTop />
          <Header locale={lang} t={t.nav} footer={t.footer} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer locale={lang} t={t.footer} nav={t.nav} />
          <FloatingContacts locale={lang} />
        </SessionProvider>
      </body>
    </html>
  );
}
