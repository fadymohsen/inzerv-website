"use client";

import "./document-cards.css";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, GlobeIcon, PhoneIcon, TagIcon } from "./Icons";

export type CardData = {
  id: string;
  name: string;
  price: string;
  perCopyLabel: string;
  timeLabel: string;
  time: string;
  serviceHref: string;
  checkoutHref: string;
  orderLabel: string;
  whatsappContacts: { href: string; label: string }[];
  callHref: string;
  callLabel: string;
  isBlocked: boolean;
  blockedLabel: string;
  showLabel: string;
  hideLabel: string;
  description: string;
  notices: string[];
  docs: string[];
  docsLabel: string;
  fields: string[];
  fieldsLabel: string;
};

function BulletList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="text-sm font-medium text-ink-muted">{title}</h4>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-snug">
            <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-turquoise" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function OrderActions({ card }: { card: CardData }) {
  if (card.isBlocked) return <p className="doc-blocked">{card.blockedLabel}</p>;
  return (
    <div className="doc-actions">
      <a className="doc-action--website group/btn" href={card.checkoutHref} aria-label={card.orderLabel + " · " + card.name}>
        <GlobeIcon size={17} />{card.orderLabel}
      </a>
      {card.whatsappContacts.map(c => (
        <a className="doc-action--whatsapp" key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" aria-label={c.label + " · " + card.name}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          {c.label}
        </a>
      ))}
      <a className="doc-action--call" href={card.callHref} aria-label={card.callLabel + " · " + card.name}>
        <PhoneIcon size={18} />
        {card.callLabel}
      </a>
    </div>
  );
}

const labels = {
  ar: {
    search: "ابحث عن مستند", close: "إغلاق", clear: "مسح البحث", empty: "لم نجد مستندًا يطابق بحثك.",
    groups: { all: "الكل", civil: "الأحوال المدنية", identity: "البطاقة والجواز", abroad: "معاملات الخارج", police: "الصحيفة الجنائية" },
  },
  en: {
    search: "Search documents", close: "Close", clear: "Clear search", empty: "No documents match your search.",
    groups: { all: "All", civil: "Civil records", identity: "ID & passports", abroad: "Overseas", police: "Criminal records" },
  },
};

type Group = keyof typeof labels.en.groups;

function category(id: string): Exclude<Group, "all"> {
  if (id.includes("criminal")) return "police";
  if (/national_id|passport/.test(id)) return "identity";
  if (/overseas|abroad/.test(id)) return "abroad";
  return "civil";
}

const symbols = {
  birth: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  marriage: "M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z",
  record: "M4 4h16v16H4ZM8 9h8m-8 5h5",
  passport: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  id: "M2 5h20v14H2ZM10 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 16q3-5 6 0m3-6h5m-5 4h4",
  police: "M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6",
  abroad: "m2 15 8-5V4a2 2 0 0 1 4 0v6l8 5v2l-8-2v4l2 2h-8l2-2v-4l-8 2Z",
};

function PaperMark({ id }: { id: string }) {
  const group = category(id);
  const symbol = group === "identity" ? (id.includes("passport") ? "passport" : "id")
    : group !== "civil" ? group : id.includes("birth") ? "birth" : id.includes("marriage") ? "marriage" : "record";
  return (
    <svg className="paper-mark" aria-hidden viewBox="0 0 104 92" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="19" y="13" width="55" height="69" rx="7" fill="currentColor" opacity=".42" transform="rotate(-14 46 48)" />
      <g className="paper-sheet">
        <rect x="28" y="7" width="55" height="72" rx="7" fill="white" stroke="currentColor" strokeWidth="1.6"/>
        <path d={symbols[symbol]} transform="translate(43 15)" stroke="currentColor" strokeWidth="2.2"/>
        <path d="M39 48h33M39 56h33M39 64h18" stroke="currentColor" opacity=".45" strokeWidth="3.5"/>
      </g>
      <g className="paper-seal">
        <path d="m68 70-4 19 11-5 9 5 1-19" fill="currentColor" />
        <circle cx="76" cy="66" r="14" fill="currentColor" stroke="white" strokeWidth="2" />
        <path d="m70 66 4 4 8-9" stroke="white" strokeWidth="3" />
      </g>
    </svg>
  );
}

function Facts({ card }: { card: CardData }) {
  return (
    <div className="doc-facts">
      <div><span><TagIcon size={16} />{card.perCopyLabel}</span><strong>{card.price}</strong></div>
      <div>
        <span>
          <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>
          </svg>
          {card.timeLabel}
        </span>
        <strong>{card.time}</strong>
      </div>
    </div>
  );
}

function Details({ card, close, dismiss }: { card: CardData; close: string; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  return (
    <dialog ref={ref} className="doc-sheet" aria-labelledby="document-title"
      onCancel={dismiss} onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
      <div>
        <div className="doc-sheet-heading">
          <h2 id="document-title">{card.name}</h2>
          <button type="button" onClick={dismiss} aria-label={close}><CloseIcon size={21} /></button>
        </div>
        <div className="doc-sheet-body">
          <Facts card={card} />
          <p>{card.description}</p>
          {card.notices.map(notice => <p className="doc-blocked" key={notice}>{notice}</p>)}
          <BulletList title={card.docsLabel} items={card.docs} />
          <BulletList title={card.fieldsLabel} items={card.fields} />
        </div>
        <OrderActions card={card} />
      </div>
    </dialog>
  );
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[أإآ]/g,"ا").replace(/[\u064B-\u065Fـ]/g,"").trim();
}

export function ServiceGrid({ cards, locale }: { cards: CardData[]; locale: "ar" | "en" }) {
  const [openCard, setOpenCard] = useState<CardData | null>(null);
  const [filter, setFilter] = useState<Group>("all");
  const [query, setQuery] = useState("");
  const t = labels[locale];
  const groups = (Object.keys(t.groups) as Group[]).filter(g => g === "all" || cards.some(c => category(c.id) === g));
  const visible = cards.filter(c => (filter === "all" || category(c.id) === filter) && normalize(c.name).includes(normalize(query)));

  return (
    <>
      <div className="doc-tools">
        <label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={e => setQuery(e.target.value)} />
          <span aria-live="polite">{visible.length}</span>
        </label>
        {groups.length > 1 && <div>{groups.map(group => (
          <button key={group} type="button" aria-pressed={filter === group} onClick={() => setFilter(group)}>
            {t.groups[group]}
          </button>
        ))}</div>}
      </div>
      {!visible.length && <div className="doc-none">
        <p role="status">{t.empty}</p>
        <button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>{t.clear}</button>
      </div>}
      <ul className="doc-catalog">
        {visible.map(card => (
          <li key={card.id} id={card.id} data-category={category(card.id)}>
            <article>
              <a className="doc-cover" href={card.serviceHref}>
                <PaperMark id={card.id} />
                <h3>{card.name}</h3>
              </a>
              <Facts card={card} />
              <div className="doc-footer">
                <button type="button" aria-haspopup="dialog" aria-label={card.showLabel + " · " + card.name} onClick={() => setOpenCard(card)}>
                  {card.showLabel}<span aria-hidden>＋</span>
                </button>
                <OrderActions card={card} />
              </div>
            </article>
          </li>
        ))}
      </ul>
      {openCard && <Details card={openCard} close={t.close} dismiss={() => setOpenCard(null)} />}
    </>
  );
}
