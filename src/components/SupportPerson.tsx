export function SupportPerson({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Headset band */}
      <path d="M 48 86 Q 100 24 152 86" stroke="#00C5B8" strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* Left ear cup */}
      <rect x="34" y="78" width="20" height="32" rx="8" fill="#00C5B8" />
      {/* Right ear cup */}
      <rect x="146" y="78" width="20" height="32" rx="8" fill="#00C5B8" />

      {/* Head */}
      <circle cx="100" cy="97" r="52" fill="#152947" />
      {/* Face tone */}
      <circle cx="100" cy="97" r="43" fill="#1E3A60" />

      {/* Eyes */}
      <ellipse cx="85" cy="90" rx="6.5" ry="7.5" fill="#091526" />
      <ellipse cx="115" cy="90" rx="6.5" ry="7.5" fill="#091526" />
      {/* Eye shine */}
      <circle cx="87.5" cy="88" r="2.2" fill="white" opacity="0.45" />
      <circle cx="117.5" cy="88" r="2.2" fill="white" opacity="0.45" />

      {/* Smile */}
      <path d="M 85 110 Q 100 124 115 110" stroke="#00C5B8" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* Mic boom from left cup */}
      <path d="M 34 104 Q 20 136 56 144" stroke="#00C5B8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="58" cy="146" r="6" fill="#00C5B8" />

      {/* Neck */}
      <rect x="93" y="145" width="14" height="22" rx="6" fill="#152947" />

      {/* Shoulders / body */}
      <path
        d="M 20 172 Q 20 162 46 158 L 100 152 L 154 158 Q 180 162 180 172 L 180 230 L 20 230 Z"
        fill="#0D1B33"
      />

      {/* Collar V */}
      <path d="M 88 158 L 100 172 L 112 158" stroke="#1E3A5F" strokeWidth="2" fill="none" />

      {/* Name badge */}
      <rect x="82" y="192" width="36" height="24" rx="5" fill="#1E3A5F" />
      <line x1="89" y1="202" x2="111" y2="202" stroke="#00C5B8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="89" y1="209" x2="107" y2="209" stroke="#2D5080" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
