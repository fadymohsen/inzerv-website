"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/dictionaries/en";
import { fmt } from "@/lib/dictionaries";
import { otherLocale, type Locale } from "@/lib/i18n";
import { buttonClass } from "./Button";
import { ArrowIcon, CloseIcon, MenuIcon, Spinner, UserIcon } from "./Icons";
import { Logo } from "./Logo";
import { Modal } from "./Modal";
import { Rings } from "./Rings";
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
  const overlay = useRef<HTMLDivElement>(null);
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
      setState("closed");
      openBtn.current?.focus();
    }, 300);
    return () => window.clearTimeout(id);
  }, [state]);

  // close when the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setState("closed");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // scroll lock, focus handling, Escape, focus trap
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !overlay.current) return;
      const f = overlay.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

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
      <span aria-hidden className="progress pointer-events-none absolute inset-x-0 bottom-[-1px] h-[3px] bg-turquoise" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-turquoise focus:px-4 focus:py-2 focus:text-navy"
      >
        {t.skip}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:h-18 lg:px-8">
        <Logo locale={locale} />

        <nav aria-label={t.primary} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={desktopLink(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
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
          aria-haspopup="dialog"
          aria-label={t.openMenu}
          className="-me-2 inline-flex size-11 items-center justify-center rounded-lg text-white lg:hidden"
        >
          <MenuIcon size={26} />
        </button>
      </div>

      {isOpen && (
        <div
          ref={overlay}
          role="dialog"
          aria-modal="true"
          aria-label={t.primary}
          data-state={state}
          className="menu-overlay fixed inset-0 z-[60] flex w-full max-w-full touch-pan-y flex-col overflow-y-auto overflow-x-clip overscroll-contain bg-navy text-white lg:hidden"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <Rings className="absolute -end-[22rem] top-[28%] w-[52rem] opacity-90" />
          </div>

          {/* top bar, same position as the header so nothing jumps */}
          <div className="relative flex h-16 shrink-0 items-center justify-between border-b border-line-navy px-5">
            <Logo locale={locale} />
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label={t.closeMenu}
              className="-me-2 inline-flex size-11 items-center justify-center rounded-lg text-white"
            >
              <CloseIcon size={26} />
            </button>
          </div>

          <nav aria-label={t.primary} className="relative flex-1 px-5 pt-6">
            <ul>
              {links.map((l, i) => {
                const current = pathname === l.href.split("#")[0] && !l.href.includes("#");
                return (
                  <li key={l.href} className="fade-up border-b border-white/12" style={vars(120 + i * 70)}>
                    <Link
                      href={l.href}
                      onClick={close}
                      aria-current={current ? "page" : undefined}
                      className={`group/link flex min-h-[4.5rem] items-center justify-between gap-4 text-[2.25rem] font-semibold leading-none tracking-[-0.03em] rtl:leading-[1.3] ${
                        current ? "text-turquoise" : "text-white"
                      }`}
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="tabular w-6 text-sm font-medium tracking-normal text-white/50">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {l.label}
                      </span>
                      <ArrowIcon size={22} className="shrink-0 text-white/50 group-hover/link:text-turquoise" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="fade-up relative px-5 pb-8 pt-8" style={vars(420)}>
            <div role="group" aria-label={t.languageLabel} className="flex rounded-full border border-white/25 p-1 text-sm font-medium">
              {(["en", "ar"] as Locale[]).map((l) => (
                <Link
                  key={l}
                  href={swap(l)}
                  onClick={keepPlace(swap(l))}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 transition-colors duration-150 ${
                    l === locale ? "bg-white text-navy font-semibold" : "text-white/80"
                  }`}
                >
                  <LangFlag code={l === "en" ? "gb" : "eg"} />
                  <span>{l === "en" ? "English" : "العربية"}</span>
                </Link>
              ))}
            </div>

            {status === "authenticated" && user ? (
              <div className="mt-6 flex items-center justify-between gap-4 rounded-btn border border-white/20 px-4 py-2">
                <Link href={`/${locale}/account`} onClick={close} className="inline-flex min-h-10 items-center gap-2 truncate text-white">
                  <UserIcon size={20} className="shrink-0" />
                  <span className="truncate">{fmt(t.hello, { name: user.firstName })}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    setConfirmSignOut(true);
                  }}
                  className="min-h-10 shrink-0 text-sm font-medium text-white underline underline-offset-4"
                >
                  {t.signOut}
                </button>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Link href={`/${locale}/signin`} onClick={close} className={buttonClass("outline-light", "w-full")}>
                  {t.signIn}
                </Link>
                <Link
                  href={`/${locale}/signup`}
                  onClick={close}
                  className={buttonClass("outline-light", "w-full border-turquoise font-semibold text-turquoise")}
                >
                  {t.createAccount}
                </Link>
              </div>
            )}

            <Link
              href={`/${locale}/request`}
              onClick={close}
              className={buttonClass("primary", "group/btn mt-3 min-h-14 w-full text-lg")}
            >
              {t.cta}
              <ArrowIcon size={22} />
            </Link>
          </div>
        </div>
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
