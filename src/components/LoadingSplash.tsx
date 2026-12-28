"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./loading-splash.css";

export function LoadingSplash({ label }: { label: string }) {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");

  const icon = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!document.body.dataset.showSplash) return;
    const image = icon.current;
    let timer: number;
    const start = () => {
      timer = window.setTimeout(() => {
        setPhase("leaving");
        const hero = document.querySelector("#hero > .grid");
        if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // Start the hero under the fading splash and let it settle after unmount.
        hero.animate(
          [
            { opacity: 0, transform: "translateY(28px) scale(.945)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 980, delay: 140, fill: "backwards", easing: "cubic-bezier(.18,.78,.22,1)" },
        );
      }, 2000);
    };
    if (image?.complete) start();
    else {
      image?.addEventListener("load", start);
      image?.addEventListener("error", start);
    }
    return () => {
      window.clearTimeout(timer);
      image?.removeEventListener("load", start);
      image?.removeEventListener("error", start);
    };
  }, []);

  if (phase === "done") return null;
  return (
    <div
      className="loading-splash"
      data-phase={phase}
      role="status"
      onAnimationEnd={event => {
        if (event.animationName === "splash-out") setPhase("done");
      }}
    >
      <span className="sr-only">{label}</span>
      <div className="splash-mark">
        <Image ref={icon} src="/brand/app-icon.jpg" alt="" width={184} height={184} preload />
      </div>
    </div>
  );
}
