"use client";

import { useState } from "react";
import { ArrowIcon, ChevronDownIcon, CloseIcon } from "./Icons";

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

function DetailContent({ card }: { card: CardData }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm leading-relaxed text-ink-muted">{card.description}</p>
      <BulletList title={card.docsLabel} items={card.docs} />
      <BulletList title={card.fieldsLabel} items={card.fields} />
      {card.isBlocked ? (
        <p className="inline-flex min-h-11 items-center rounded-btn border border-line px-5 text-sm font-medium text-ink-muted">
          {card.blockedLabel}
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          <a
            href={card.checkoutHref}
            className="group/btn inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-turquoise px-6 text-sm font-medium text-navy transition-colors duration-150 hover:bg-navy hover:text-white"
          >
            {card.orderLabel}
            <ArrowIcon size={18} />
          </a>
          {card.whatsappContacts.map((c) => (
            <a
              key={c.href}
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-line px-6 text-sm font-medium text-navy transition-colors duration-150 hover:border-[#25D366] hover:bg-[#25D366]/5"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              {c.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function ServiceGrid({ cards }: { cards: CardData[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));
  const openCard = cards.find((c) => c.id === openId) ?? null;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => {
          const isOpen = openId === card.id;
          return (
            <li key={card.id} id={card.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-navy/20 bg-white transition-[box-shadow,border-color] hover:border-turquoise hover:shadow-md">
                {/* Always-visible header */}
                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                  {/* Number + name */}
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white"
                    >
                      {index + 1}
                    </span>
                    <h3 className="pt-1 text-lg font-semibold leading-snug tracking-[-0.01em]">
                      <a href={card.serviceHref} className="hover:text-turquoise transition-colors">
                        {card.name}
                      </a>
                    </h3>
                  </div>

                  {/* Price + time */}
                  <div className="flex items-end justify-between gap-3 border-t border-navy/8 pt-4">
                    <p className="tabular text-2xl font-semibold leading-none tracking-tight">
                      {card.price}
                      <span className="ms-1 text-sm font-normal text-ink-muted">{card.perCopyLabel}</span>
                    </p>
                    <p className="text-right text-sm text-ink-muted">
                      <span className="block">{card.timeLabel}</span>
                      <span className="font-medium text-navy">{card.time}</span>
                    </p>
                  </div>

                  {/* Toggle button */}
                  <button
                    type="button"
                    onClick={() => toggle(card.id)}
                    aria-expanded={isOpen}
                    className="flex items-center gap-1.5 self-start text-sm font-medium text-ink-muted transition-colors hover:text-navy"
                  >
                    {/* Mobile/tablet: chevron + toggle label */}
                    <ChevronDownIcon
                      size={16}
                      className={`transition-transform duration-300 lg:hidden ${isOpen ? "rotate-180" : ""}`}
                    />
                    <span className="lg:hidden">{isOpen ? card.hideLabel : card.showLabel}</span>
                    {/* Desktop: static label — opens modal */}
                    <span className="hidden lg:inline">{card.showLabel} ↗</span>
                  </button>

                  {/* Primary action */}
                  {card.isBlocked ? (
                    <p className="mt-auto inline-flex min-h-12 items-center justify-center rounded-btn border border-line px-5 text-sm font-medium text-ink-muted">
                      {card.blockedLabel}
                    </p>
                  ) : (
                    <div className="mt-auto flex flex-col gap-2.5">
                      <a
                        href={card.checkoutHref}
                        className="group/btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-btn bg-turquoise px-6 text-base font-medium text-navy transition-colors duration-150 hover:bg-navy hover:text-white"
                      >
                        {card.orderLabel}
                        <ArrowIcon size={18} />
                      </a>
                      {card.whatsappContacts.map((c) => (
                        <a
                          key={c.href}
                          href={c.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-btn border border-line px-6 text-base font-medium text-navy transition-colors duration-150 hover:border-[#25D366] hover:bg-[#25D366]/5"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                          {c.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile / small tablet inline accordion */}
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out lg:hidden ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-col gap-5 border-t border-navy/8 px-5 pb-6 pt-5 sm:px-6">
                      <DetailContent card={card} />
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {/* Desktop modal */}
      {openCard && (
        <div
          className="fixed inset-0 z-50 hidden items-center justify-center bg-navy/50 backdrop-blur-sm lg:flex"
          onClick={() => setOpenId(null)}
        >
          <div
            className="relative mx-6 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold leading-snug tracking-[-0.02em]">{openCard.name}</h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <p className="tabular text-xl font-semibold">
                    {openCard.price}
                    <span className="ms-1 text-sm font-normal text-ink-muted">{openCard.perCopyLabel}</span>
                  </p>
                  <p className="text-sm text-ink-muted">
                    {openCard.timeLabel}:{" "}
                    <span className="font-medium text-navy">{openCard.time}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy transition-colors hover:bg-navy hover:text-white"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <DetailContent card={openCard} />
          </div>
        </div>
      )}
    </>
  );
}
