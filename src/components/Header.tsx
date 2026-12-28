"use client";

import { PlaneIcon } from "@/components/PlaneIcon";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/dictionaries/en";
import { fmt } from "@/lib/dictionaries";
import { otherLocale, type Locale } from "@/lib/i18n";
import { buttonClass } from "./Button";
import { ArrowIcon, CarIcon, ChevronRightIcon, ClipboardListIcon, CloseIcon, DocumentIcon, HeadsetIcon, HomeIcon, MenuIcon, ShieldIcon, Spinner, UserIcon } from "./Icons";
import { Logo } from "./Logo";
import { Modal } from "./Modal";
import "./mobile-menu.css";
import { useSession } from "./SessionProvider";

const vars = (d: number) => ({ ["--d" as string]: `${d}ms` }) as React.CSSProperties;

function LangFlag({ code }: { code: "eg" | "gb" }) {
  if (code === "eg") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] ring-1 ring-white/20">
        <rect width="24" height="5.33" fill="#CE1126" />
        <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
        <rect y="10.67" width="24" height="5.33" fill="#000000" />
        <circle cx="12" cy="8" r="1.5" fill="#C09300" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] ring-1 ring-white/20">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

export function Header({ locale, t }: { locale: Locale; t: Dict["nav"]; footer?: Dict["footer"] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status, user, signOut } = useSession();
  const [state, setState] = useState<"closed" | "open" | "closing">("closed");
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const overlay = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const openBtn = useRef<HTMLButtonElement>(null);
  const [openPath, setOpenPath] = useState(pathname);
  // navigating while open (link, back button) hides the menu without an effect
  const isOpen = state !== "closed" && openPath === pathname;

  const close = useCallback(() => {
    setState((s) => (s === "open" ? "closing" : s));
  }, []);

  // finish the exit animation, then unmount
  useEffect(() => {
    if (state !== "closing") return;
    const id = window.setTimeout(() => {
      overlay.current?.close();
      setState("closed");
      openBtn.current?.focus({ preventScroll: true });
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250);
    return () => window.clearTimeout(id);
  }, [state]);

  // close when the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setState("closed");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Native modal isolation also covers the fixed contact bar and page controls.
  useEffect(() => {
    const dialog = overlay.current;
    if (!isOpen || !dialog) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    closeBtn.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.style.overflow = previous;
      dialog.close();
    };
  }, [isOpen]);

  async function doSignOut() {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setConfirmSignOut(false);
  }

  const links = [
    { href: `/${locale}/services`, label: t.services },
    ...(status === "authenticated" ? [{ href: `/${locale}/account/requests`, label: t.myOrders }] : []),
    { href: `/${locale}/about`, label: t.about },
    { href: `/${locale}/contact`, label: t.contact },
  ];

  const ar = locale === "ar";
  const menuLinks = [
    { href: `/${locale}`, label: ar ? "الرئيسية" : "Home", Icon: HomeIcon },
    ...(status === "authenticated" ? [{ href: `/${locale}/account/requests`, label: t.myOrders, Icon: ClipboardListIcon }] : []),
    { href: `/${locale}/about`, label: t.about, Icon: ShieldIcon },
    { href: `/${locale}/contact`, label: t.contact, Icon: HeadsetIcon },
  ];
  const shortcuts = [
    { href: `/${locale}/services/government-documents`, label: ar ? "الأوراق الحكومية" : "Government documents", Icon: DocumentIcon },
    { href: `/${locale}/limousine`, label: ar ? "الليموزين" : "Limousine", Icon: CarIcon },
    { href: `/${locale}/airport`, label: ar ? "المساعدة في المطار" : "Airport Meet & Assist", Icon: PlaneIcon },
  ];

  const swap = (l: Locale) => pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${l}`) || `/${l}`;
  const switchHref = swap(otherLocale(locale));
  // Switching language must land on the same page in progress, so keep ?query and #hash.
  const keepPlace = (href: string) => (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const rest = `${window.location.search}${window.location.hash}`;
    if (!rest) return;
    e.preventDefault();
    router.push(`${href}${rest}`);
  };

  const desktopLink = (href: string) =>
    `inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
      pathname === href.split("#")[0] && !href.includes("#") ? "text-white" : "text-white/75 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line-navy bg-navy">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-turquoise focus:px-4 focus:py-2 focus:text-navy"
      >
        {t.skip}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 lg:h-18 xl:gap-6 xl:px-8">
        <Logo locale={locale} />

        <nav aria-label={t.primary} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={desktopLink(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
          <Link
            href={switchHref}
            onClick={keepPlace(switchHref)}
            hrefLang={otherLocale(locale)}
            aria-label={t.languageLabel}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-white/90 transition-colors duration-150 hover:border-white/40 hover:text-white"
          >
            <LangFlag code={locale === "en" ? "eg" : "gb"} />
            <span>{locale === "en" ? "العربية" : "EN"}</span>
          </Link>
          {status === "authenticated" && user ? (
            <div className="flex items-center gap-1">
              <Link
                href={`/${locale}/account`}
                title={t.account}
                className="inline-flex max-w-[11rem] items-center gap-2 truncate rounded-lg px-2 py-2 text-sm text-white/85 transition-colors duration-150 hover:text-white"
              >
                <UserIcon size={20} className="shrink-0" />
                {fmt(t.hello, { name: user.firstName })}
              </Link>
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 transition-colors duration-150 hover:text-white"
              >
                {t.signOut}
              </button>
            </div>
          ) : (
            status === "anonymous" && (
              <>
                <Link
                  href={`/${locale}/signin`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white/75 transition-colors duration-150 hover:text-white"
                >
                  <UserIcon size={20} />
                  {t.signIn}
                </Link>
                <Link
                  href={`/${locale}/signup`}
                  className={buttonClass("outline-light", "hidden min-h-11 px-5 text-sm font-semibold xl:inline-flex")}
                >
                  {t.createAccount}
                </Link>
              </>
            )
          )}
          <Link href={`/${locale}/request`} className={buttonClass("primary", "min-h-11 px-5 text-sm")}>
            {t.cta}
          </Link>
        </div>

        <button
          ref={openBtn}
          type="button"
          onClick={() => {
            setOpenPath(pathname);
            setState("open");
          }}
          aria-expanded={isOpen}
          aria-controls={isOpen ? "mobile-navigation" : undefined}
          aria-haspopup="dialog"
          aria-label={t.openMenu}
          className="menu-trigger inline-flex size-11 items-center justify-center rounded-xl text-white lg:hidden"
        >
          <MenuIcon size={26} />
        </button>
      </div>

      {isOpen && (
        <dialog
          ref={overlay}
          id="mobile-navigation"
          aria-label={t.primary}
          data-state={state}
          className="mobile-menu"
          onCancel={event => { event.preventDefault(); close(); }}
          onClick={event => { if (event.target === event.currentTarget) close(); }}
        >
          <div className="menu-sheet">
            <div className="menu-top">
              <div onClickCapture={close}><Logo locale={locale} height={36} /></div>
              <Link href={switchHref} hrefLang={otherLocale(locale)} aria-label={t.languageLabel}
                onClick={event => { keepPlace(switchHref)(event); close(); }} className="menu-language">
                <LangFlag code={ar ? "gb" : "eg"} />
                <span lang={otherLocale(locale)}>{ar ? "EN" : "العربية"}</span>
              </Link>
              <button ref={closeBtn} type="button" onClick={close} aria-label={t.closeMenu}>
                <CloseIcon size={23} />
              </button>
            </div>
            <nav aria-label={t.primary} className="menu-links">
              <Link href={`/${locale}/services`} onClick={close} className="menu-services"
                aria-current={pathname === `/${locale}/services` ? "page" : undefined}>
                {t.services}
                <span>{ar ? "عرض الكل" : "View all"}<ArrowIcon size={16} /></span>
              </Link>
              <div className="menu-shortcuts">
                {shortcuts.map(({ href, label, Icon }) => (
                  <Link key={href} href={href} onClick={close}
                    aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined}>
                    <span className="menu-service-icon"><Icon size={23} /></span>
                    <span>{label}</span>
                    <ChevronRightIcon size={17} className="ms-auto" />
                  </Link>
                ))}
              </div>
              <div className="menu-pages">
              {menuLinks.map(({ href, label, Icon }, i) => (
                <Link key={href} href={href} onClick={close} className="menu-row"
                  style={vars(65 + i * 35)} aria-current={pathname === href ? "page" : undefined}>
                  <Icon size={22} />
                  {label}
                  <ChevronRightIcon size={18} className="ms-auto" />
                </Link>
              ))}
              </div>
            </nav>
            <div className="menu-actions">
              {status === "authenticated" && user ? (
                <div className="flex items-center justify-between gap-3">
                  <Link href={`/${locale}/account`} onClick={close} className="flex min-h-12 min-w-0 items-center gap-2">
                    <UserIcon size={19} className="shrink-0" />
                    <span className="truncate">{fmt(t.hello, { name: user.firstName })}</span>
                  </Link>
                  <button type="button" onClick={() => { setState("closed"); setConfirmSignOut(true); }}
                    className="min-h-12 shrink-0 text-sm underline underline-offset-4">
                    {t.signOut}
                  </button>
                </div>
              ) : status === "anonymous" && (
                <div className="grid grid-cols-2 gap-2">
                  <Link href={`/${locale}/signin`} onClick={close} className={buttonClass("outline")}>
                    {t.signIn}
                  </Link>
                  <Link href={`/${locale}/signup`} onClick={close} className={buttonClass("navy")}>
                    {t.createAccount}
                  </Link>
                </div>
              )}
              <Link href={`/${locale}/request`} onClick={close} className={buttonClass("primary", "w-full")}>
                {t.cta}<ArrowIcon size={20} />
              </Link>
            </div>
          </div>
        </dialog>
      )}

      <Modal open={confirmSignOut} onClose={() => !signingOut && setConfirmSignOut(false)} label={t.signOut}>
        <h2 className="text-xl font-semibold">{t.signOut}</h2>
        <p className="mt-3 text-ink-muted">{t.signOutConfirm}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setConfirmSignOut(false)} disabled={signingOut} className={buttonClass("outline")}>
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={doSignOut}
            disabled={signingOut}
            className="inline-flex min-h-12 items-center justify-center rounded-btn bg-error px-5 text-base font-medium text-white disabled:opacity-60"
          >
            {signingOut ? <Spinner /> : t.signOut}
          </button>
        </div>
      </Modal>
    </header>
  );
}
