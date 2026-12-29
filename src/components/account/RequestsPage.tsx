"use client";

import Link from "next/link";
import "./requests.css";
import { BackIcon, ClipboardListIcon } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { AccountGate } from "./AccountGate";
import { AirportOrders } from "./AirportOrders";
import { RequestsList } from "./RequestsList";

export function RequestsPage({ locale, t }: { locale: Locale; t: Dict }) {
  return (
    <div className="requests-hub">
      <AccountGate locale={locale} t={t} prompt={t.account.requests}>
        {() => <Inner locale={locale} t={t} />}
      </AccountGate>
    </div>
  );
}

function Inner({ locale, t }: { locale: Locale; t: Dict }) {
  const r = t.account.requests;

  return (
    <>
      <section className="requests-heading">
        <div className="requests-width">
          <Link href={`/${locale}/account`} className="inline-flex min-h-11 items-center gap-2 text-sm">
            <BackIcon size={18} />{t.account.back}
          </Link>
          <div className="requests-title">
            <div><h1>{r.title}</h1><p>{r.sub}</p></div>
            <Link href={`/${locale}/services`}>
              <span aria-hidden>＋</span>{r.newRequest}
            </Link>
          </div>
          <ClipboardListIcon size={180} className="requests-mark" />
        </div>
      </section>
      <div className="requests-width requests-content">
        <AirportOrders locale={locale} />
        <RequestsList locale={locale} t={r} />
      </div>
    </>
  );
}
