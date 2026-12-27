"use client";

import { useState } from "react";
import { buttonClass } from "@/components/Button";
import { Spinner } from "@/components/Icons";
import { Modal } from "@/components/Modal";
import type { Dict } from "@/dictionaries/en";
import { limousine } from "@/lib/api-client";

type Props = {
  open: boolean;
  bookingId: string;
  referenceNumber: string;
  cancelLabel: string;
  t: Dict["account"]["requests"]["limoDetail"];
  onClose: () => void;
  onSubmitted: (rating: number) => void;
};

export function RateTripModal({
  open,
  bookingId,
  referenceNumber,
  cancelLabel,
  t,
  onClose,
  onSubmitted,
}: Props) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (stars < 1) {
      setError(t.ratePickStar);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await limousine.rate(bookingId, stars, comment);
      onSubmitted(stars);
      onClose();
    } catch {
      setError(t.rateFailed);
    }
    setSubmitting(false);
  }

  return (
    <Modal open={open} onClose={() => !submitting && onClose()} label={t.rateTitle}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold text-navy">{t.rateTitle}</h2>
          <p dir="ltr" className="mt-1 text-start text-xs font-medium text-ink-muted">
            {referenceNumber}
          </p>
          <p className="mt-2 text-sm text-ink-muted">{t.rateSub}</p>
        </div>

        {/* 1-5 Star picker */}
        <div className="flex items-center justify-center gap-2 py-2" role="radiogroup" aria-label={t.rateTitle}>
          {[1, 2, 3, 4, 5].map((n) => {
            const active = (hover || stars) >= n;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={stars === n}
                aria-label={`${n} / 5`}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
                onClick={() => {
                  setStars(n);
                  setError("");
                }}
                className="flex size-11 items-center justify-center rounded-lg transition-transform duration-150 ease-out hover:scale-110 active:scale-90"
              >
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill={active ? "#F59E0B" : "none"}
                  stroke={active ? "#F59E0B" : "#CBD5E1"}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rate-comment" className="text-sm font-medium text-navy">
            {t.rateCommentLabel}
          </label>
          <textarea
            id="rate-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t.rateCommentPlaceholder}
            className="rounded-btn border border-line px-3.5 py-2.5 text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none"
          />
        </div>

        {error && <p className="text-sm font-medium text-error">{error}</p>}

        <div className="mt-2 flex flex-col gap-2">
          <button
            type="submit"
            disabled={submitting}
            className={buttonClass("primary", "w-full")}
          >
            {submitting ? (
              <>
                <Spinner size={16} />
                {t.rateSubmitting}
              </>
            ) : (
              t.rateSubmit
            )}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="min-h-11 rounded-btn text-sm font-medium text-ink-muted hover:text-navy"
          >
            {cancelLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
