"use client";

import { buttonClass } from "@/components/Button";
import { ArrowIcon, Spinner } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { LimousineQuoteCategory, LimousineQuoteResponse } from "@/lib/types";

type Props = {
  visible: boolean;
  step: 1 | 2 | 3;
  loading: boolean;
  quote: LimousineQuoteResponse | null;
  selectedCategory: LimousineQuoteCategory | null;
  locale: Locale;
  t: Dict["limousine"]["wizard"];
  onPrimaryAction?: () => void;
  primaryLabel?: string;
  primaryDisabled?: boolean;
};

export function FloatingPriceCard({
  visible,
  step,
  loading,
  quote,
  selectedCategory,
  locale,
  t,
  onPrimaryAction,
  primaryLabel,
  primaryDisabled,
}: Props) {
  if (!visible) return null;

  const currency = locale === "ar" ? "ج.م" : "EGP";
  const exactTotal = selectedCategory ? Number(selectedCategory.price?.totalAmount ?? 0) : null;
  const fromPrice = quote?.fromPrice != null ? Number(quote.fromPrice) : null;
  const displayAmount = exactTotal ?? fromPrice;
  const isExact = exactTotal != null;

  const routeText =
    quote?.estimatedDistanceKm != null && quote?.estimatedDurationMin != null
      ? t.routeSummary
          .replace("{km}", String(Math.round(quote.estimatedDistanceKm)))
          .replace("{min}", String(Math.round(quote.estimatedDurationMin)))
      : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bar-enter fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 shadow-[0_-8px_30px_rgba(6,37,68,0.12)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-5 lg:px-8">
        <div className="min-w-0 flex flex-col">
          <div className="flex flex-wrap items-baseline gap-2">
            {loading ? (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted">
                <Spinner size={16} className="text-turquoise" />
                {t.estimating}
              </span>
            ) : displayAmount != null ? (
              <>
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  {isExact ? t.exactPriceLabel : t.fromPriceLabel}
                </span>
                <span dir="ltr" className="tabular tabular-nums text-2xl font-bold text-navy">
                  {displayAmount.toLocaleString("en-EG")} {currency}
                </span>
              </>
            ) : (
              <span className="text-sm font-medium text-ink-muted">
                {quote?.requiresManualReview ? t.manualReviewNote : t.noPriceYet}
              </span>
            )}
          </div>
          {routeText && !loading && (
            <span dir="ltr" className="tabular tabular-nums text-start text-xs text-ink-muted">
              {routeText}
            </span>
          )}
        </div>

        {onPrimaryAction && step < 3 && (
          <button
            type="button"
            disabled={primaryDisabled || loading}
            onClick={onPrimaryAction}
            className={buttonClass("primary", "min-h-12 w-full px-6 text-sm sm:w-auto")}
          >
            {primaryLabel ?? t.seeCategories}
            <ArrowIcon size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
