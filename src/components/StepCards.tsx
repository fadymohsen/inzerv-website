"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "./Button";
import { ArrowIcon, CheckIcon, ClipboardListIcon, DocumentIcon, MapPinIcon } from "./Icons";
import type { Locale } from "@/lib/i18n";

const icons = [DocumentIcon, ClipboardListIcon, MapPinIcon, CheckIcon];

export function StepCards({ lang, copy, steps }: {
  lang: Locale;
  copy: { title: string; tagline: string; cta: string };
  steps: readonly { title: string; text: string }[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const [active, setActive] = useState(0);
  const direction = lang === "ar" ? 1 : -1;
  const last = steps.length - 1;

  useEffect(() => {
    const host = root.current!;
    const box = panel.current!;
    const row = track.current!;
    const media = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let stride = 0;
    let top = 0;
    let travel = 0;
    let current = -1;
    function update() {
      frame = 0;
      if (!travel) return;
      const progress = Math.min(1, Math.max(0, (top - host.getBoundingClientRect().top) / travel));
      const position = progress * last;
      // Keep each card centered through small scroll movements in either direction.
      const hold = 0.08;
      const fraction = Math.min(1, Math.max(0, ((position % 1) - hold) / (1 - 2 * hold)));
      const eased = Math.floor(position) + fraction * fraction * (3 - 2 * fraction);
      row.style.transform = `translate3d(${direction * stride * eased}px,0,0)`;
      if (current !== Math.round(position)) {
        current = Math.round(position);
        setActive(current);
      }
    }
    function measure() {
      cancelAnimationFrame(frame);
      frame = 0;
      host.classList.toggle("steps-enabled", media.matches);
      const height = box.offsetHeight;
      const room = window.innerHeight - height;
      const enabled = media.matches && room >= 148;
      host.classList.toggle("steps-enabled", enabled);
      travel = enabled ? Math.round(Math.min(900, window.innerHeight * 0.9)) * last : 0;
      top = Math.max(78, Math.round(room / 2));
      host.style.setProperty("--step-top", top + "px");
      host.style.setProperty("--step-travel", travel + "px");
      if (!enabled) {
        row.style.transform = "";
        return;
      }
      stride = Math.abs((row.children[1] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft);
      update();
    }
    function requestUpdate() {
      if (!frame && travel) frame = requestAnimationFrame(update);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", measure);
    media.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", measure);
      media.removeEventListener("change", measure);
    };
  }, [direction, last]);

  function goTo(index: number) {
    const host = root.current!;
    if (!host.classList.contains("steps-enabled")) return;
    const start = window.scrollY + host.getBoundingClientRect().top - parseFloat(getComputedStyle(panel.current!).top);
    const distance = host.offsetHeight - panel.current!.offsetHeight;
    window.scrollTo({ top: start + distance * Math.max(0, Math.min(last, index)) / last, behavior: "smooth" });
  }

  return (
    <div ref={root} className="step-journey">
      <div ref={panel} className="step-panel">
        <p className="text-center text-sm font-semibold text-[#06737b]">{copy.title}</p>
        <h2 className="mx-auto mt-2 text-balance text-center text-[clamp(1.55rem,4vw,3rem)] font-semibold leading-tight">{copy.tagline}</h2>
        <div className="step-window"
          onTouchStart={e => {
            const point = e.touches[0];
            touch.current = [point.clientX, point.clientY];
          }}
          onTouchEnd={e => {
            if (!touch.current) return;
            const point = e.changedTouches[0];
            const dx = point.clientX - touch.current[0];
            const dy = point.clientY - touch.current[1];
            touch.current = null;
            if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.4)) goTo(active + Math.sign(dx) * direction);
          }}>
          <ol ref={track} className="step-track">
            {steps.map((step, i) => {
              const Icon = icons[i];
              return (
                <li key={step.title} className="step-card" data-current={active === i}>
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-turquoise text-navy"><Icon size={26} /></span>
                    <span className="step-number">{String(i+1).padStart(2,"0")}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="step-controls">
          {steps.map((step, i) => (
            <button key={step.title} type="button" aria-label={step.title} aria-current={active === i ? "step" : undefined} onClick={() => goTo(i)} />
          ))}
        </div>
        <ButtonLink href={`/${lang}/services`} variant="navy" className="mx-auto mt-3">
          {copy.cta}<ArrowIcon size={18} className="rtl:-scale-x-100" />
        </ButtonLink>
      </div>
    </div>
  );
}
