import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { ArrowIcon, CarIcon, MapPinIcon, CheckIcon } from "@/components/Icons";
import { Rings } from "@/components/Rings";
import { WHATSAPP_CONTACTS } from "@/lib/config";
import { hasLocale } from "@/lib/i18n";
import { LimousineBookingForm } from "./LimousineBookingForm";

const t = {
  en: {
    metaTitle: "Airport Reception & Limousine | Inzerv",
    metaDesc:
      "Book airport reception and limousine services with Inzerv. Economy sedans, business sedans, SUVs and vans. Within-city, intercity, airport pickup and drop-off.",
    heroTitle: "Airport Reception\n& Limousine",
    heroSub:
      "Professional transportation across Egypt — airport pickups, drop-offs, within-city rides and intercity trips. One booking, one trusted partner.",
    ctaWhatsapp: "Book via WhatsApp",
    tripTypesTitle: "Trip types we cover",
    tripTypesSub:
      "All trip types share one booking form. Tell us your route and we match you to the right vehicle.",
    tripTypes: [
      {
        title: "Airport Pickup",
        text: "We meet you at the terminal the moment your flight lands. Hold a sign with your name if you need it.",
      },
      {
        title: "Airport Drop-off",
        text: "We pick you up from your door and get you to departures on time — with luggage handled.",
      },
      {
        title: "Within-City",
        text: "Comfortable point-to-point rides inside the city. Same professional fleet, no surge pricing.",
      },
      {
        title: "Intercity",
        text: "Long-distance trips between cities. Tell us your pickup and drop-off and we do the rest.",
      },
    ],
    galleryTitle: "Vehicle categories",
    gallerySub:
      "Browse the categories available through Inzerv. This gallery is for orientation only — suitable options with real availability are shown after you enter your trip details.",
    galleryNotice:
      "Images and categories are illustrative. An equivalent vehicle with the same specifications and capacity may be supplied.",
    categories: [
      {
        name: "Economy Sedan",
        pax: "Up to 4 passengers",
        bags: "2 large · 2 small bags",
        text: "Comfortable and affordable for everyday airport runs and city trips.",
      },
      {
        name: "Business Sedan",
        pax: "Up to 4 passengers",
        bags: "2 large · 2 small bags",
        text: "Premium sedan with leather interior and a professional driver — ideal for business travel.",
      },
      {
        name: "Standard SUV",
        pax: "Up to 6 passengers",
        bags: "4 large · 4 small bags",
        text: "Spacious and practical for families, groups or trips with extra luggage.",
      },
      {
        name: "Business SUV",
        pax: "Up to 6 passengers",
        bags: "4 large · 4 small bags",
        text: "Luxury SUV for executive travel — extra space without compromising on comfort.",
      },
      {
        name: "Van / Sprinter",
        pax: "Up to 12 passengers",
        bags: "8 large · 8 small bags",
        text: "Best for large groups, corporate transfers and high-baggage airport pickups.",
      },
    ],
    howTitle: "How a booking works",
    howSub:
      "Six clear steps from request to arrival — no guessing, no hidden charges.",
    steps: [
      {
        title: "Enter trip details",
        text: "Date, time, pickup location, drop-off, number of passengers and baggage.",
      },
      {
        title: "Airport fields appear automatically",
        text: "Terminal, meet-and-greet sign and optional flight number — only shown when you pick an airport location.",
      },
      {
        title: "We check capacity and availability",
        text: "Only categories that fit your passenger and baggage count with real vehicle availability for your route and time are shown.",
      },
      {
        title: "You choose a category",
        text: "Pick from the filtered results. Price and breakdown are displayed before you confirm.",
      },
      {
        title: "Confirm and pay",
        text: "Pay through the secure flow. The price you see is the price you pay — no hidden charges.",
      },
      {
        title: "Confirmation and tracking",
        text: "Your booking is confirmed, fulfilment details are shared, and your trip is tracked through to completion.",
      },
    ],
    prepareTitle: "What to have ready",
    prepareSub:
      "Gather these details before you start. The form asks for them in order.",
    fields: [
      { label: "Date", note: "Required" },
      { label: "Pickup time", note: "Or expected arrival time for airport pickups" },
      { label: "Pickup location", note: "Written address + map pin" },
      { label: "Drop-off location", note: "Written address + map pin" },
      { label: "Number of passengers", note: "Used to filter suitable categories" },
      { label: "Large bags", note: "Checked luggage count" },
      { label: "Small bags", note: "Carry-on and cabin bag count" },
      { label: "Special baggage", note: "Yes / No — describe if yes" },
      { label: "Children", note: "Yes / No — count and child-seat quantity if yes" },
      { label: "Notes", note: "Optional — any extra requirements" },
    ],
    airportTitle: "Airport reception details",
    airportSub:
      "These fields appear automatically when your pickup or drop-off location is an airport.",
    airportFeatures: [
      {
        title: "Terminal or building",
        text: "Tell us your arrival or departure terminal so the driver is at exactly the right spot.",
      },
      {
        title: "Meet-and-greet sign",
        text: "Choose whether you want a driver holding a sign with your name. Enter the name to display when you select yes.",
      },
      {
        title: "Flight number",
        text: "Optional — helps us monitor arrival-time changes. Your booking is not blocked if you skip it.",
      },
      {
        title: "Time label adapts",
        text: "For airport pickup the field reads \"Expected Arrival Time\". For all other trips it reads \"Requested Pickup Time\".",
      },
    ],
    ctaTitle: "Ready to book your ride?",
    ctaSub:
      "Contact us on WhatsApp to arrange your trip. We'll confirm your booking and send you all details.",
    ctaBtn: "Book via WhatsApp",
    breadcrumbHome: "Home",
    breadcrumbLabel: "Airport Reception & Limousine",
  },
  ar: {
    metaTitle: "الاستقبال المطاري والليموزين | إنزيرف",
    metaDesc:
      "احجز خدمة الاستقبال المطاري والليموزين مع إنزيرف. سيدانات اقتصادية وبيزنس وSUV وفانات. داخل المدينة وبين المدن والمطار.",
    heroTitle: "الاستقبال المطاري\nوالليموزين",
    heroSub:
      "نقل احترافي في جميع أنحاء مصر — استقبال مطاري، توصيل، رحلات داخل المدينة وبين المدن. حجز واحد، شريك موثوق.",
    ctaWhatsapp: "احجز عبر واتساب",
    tripTypesTitle: "أنواع الرحلات التي نغطيها",
    tripTypesSub:
      "جميع أنواع الرحلات تستخدم نموذج حجز واحد. أخبرنا بمسارك وسنطابقك مع المركبة المناسبة.",
    tripTypes: [
      {
        title: "استقبال مطاري",
        text: "نستقبلك في الصالة فور هبوط رحلتك. يمكن توفير لافتة باسمك إذا احتجت ذلك.",
      },
      {
        title: "توصيل إلى المطار",
        text: "نأخذك من بابك ونوصلك إلى صالة المغادرة في الوقت المحدد — مع العناية بأمتعتك.",
      },
      {
        title: "داخل المدينة",
        text: "رحلات مريحة من نقطة إلى نقطة داخل المدينة. نفس الأسطول الاحترافي، بدون أسعار مفاجئة.",
      },
      {
        title: "بين المدن",
        text: "رحلات طويلة بين المدن. أخبرنا بنقطة الانطلاق والوصول ونحن نتولى الباقي.",
      },
    ],
    galleryTitle: "فئات المركبات",
    gallerySub:
      "تصفح الفئات المتاحة عبر إنزيرف. هذه المعرض للاطلاع فقط — الخيارات المناسبة بتوافر فعلي تظهر بعد إدخال تفاصيل رحلتك.",
    galleryNotice:
      "الصور والفئات توضيحية. يمكن توفير مركبة مكافئة بنفس المواصفات والسعة.",
    categories: [
      {
        name: "سيدان اقتصادي",
        pax: "حتى 4 ركاب",
        bags: "2 حقيبة كبيرة · 2 حقيبة صغيرة",
        text: "مريح وبأسعار معقولة لرحلات المطار اليومية والتنقلات داخل المدينة.",
      },
      {
        name: "سيدان بيزنس",
        pax: "حتى 4 ركاب",
        bags: "2 حقيبة كبيرة · 2 حقيبة صغيرة",
        text: "سيدان فاخر بمقاعد جلدية وسائق احترافي — مثالي لرحلات الأعمال.",
      },
      {
        name: "SUV عادي",
        pax: "حتى 6 ركاب",
        bags: "4 حقائب كبيرة · 4 حقائب صغيرة",
        text: "فسيح وعملي للعائلات والمجموعات أو الرحلات ذات الأمتعة الكثيرة.",
      },
      {
        name: "SUV بيزنس",
        pax: "حتى 6 ركاب",
        bags: "4 حقائب كبيرة · 4 حقائب صغيرة",
        text: "SUV فاخر للسفر التنفيذي — مساحة أكبر مع الحفاظ على أعلى مستويات الراحة.",
      },
      {
        name: "فان / سبرينتر",
        pax: "حتى 12 راكباً",
        bags: "8 حقائب كبيرة · 8 حقائب صغيرة",
        text: "الأنسب للمجموعات الكبيرة والنقل المؤسسي واستقبالات المطار ذات الأمتعة الضخمة.",
      },
    ],
    howTitle: "كيف يعمل الحجز",
    howSub:
      "ست خطوات واضحة من الطلب إلى الوصول — لا تخمين، لا رسوم مخفية.",
    steps: [
      {
        title: "أدخل تفاصيل الرحلة",
        text: "التاريخ، الوقت، موقع الانطلاق، الوجهة، عدد الركاب والأمتعة.",
      },
      {
        title: "حقول المطار تظهر تلقائياً",
        text: "الصالة ولافتة الاستقبال ورقم الرحلة الاختياري — تظهر فقط عند اختيار موقع مطار.",
      },
      {
        title: "نتحقق من السعة والتوافر",
        text: "تُعرض فقط الفئات التي تتناسب مع عدد ركابك وأمتعتك مع توافر مركبة فعلي لمسارك ووقتك.",
      },
      {
        title: "تختار فئة",
        text: "اختر من النتائج المصفاة. السعر وتفاصيله تُعرض قبل التأكيد.",
      },
      {
        title: "تأكيد والدفع",
        text: "ادفع عبر البوابة الآمنة. السعر الذي تراه هو ما تدفعه — بلا رسوم مخفية.",
      },
      {
        title: "تأكيد الحجز والمتابعة",
        text: "يُؤكَّد حجزك، تُشارَك تفاصيل التنفيذ، وتُتابَع رحلتك حتى الوصول.",
      },
    ],
    prepareTitle: "ما تحتاجه جاهزاً",
    prepareSub:
      "اجمع هذه التفاصيل قبل أن تبدأ. النموذج يطلبها بالترتيب.",
    fields: [
      { label: "التاريخ", note: "مطلوب" },
      { label: "وقت الانطلاق", note: "أو وقت الوصول المتوقع للاستقبال المطاري" },
      { label: "موقع الانطلاق", note: "عنوان مكتوب + دبوس على الخريطة" },
      { label: "موقع الوجهة", note: "عنوان مكتوب + دبوس على الخريطة" },
      { label: "عدد الركاب", note: "يُستخدم لتصفية الفئات المناسبة" },
      { label: "الحقائب الكبيرة", note: "عدد الحقائب المسجّلة" },
      { label: "الحقائب الصغيرة", note: "عدد حقائب الكابينة" },
      { label: "أمتعة خاصة", note: "نعم / لا — صِف إذا نعم" },
      { label: "أطفال", note: "نعم / لا — العدد وكرسي الأطفال إذا نعم" },
      { label: "ملاحظات", note: "اختياري — أي متطلبات إضافية" },
    ],
    airportTitle: "تفاصيل الاستقبال المطاري",
    airportSub:
      "هذه الحقول تظهر تلقائياً عند اختيار موقع مطار كنقطة انطلاق أو وجهة.",
    airportFeatures: [
      {
        title: "الصالة أو المبنى",
        text: "أخبرنا بصالة الوصول أو المغادرة حتى يكون السائق في المكان الصحيح تماماً.",
      },
      {
        title: "لافتة الاستقبال",
        text: "اختر إذا كنت تريد سائقاً يحمل لافتة باسمك. أدخل الاسم المراد عرضه عند الاختيار.",
      },
      {
        title: "رقم الرحلة",
        text: "اختياري — يساعدنا في متابعة تغييرات وقت الوصول. الحجز لا يتوقف عليه.",
      },
      {
        title: "تسمية الوقت تتكيف",
        text: "للاستقبال المطاري تُسمى الحقل \"وقت الوصول المتوقع\". لجميع الرحلات الأخرى تُسمى \"وقت الانطلاق المطلوب\".",
      },
    ],
    ctaTitle: "جاهز لحجز رحلتك؟",
    ctaSub:
      "تواصل معنا عبر واتساب لترتيب رحلتك. سنؤكد حجزك ونرسل لك جميع التفاصيل.",
    ctaBtn: "احجز عبر واتساب",
    breadcrumbHome: "الرئيسية",
    breadcrumbLabel: "الاستقبال المطاري والليموزين",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = t[lang];
  return {
    title: d.metaTitle,
    description: d.metaDesc,
    alternates: {
      canonical: `https://inzerv.com/${lang}/limousine`,
      languages: {
        en: "https://inzerv.com/en/limousine",
        ar: "https://inzerv.com/ar/limousine",
        "x-default": "https://inzerv.com/en/limousine",
      },
    },
    openGraph: {
      title: d.metaTitle,
      description: d.metaDesc,
      url: `https://inzerv.com/${lang}/limousine`,
      locale: lang === "ar" ? "ar_EG" : "en_US",
    },
  };
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function PlaneIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2v0A1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}

function LuggageIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="7" width="12" height="13" rx="2" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      <path d="M6 13h12" />
    </svg>
  );
}

function UsersIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 21v-1a6 6 0 0 1 6-6h1" />
      <circle cx="17" cy="10" r="3" />
      <path d="M13 21v-1a6 6 0 0 1 6-6h2" />
    </svg>
  );
}

function CityIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="9" width="9" height="12" />
      <path d="M13 5h9v16H13V5z" />
      <path d="M5 9V6l5-3" />
      <path d="M6 13h2M6 17h2M15 9h2M15 13h2M15 17h2" />
    </svg>
  );
}

export default async function LimousinePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const d = t[lang];
  const wa = WHATSAPP_CONTACTS[0];
  const waText =
    lang === "ar"
      ? "أرغب في حجز خدمة الليموزين / الاستقبال المطاري"
      : "I would like to book a limousine / airport reception service";
  const waHref = `https://wa.me/${wa.digits}?text=${encodeURIComponent(waText)}`;

  const tripTypeIcons = [PlaneIcon, PlaneIcon, CityIcon, MapPinIcon];

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -end-[14rem] top-1/2 hidden w-[56rem] -translate-y-1/2 opacity-70 lg:block"
        >
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-32">
          <div className="max-w-[22ch]">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-4 py-1.5 text-sm font-medium text-turquoise">
              <span className="size-2 animate-pulse rounded-full bg-turquoise" />
              {lang === "ar" ? "متاح الآن" : "Available now"}
            </span>
            <h1 className="whitespace-pre-line text-[clamp(2.6rem,5.5vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] rtl:leading-[1.2]">
              {d.heroTitle}
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/80">
              {d.heroSub}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-btn bg-[#25D366] px-8 text-base font-semibold text-white transition-opacity hover:opacity-90"
              >
                <WhatsAppIcon />
                {d.ctaWhatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trip Types ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[48ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.tripTypesTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.tripTypesSub}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.tripTypes.map((trip, i) => {
              const Icon = tripTypeIcons[i] ?? CarIcon;
              return (
                <li
                  key={i}
                  className="flex flex-col gap-4 rounded-2xl border border-line bg-bg-light p-6"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-navy/8 text-navy">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="font-semibold text-navy">{trip.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {trip.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Vehicle Gallery ── */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[52ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.galleryTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.gallerySub}</p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {d.categories.map((cat, i) => (
              <li
                key={i}
                className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6"
              >
                {/* Vehicle icon placeholder */}
                <div className="flex h-28 items-center justify-center rounded-xl bg-navy/5 text-navy/30">
                  <CarIcon size={48} />
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-lg font-semibold text-navy">{cat.name}</p>
                  <p className="text-sm leading-relaxed text-ink-muted">{cat.text}</p>
                  <div className="mt-2 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-sm text-ink-muted">
                      <UsersIcon size={15} />
                      <span>{cat.pax}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-ink-muted">
                      <LuggageIcon size={15} />
                      <span>{cat.bags}</span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {/* Illustrative notice */}
          <p className="mt-8 rounded-xl border border-line bg-white px-5 py-4 text-sm text-ink-muted">
            <span className="me-1 font-medium text-navy">
              {lang === "ar" ? "ملاحظة:" : "Note:"}
            </span>
            {d.galleryNotice}
          </p>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -start-[12rem] top-1/2 w-[50rem] -translate-y-1/2 opacity-40"
        >
          <Rings className="w-full" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[44ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.howTitle}
            </h2>
            <p className="mt-3 text-white/70">{d.howSub}</p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {d.steps.map((step, i) => (
              <li
                key={i}
                className="relative flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <span className="text-4xl font-bold tabular-nums text-white/10">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-semibold text-white">{step.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── What to Have Ready ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[44ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.prepareTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.prepareSub}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.fields.map((field, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-line bg-bg-light p-4"
              >
                <span className="mt-1 flex size-5 shrink-0 items-center justify-center text-turquoise">
                  <CheckIcon size={16} />
                </span>
                <div>
                  <p className="font-medium text-navy">{field.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {field.note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Airport Reception Features ── */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[48ch] lg:mb-14">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-turquoise/40 bg-turquoise/10 px-4 py-1.5 text-sm font-medium text-turquoise">
              <PlaneIcon size={14} />
              {lang === "ar" ? "خاص بالمطار" : "Airport specific"}
            </span>
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.airportTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.airportSub}</p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {d.airportFeatures.map((feature, i) => (
              <li
                key={i}
                className="flex gap-4 rounded-2xl border border-line bg-white p-6"
              >
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-turquoise/10 text-turquoise">
                  <PlaneIcon size={18} />
                </span>
                <div>
                  <p className="font-semibold text-navy">{feature.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {feature.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Book ── */}
      <section className="border-t border-line bg-white" id="book">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="mb-10 max-w-[44ch] lg:mb-14">
            <h2 className="text-[clamp(1.875rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] rtl:leading-snug">
              {d.ctaTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{d.ctaSub}</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
            {/* WhatsApp option */}
            <div className="flex flex-col gap-6">
              <div className="rounded-2xl border border-[#25D366]/30 bg-[#25D366]/5 p-6">
                <p className="mb-1 font-semibold text-navy">
                  {lang === "ar" ? "الحجز عبر واتساب" : "Book via WhatsApp"}
                </p>
                <p className="mb-5 text-sm leading-relaxed text-ink-muted">
                  {lang === "ar"
                    ? "تواصل معنا مباشرة وسيساعدك فريقنا في إتمام حجزك."
                    : "Chat with our team directly and we'll arrange your booking."}
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-btn bg-[#25D366] px-6 text-base font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <WhatsAppIcon />
                  {d.ctaBtn}
                </a>
              </div>

              <div className="rounded-2xl border border-line bg-bg-light p-6 text-sm text-ink-muted leading-relaxed">
                {lang === "ar" ? (
                  <p>بعد الإرسال سيتواصل معك فريقنا للتأكيد وإرسال تفاصيل السائق والمركبة.</p>
                ) : (
                  <p>After submitting, our team will get in touch to confirm and share driver and vehicle details.</p>
                )}
              </div>
            </div>

            {/* Website form */}
            <div>
              <p className="mb-5 font-semibold text-navy">
                {lang === "ar" ? "أو احجز عبر الموقع" : "Or book via the website"}
              </p>
              <LimousineBookingForm locale={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* Structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: d.breadcrumbHome,
                    item: `https://inzerv.com/${lang}`,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: d.breadcrumbLabel,
                    item: `https://inzerv.com/${lang}/limousine`,
                  },
                ],
              },
              {
                "@type": "Service",
                name: d.breadcrumbLabel,
                description: d.metaDesc,
                serviceType: "Limousine and Airport Transportation",
                provider: {
                  "@type": "Organization",
                  name: "Inzerv",
                  url: "https://inzerv.com",
                },
                areaServed: { "@type": "Country", name: "Egypt" },
                url: `https://inzerv.com/${lang}/limousine`,
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
