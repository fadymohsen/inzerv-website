import { CheckIcon, DocumentIcon, CarIcon, ShieldIcon, UserIcon } from "@/components/Icons";
import type { Locale } from "@/lib/i18n";
import "./access.css";

export function AccessPanel({ locale, title, sub, children }: {
  locale: Locale;
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  const ar = locale === "ar";
  return (
    <section className="access-page">
      <div className="access-panel">
        <aside className="access-story">
          <div className="access-pass" aria-hidden="true" dir="ltr">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">Inzerv</span>
              <ShieldIcon size={26} />
            </div>
            <div className="mt-7 flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-full bg-white/20"><UserIcon size={26} /></span>
              <div className="flex-1">
                <div className="h-2 w-3/4 rounded-full bg-white/90" />
                <div className="mt-3 h-2 w-1/2 rounded-full bg-white/45" />
              </div>
            </div>
            <span className="access-badge"><CheckIcon size={26} /></span>
          </div>
          <h2>{ar ? "كل طلباتك في مكان واحد" : "All your requests in one place"}</h2>
          <ul>
            <li><DocumentIcon size={22} />{ar ? "تابع طلبات مستنداتك الحكومية" : "Track government documents"}</li>
            <li><CarIcon size={22} />{ar ? "راجع حجوزات الليموزين" : "Review your ride bookings"}</li>
            <li><UserIcon size={22} />{ar ? "حدّث بياناتك الشخصية" : "Update your personal details"}</li>
          </ul>
        </aside>
        <div className="access-body">
          <h1 className="text-3xl font-semibold leading-snug lg:text-4xl">{title}</h1>
          <p className="mb-6 mt-2 leading-relaxed text-ink-muted">{sub}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
