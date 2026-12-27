"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dict } from "@/dictionaries/en";
import { CarIcon, CheckIcon, ClipboardListIcon, DocumentIcon, HeadsetIcon, LockIcon, TagIcon, UserIcon } from "./Icons";

type Home = Dict["home"];
const stages = ["received", "under_review", "completed"];
const requestIcons = [CarIcon, DocumentIcon, ClipboardListIcon];
const trustIcons = [TagIcon, UserIcon, LockIcon, HeadsetIcon];

export function RequestPreview({ copy }: { copy: Home["myOrders"] }) {
  const [selected, select] = useState(0);
  const order = copy.mockOrders[selected];
  const current = stages.indexOf(order.status);
  return (
    <div className="request-preview">
      <div className="request-head">
        <span>{copy.mockLabel}</span>
        <strong aria-live="polite">{order.name}</strong>
        <div className="request-stages" key={order.name}>
          {stages.map((stage, i) => (
            <div key={stage} data-done={i <= current} aria-current={i === current ? "step" : undefined}>
              <span>{i <= current && <CheckIcon size={15} />}</span>
              {copy.mockStatuses[stage]}
            </div>
          ))}
        </div>
      </div>
      {copy.mockOrders.map((item, i) => {
        const Icon = requestIcons[i] ?? DocumentIcon;
        return (
          <button key={item.name} type="button" aria-pressed={i === selected} onClick={() => select(i)}>
            <Icon size={21} />
            <span>{item.name}</span>
            <small>{copy.mockStatuses[item.status]}</small>
          </button>
        );
      })}
    </div>
  );
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[أإآ]/g, "ا").replace(/[\u064B-\u065Fـ]/g, "").trim();
}

export function QuestionFinder({ copy }: { copy: Home["faq"] }) {
  const [query, setQuery] = useState("");
  const matches = copy.items.filter(({ q, a }) => normalize(q + " " + a).includes(normalize(query)));
  return (
    <div className="question-finder">
      <label>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
        <input type="search" aria-label={copy.search} placeholder={copy.search} value={query}
          onChange={e => setQuery(e.target.value)} />
      </label>
      {!matches.length && <p role="status" className="py-6">{copy.empty}</p>}
      {matches.map(({ q, a }) => (
        <details key={q} name="home-questions">
          <summary>{q}<span aria-hidden /></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export function TrustPanel({ copy, lang }: { copy: Home["trust"]; lang: string }) {
  const [selected, select] = useState(0);
  return (
    <div className="trust-points">
      {copy.items.map((item, i) => {
        const Icon = trustIcons[i];
        return (
          <button key={item} type="button" onClick={() => select(i)} aria-pressed={selected === i}>
            <Icon size={24} />{item}
          </button>
        );
      })}
      <div aria-live="polite" className="trust-explanation">
        <p key={selected}>{copy.details[selected]}{" "}
          {selected === 2 && <Link className="underline" href={`/${lang}/privacy-policy`}>{lang === "ar" ? "سياسة الخصوصية" : "Privacy policy"}</Link>}
        </p>
      </div>
    </div>
  );
}
