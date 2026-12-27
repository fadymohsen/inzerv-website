"use client";

import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { CarIcon, CheckIcon, Spinner } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { LimousineQuoteCategory, LimousineQuoteResponse } from "@/lib/types";

type Props = {
  loading: boolean;
  error: string | null;
  quote: LimousineQuoteResponse | null;
  selectedCategoryId: string | null;
  equivalentNotice?: string;
  locale: Locale;
  t: Dict["limousine"];
  onSelect: (item: LimousineQuoteCategory) => void;
  onRetry: () => void;
  onEditDetails: () => void;
};

export function EligibleCategoryGrid({
  loading,
  error,
  quote,
  selectedCategoryId,
  equivalentNotice,
  locale,
  t,
  onSelect,
  onRetry,
  onEditDetails,
}: Props) {
  const w = t.wizard;
  const currency = locale === "ar" ? "ج.م" : "EGP";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-bg-light py-16 text-center">
        <Spinner size={28} className="text-turquoise" />
        <p className="text-sm font-medium text-ink-muted">{w.loadingQuote}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-error/30 bg-error/5 p-10 text-center">
        <p className="text-sm font-medium text-error">{error || w.quoteError}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onRetry} className={buttonClass("primary", "min-h-11 px-5 text-sm")}>
            {w.retry}
          </button>
          <button type="button" onClick={onEditDetails} className={buttonClass("outline", "min-h-11 px-5 text-sm")}>
            {w.editDetails}
          </button>
        </div>
      </div>
    );
  }

  const categories = quote?.eligibleCategories ?? [];

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-bg-light p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-navy/8 text-navy">
          <CarIcon size={28} />
        </div>
        <h3 className="text-xl font-semibold text-navy">{w.emptyTitle}</h3>
        <p className="max-w-[46ch] text-sm leading-relaxed text-ink-muted">{w.emptySub}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onEditDetails} className={buttonClass("primary", "min-h-11 px-6 text-sm")}>
            {w.editDetails}
          </button>
          <Link href={`/${locale}/contact`} className={buttonClass("outline", "min-h-11 px-6 text-sm")}>
            {w.contactSupport}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold text-navy">{w.step2Title}</h2>
        <p className="mt-1.5 text-sm text-ink-muted">{w.step2Sub}</p>
      </div>

      {/* Mandatory equivalent-vehicle notice */}
      <div className="rounded-xl border border-turquoise/35 bg-turquoise/5 px-4 py-3 text-sm text-navy">
        {equivalentNotice || w.equivalentNotice}
      </div>

      <ul className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          const name = locale === "ar" ? cat.nameAr : cat.nameEn;
          const desc = (locale === "ar" ? cat.descriptionAr : cat.descriptionEn) ?? "";
          const paxText = t.upToPax.replace("{n}", String(cat.maxPassengers));
          const bagsText = t.bagsCapacity
            .replace("{l}", String(cat.maxLargeBags))
            .replace("{s}", String(cat.maxSmallBags));
          const total = Number(cat.price?.totalAmount ?? 0);
          const features = (locale === "ar" ? cat.featuresAr : cat.featuresEn) ?? [];
          const catNotice =
            (locale === "ar" ? cat.equivalentNoticeAr : cat.equivalentNoticeEn) ?? null;

          return (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => onSelect(cat)}
                aria-pressed={isSelected}
                className={`flex h-full w-full flex-col gap-4 rounded-2xl border-2 bg-white p-5 text-start transition-[transform,border-color,box-shadow] duration-200 ease-out active:scale-[0.985] ${
                  isSelected
                    ? "border-turquoise shadow-[0_8px_24px_-8px_rgba(16,183,190,0.35)] ring-2 ring-turquoise/20"
                    : "border-line shadow-[0_1px_3px_rgba(6,37,68,0.05)] hover:border-navy/40 hover:shadow-[0_6px_20px_-6px_rgba(6,37,68,0.12)]"
                }`}
              >
                <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-navy/5 text-navy/30">
                  {cat.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- external admin-managed vehicle photo
                    <img
                      src={cat.imageUrl}
                      alt={name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <CarIcon size={52} />
                  )}
                  {isSelected && (
                    <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-turquoise px-3 py-1 text-xs font-semibold text-navy shadow">
                      <CheckIcon size={14} />
                      {w.selectedBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-navy">{name}</h3>
                    {desc && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{desc}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-end">
                    <p dir="ltr" className="tabular text-xl font-bold text-navy">
                      {total.toLocaleString("en-EG")} {currency}
                    </p>
                  </div>
                </div>

                {/* Capacity */}
                <div className="flex flex-wrap gap-2 text-xs text-ink-muted">
                  <span className="tabular rounded-full bg-bg-light px-2.5 py-1 font-medium text-navy">
                    {paxText}
                  </span>
                  <span className="tabular rounded-full bg-bg-light px-2.5 py-1 font-medium text-navy">
                    {bagsText}
                  </span>
                </div>

                {/* Features */}
                {features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="rounded-md border border-line px-2 py-0.5 text-[11px] text-ink-muted"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                )}

                {/* Add-ons summary */}
                {cat.price?.addons && cat.price.addons.length > 0 && (
                  <div className="rounded-xl bg-bg-light px-3 py-2 text-xs text-ink-muted">
                    <span className="font-semibold text-navy">{w.includedAddons} </span>
                    {cat.price.addons
                      .map((a) =>
                        `${locale === "ar" ? a.labelAr : a.labelEn}${a.quantity > 1 ? ` ×${a.quantity}` : ""}`,
                      )
                      .join(" · ")}
                  </div>
                )}

                {catNotice && (
                  <p className="text-[11px] text-ink-muted">{catNotice}</p>
                )}

                <div className="mt-auto pt-2">
                  <span
                    className={`inline-flex w-full items-center justify-center rounded-btn py-2.5 text-sm font-semibold transition-colors ${
                      isSelected
                        ? "bg-navy text-white"
                        : "border border-navy/25 text-navy"
                    }`}
                  >
                    {isSelected ? w.selectedBadge : w.selectCategory}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="text-center text-xs text-ink-muted">{w.noHiddenFees}</p>
    </div>
  );
}
