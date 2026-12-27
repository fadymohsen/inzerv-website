import { PointerStage } from "@/components/PointerStage";

export function AboutScene() {
  return (
    <PointerStage className="about-scene">
      <svg viewBox="0 0 600 440" aria-hidden fill="none" strokeLinejoin="round" strokeLinecap="round">
        <defs>
          <linearGradient id="postcard-sky" x2="0" y2="1">
            <stop stopColor="#5adbd8" /><stop offset=".72" stopColor="#ffe4ae" />
          </linearGradient>
          <linearGradient id="postcard-river" x2="0" y2="1">
            <stop stopColor="#099ca9" /><stop offset="1" stopColor="#094460" />
          </linearGradient>
        </defs>
        <circle cx="302" cy="218" r="211" stroke="#43dfd9" opacity=".26" />
        <circle cx="302" cy="218" r="175" stroke="#43dfd9" opacity=".35" />
        <g className="depth-a">
          <rect x="74" y="81" width="444" height="287" rx="18" transform="rotate(8 296 224)" fill="#14b9bd" />
        </g>
        <g className="tilt">
          <g transform="rotate(-6 300 220)">
            <rect x="65" y="71" width="464" height="302" rx="16" fill="#fffdf3" />
            <path d="M81 87h432v267H81Z" fill="url(#postcard-sky)" />
            <circle cx="196" cy="171" r="58" fill="#fff5c7" />
            <path d="M99 136h51m-21 10h41m202-28h56" stroke="#fff" opacity=".8" strokeWidth="4" />
            <path d="M135 265 239 179l91 86Z" fill="#df9755" />
            <path d="m239 179 91 86h-65Z" fill="#a65a3b" />
            <path d="M81 249 162 161l116 109H81Z" fill="#ffca77" />
            <path d="m162 161 116 109h-86Z" fill="#c57540" />
            <path d="M230 269v-27h24v-19h26v19h34v-39h26v15h21v-28h26v51h19v-13h56v-30h26v18h25v53Z" fill="#4e8791" />
            <g fill="#0a3855">
              <path d="M296 262q14-74 0-102h28q-14 38 0 102Zm-2-105-7-17h46l-7 17Zm2-20 6-6h16l6 6Z" />
              <path d="M310 135v-24" stroke="#0a3855" strokeWidth="3" />
              <path d="M294 146h30" stroke="#60d7d1" strokeWidth="4" strokeDasharray="3 3" />
              <path d="M363 262v-42h8v-37l5-16 5 16v37h8q0-20 23-33 23 13 23 33h8v-37l5-16 5 16v37h8v42Z" />
              <path d="M81 257q63-21 146-3t137-3 149-8v46H81Z" />
            </g>
            <path d="M81 268h432v86H81Z" fill="url(#postcard-river)" />
            <path d="M95 282h96m17 0h46m-88 15h54m108-11h141m-86 14h58m-287 33h113m57-13h74" stroke="#7fe4df" strokeWidth="3" opacity=".65" />
            <g className="about-boat">
              <path d="M231 317h99l-16 12h-69Z" fill="#032844" />
              <path d="m292 310-59-10 59-85Z" fill="white" />
              <path d="m297 310 25-7-25-54Z" fill="#ffdc92" />
            </g>
          </g>
        </g>
        <g className="depth-b">
          <path d="M344 91Q394 28 482 61" stroke="#fff" strokeWidth="3" strokeDasharray="4 9" />
          <path className="about-plane" d="m461 71 33-13-42-22 15-5 58 14 42-16q17-6 21 1t-18 15l-43 15-28 46-14 4 13-42-38 10-21-13 9-4Z" fill="#fff"/>
        </g>
        <g className="about-stamp">
          <circle cx="497" cy="322" r="53" fill="#062544" stroke="#66e6dd" strokeWidth="4" />
          <circle cx="497" cy="322" r="44" stroke="#66e6dd" strokeDasharray="2 5" strokeWidth="3" />
          <path d="m474 322 16 16 30-34" stroke="#66e6dd" strokeWidth="9" />
        </g>
      </svg>
    </PointerStage>
  );
}
