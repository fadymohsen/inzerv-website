"use client";

import { useEffect, useRef, useState } from "react";
import { PointerStage } from "./PointerStage";
import { Rings } from "./Rings";

function Paper() {
  return (
    <g>
      <rect x="160" y="52" width="240" height="302" rx="18" fill="url(#paper)" stroke="white" strokeWidth="3" />
      <rect x="176" y="68" width="208" height="270" rx="9" fill="none" stroke="#a1c6d8" strokeWidth="2" />
      <path d="M254 112h52m-67 16h82" stroke="#123d5f" strokeWidth="8" />
      <path d="M207 166h146m-146 23h146m-146 23h107" stroke="#95b5ca" strokeWidth="9" />
      <path d="M201 297q35-71 25-17t23 3l-3 13 29-7" stroke="#147e96" strokeWidth="4" fill="none" />
    </g>
  );
}

function Artwork({ active }: { active: number }) {
  return (
    <svg viewBox="0 0 560 440" aria-hidden className="story-art w-full overflow-visible" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="paper" x2=".35" y2="1">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#c2dfed" />
        </linearGradient>
        <linearGradient id="aqua" x2=".5" y2="1">
          <stop stopColor="#94fff0" /><stop offset=".45" stopColor="#20d2cd" /><stop offset="1" stopColor="#01839d" />
        </linearGradient>
        <linearGradient id="deepSea" x2=".7" y2="1">
          <stop stopColor="#1788a6" /><stop offset="1" stopColor="#062544" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((stage) => (
        <g key={stage} className={stage === active ? "scene is-current" : "scene"}>
          {stage === 0 && (
            <g transform="rotate(-7 280 220)">
              <path d="M105 335V120q0-24 24-24h95l34 32h154q24 0 24 24v183z" fill="url(#deepSea)" stroke="#61e9ea" strokeWidth="3" />
              <g className="story-pop">
                <g transform="translate(50 10) rotate(15 280 250) scale(.95)"><Paper /></g>
                <g transform="rotate(-6 280 240)"><Paper /></g>
              </g>
              <path d="M104 344 80 200q-3-22 19-22h148l28 26h185q20 0 15 22l-32 123q-5 20-26 20H132q-25 0-28-25Z" fill="url(#aqua)" stroke="#87fff4" strokeWidth="3" />
              <g fill="#054363" transform="translate(241 246) skewX(-6)">
                {[0,1,2,3].map(i => <rect key={i} x={i%2*42} y={Math.floor(i/2)*42} width="33" height="33" rx="9" />)}
              </g>
              <g className="story-badge">
                <circle cx="437" cy="130" r="50" fill="url(#paper)" />
                <path d="M416 130h42m-21-21v42" stroke="#086783" strokeWidth="10" />
              </g>
            </g>
          )}
          {stage === 1 && (
            <>
              <g transform="rotate(-13 275 210) translate(-33 9)"><Paper /></g>
              <g transform="rotate(7 280 210) translate(12 0)"><Paper /></g>
              <g className="story-badge">
                <path d="m335 285-25 104 42-20 22 31 28-103" fill="#087e98" />
                <circle cx="366" cy="276" r="64" fill="url(#aqua)" stroke="#bbfff6" strokeWidth="4" />
                <circle cx="366" cy="276" r="51" fill="none" stroke="#075371" strokeDasharray="2 6" strokeWidth="4" />
                <path className="story-draw" pathLength="1" d="m339 275 19 19 35-39" fill="none" stroke="#062544" strokeWidth="12" />
              </g>
            </>
          )}
          {stage === 2 && (
            <>
              <path d="m52 320 63-194 121 41 126-42 100 41 47 193-147-39-133 50Z" fill="url(#paper)" stroke="white" strokeWidth="4" />
              <path d="m236 167-7 203 133-50V125Z" fill="#a1cbdc" />
              <path d="m92 205 139 53 130-42 118 37M177 149l-35 194m151-193v196m119-199 27 193" stroke="white" strokeWidth="8" fill="none" opacity=".65" />
              <path className="story-draw" pathLength="1" d="M133 270q75-95 122-10t134-32" stroke="#00788c" strokeWidth="10" fill="none" />
              <circle cx="133" cy="270" r="16" fill="#062544" stroke="white" strokeWidth="5" />
              <g className="story-badge">
                <path d="M389 230s-78-74-78-126a78 78 0 0 1 156 0q0 52-78 126Z" fill="url(#aqua)" stroke="#7ffff1" strokeWidth="3" />
                <circle cx="389" cy="104" r="32" fill="#062544" />
              </g>
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

export function ServiceStory({ stages, pause, play }: {
  stages: readonly { name: string; caption: string }[];
  pause: string;
  play: string;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const art = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = art.current;
    if (!element) return;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <PointerStage className="hero-stage relative isolate flex w-full max-w-xl flex-col items-center justify-self-center">
      <div aria-hidden className="pointer-events-none absolute top-[41%] -z-10 aspect-square w-[150%] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#10b7be55,transparent_66%)]">
        <Rings className="depth-a hero-rings w-full" />
      </div>
      <div ref={art} className="tilt w-full">
        <Artwork active={active} />
      </div>
      <div className="relative flex max-w-full items-center rounded-full border border-white/20 bg-navy-deep/80 p-1">
        {stages.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={active === i} onClick={() => setActive(i)}
            className="relative min-h-11 cursor-pointer overflow-hidden rounded-full px-2 text-xs font-semibold transition-colors hover:bg-white/10 aria-pressed:bg-turquoise aria-pressed:text-navy min-[370px]:px-3 min-[370px]:text-sm sm:px-6">
            {name}
            {active === i && (
              <span
                aria-hidden
                className="story-clock"
                style={{ animationPlayState: visible && !paused ? "running" : "paused" }}
                onAnimationEnd={(event) => {
                  if (event.animationName === "story-countdown") setActive((i + 1) % stages.length);
                }}
              />
            )}
          </button>
        ))}
        <button type="button" aria-label={paused ? play : pause} onClick={() => setPaused(!paused)}
          className="sr-only focus-visible:not-sr-only focus-visible:grid focus-visible:size-11 focus-visible:place-items-center focus-visible:rounded-full motion-reduce:hidden">
          <svg aria-hidden viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
            <path d={paused ? "M5 3v14l12-7z" : "M4 3h4v14H4zm8 0h4v14h-4z"} />
          </svg>
        </button>
      </div>
      <p className="relative mt-3 xl:min-h-10 text-center text-sm text-white/85">
        <span key={active} className="story-enter inline-block">{stages[active].caption}</span>
      </p>
    </PointerStage>
  );
}
