import { HeroWords } from "./Motion";
import { Rings } from "./Rings";

export function PageHero({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="hero-rings pointer-events-none absolute -end-[14rem] top-1/2 hidden w-[56rem] -translate-y-1/2 lg:block"><Rings className="w-full" /></div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-4 px-5 pt-12 lg:gap-10 lg:grid-cols-[1.35fr_1fr] lg:px-8 lg:pt-28">
        <div className="lg:pb-28">
          <h1 className="max-w-[16ch] text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.05] tracking-[-0.035em] rtl:leading-[1.25]">
            <HeroWords text={title} />
          </h1>
          <p className="fade-up mt-7 max-w-[50ch] text-xl leading-relaxed text-white/80" style={{ ["--d" as string]: "500ms" } as React.CSSProperties}>{sub}</p>
          {children}
        </div>
        <svg aria-hidden="true" viewBox="0 0 480 370" className="mx-auto w-full max-w-xs drop-shadow-2xl sm:max-w-sm lg:mb-16 lg:max-w-lg">
          <defs>
            <linearGradient id="folder-front" x2=".3" y2="1">
              <stop stopColor="#64efe2" />
              <stop offset="1" stopColor="#009fae" />
            </linearGradient>
          </defs>
          <path fill="#047c8d" stroke="#31cad0" strokeWidth="2" d="M80 303 60 105Q58 84 78 84h100l32 30h173q20 0 18 20l-14 169Z" />
          <g className="folder-papers">
            <rect x="107" y="70" width="177" height="213" rx="13" fill="#aedfe4" transform="rotate(-13 195 176)" />
            <g transform="rotate(8 262 154)">
              <rect x="165" y="34" width="194" height="251" rx="13" fill="white" />
              <rect x="177" y="46" width="170" height="227" rx="6" fill="none" stroke="#c4e5e9" strokeWidth="2" />
              <path d="M237 82 262 66l25 16ZM239 106h46m-39-18v12m11-12v12m11-12v12m11-12v12" stroke="#086779" fill="#086779" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M204 129h116m-116 17h116m-116 17h76" stroke="#a3c9d3" strokeWidth="7" strokeLinecap="round" />
            </g>
          </g>
          <path fill="url(#folder-front)" stroke="#87fff3" strokeWidth="2" d="M79 294 59 186q-3-18 16-18h104q10 0 18 8l20 16h178q17 0 14 18l-20 90q-3 17-22 17H104q-21 0-25-23Z" />
          <path d="M114 222h68m-64 16h39" stroke="white" strokeOpacity=".75" strokeLinecap="round" strokeWidth="8" />
          <g className="folder-seal">
            <path d="m320 279-13 61 27-13 21 17 11-60" fill="#ffbe62" />
            <circle cx="347" cy="260" r="48" fill="#093658" stroke="white" strokeWidth="5" />
            <circle cx="347" cy="260" r="37" stroke="#59dfd6" strokeDasharray="2 5" strokeWidth="3" fill="none" />
            <path d="m328 260 13 13 25-27" stroke="#66f6df" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </section>
  );
}
