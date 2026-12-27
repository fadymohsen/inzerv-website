"use client";

import { useEffect, useRef } from "react";

// Older mobile browsers lack CSS view timelines. Keep content visible until
// it approaches the viewport, then play the same entrance once.
export function HomeMotion() {
  const marker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root || !("IntersectionObserver" in window)) return;
    const targets = CSS.supports("animation-timeline: view()")
      ? ".choice-visual"
      : ".layer, .layer h2, .services-panel .group, .benefit-art, li, details, .story-dialogue > *, .trust-points button, .choice-visual";
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("home-arrived");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -56px" });
    root.querySelectorAll(targets)
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <div aria-hidden ref={marker} className="home-progress" />;
}
