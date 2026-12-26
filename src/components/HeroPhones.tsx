export function HeroPhones({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Background orbit circle */}
      <circle cx="280" cy="260" r="218" stroke="#1E3A5F" strokeWidth="1" opacity="0.65" />

      {/* Left phone — rotated ‑13° around its centre */}
      <g transform="rotate(-13, 155, 285)" opacity="0.78">
        <rect x="78" y="135" width="154" height="300" rx="22" fill="#0A1830" stroke="#243B6A" strokeWidth="1.5" />
        {/* Clock circle */}
        <circle cx="155" cy="270" r="32" fill="none" stroke="#243B6A" strokeWidth="1.5" />
        <line x1="155" y1="270" x2="155" y2="252" stroke="#2D5090" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="155" y1="270" x2="168" y2="280" stroke="#2D5090" strokeWidth="1.5" strokeLinecap="round" />
        {/* Bar rows */}
        <rect x="98" y="318" width="90" height="7" rx="3.5" fill="#152947" />
        <rect x="98" y="333" width="68" height="7" rx="3.5" fill="#152947" />
        <rect x="98" y="348" width="80" height="7" rx="3.5" fill="#152947" />
      </g>

      {/* Right phone — rotated +13° around its centre */}
      <g transform="rotate(13, 405, 285)" opacity="0.78">
        <rect x="328" y="135" width="154" height="300" rx="22" fill="#0A1830" stroke="#243B6A" strokeWidth="1.5" />
        {/* Checkmark circle */}
        <circle cx="405" cy="270" r="32" fill="none" stroke="#243B6A" strokeWidth="1.5" />
        <polyline
          points="392,270 402,281 420,260"
          stroke="#00C5B8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bar rows */}
        <rect x="348" y="318" width="90" height="7" rx="3.5" fill="#152947" />
        <rect x="348" y="333" width="68" height="7" rx="3.5" fill="#152947" />
        <rect x="348" y="348" width="80" height="7" rx="3.5" fill="#152947" />
      </g>

      {/* Centre phone */}
      <rect x="192" y="80" width="176" height="360" rx="24" fill="#091526" stroke="#243B6A" strokeWidth="1.5" />

      {/* 2 × 2 app-grid icon */}
      <rect x="225" y="168" width="46" height="46" rx="10" stroke="#00C5B8" strokeWidth="2" />
      <rect x="281" y="168" width="46" height="46" rx="10" stroke="#00C5B8" strokeWidth="2" />
      <rect x="225" y="224" width="46" height="46" rx="10" stroke="#00C5B8" strokeWidth="2" />
      <rect x="281" y="224" width="46" height="46" rx="10" stroke="#00C5B8" strokeWidth="2" />

      {/* Arabic label */}
      <text
        x="280"
        y="303"
        textAnchor="middle"
        fill="white"
        fontSize="17"
        fontWeight="600"
        direction="rtl"
      >
        اختر خدمتك
      </text>

      {/* Three bar rows with turquoise dots */}
      <rect x="210" y="322" width="130" height="8" rx="4" fill="#152947" />
      <circle cx="334" cy="326" r="5" fill="#00C5B8" />

      <rect x="210" y="342" width="130" height="8" rx="4" fill="#152947" />
      <circle cx="334" cy="346" r="5" fill="#00C5B8" />

      <rect x="210" y="362" width="130" height="8" rx="4" fill="#152947" />
      <circle cx="334" cy="366" r="5" fill="#00C5B8" />

      {/* Accent dots */}
      <circle cx="80" cy="58" r="5.5" fill="#00C5B8" />
      <circle cx="490" cy="300" r="5.5" fill="#00C5B8" />
    </svg>
  );
}
