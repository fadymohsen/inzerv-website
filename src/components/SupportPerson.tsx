export function SupportPerson({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id="support-person-clip">
          <circle cx="150" cy="150" r="148" />
        </clipPath>
      </defs>

      <g clipPath="url(#support-person-clip)">
        {/* Background */}
        <rect width="300" height="300" fill="#E6EDF8" />

        {/* Wall (upper area) */}
        <rect x="0" y="0" width="300" height="218" fill="#CDD9EE" />

        {/* Shelf */}
        <rect x="174" y="48" width="108" height="6" rx="3" fill="white" opacity="0.28" />

        {/* Books on shelf */}
        <rect x="232" y="24" width="14" height="26" rx="2" fill="#0C2248" />
        <rect x="248" y="27" width="12" height="23" rx="2" fill="#1A4070" />
        <rect x="262" y="30" width="10" height="20" rx="2" fill="#0C2248" />

        {/* Desk surface */}
        <rect x="0" y="224" width="300" height="10" rx="2" fill="#D4A060" />
        {/* Desk body */}
        <rect x="0" y="234" width="300" height="66" fill="#B88040" />

        {/* Plant (left) */}
        <rect x="22" y="170" width="5" height="56" rx="2.5" fill="#5A8A5A" />
        {/* Pot */}
        <path d="M 10 228 L 14 212 L 36 212 L 40 228 Z" fill="#C07840" />
        {/* Leaves */}
        <ellipse cx="24" cy="157" rx="24" ry="16" fill="#4A8A4A" transform="rotate(-18 24 157)" />
        <ellipse cx="22" cy="142" rx="20" ry="13" fill="#5A9A5A" transform="rotate(12 22 142)" />
        <path d="M 24 178 Q 2 152 8 118" stroke="#4A8A4A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="7" cy="112" rx="17" ry="11" fill="#4A8A4A" transform="rotate(28 7 112)" />

        {/* Lamp (right) */}
        <rect x="264" y="150" width="5" height="76" rx="2.5" fill="#9A8070" />
        <path d="M 248 140 Q 264 130 266 150" stroke="#9A8070" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="246" cy="136" rx="20" ry="11" fill="#C8A848" />
        <circle cx="246" cy="150" r="38" fill="#FFE880" opacity="0.14" />

        {/* ── Character ── */}

        {/* Back hair (behind body) */}
        <path d="M 96 128 Q 80 186 84 250 Q 98 268 116 256 Q 106 216 110 172 Q 100 148 96 128 Z" fill="#180C06" />
        <path d="M 204 128 Q 220 186 216 250 Q 202 268 184 256 Q 194 216 190 172 Q 200 148 204 128 Z" fill="#180C06" />

        {/* Body – navy blazer */}
        <path d="M 50 300 Q 65 250 92 230 Q 118 218 150 217 Q 182 218 208 230 Q 235 250 250 300 Z" fill="#0D1B33" />

        {/* White shirt / collar */}
        <path d="M 137 196 L 150 222 L 163 196 Q 156 193 150 192 Q 144 193 137 196 Z" fill="#F2F2F2" />

        {/* Blazer lapel shadow */}
        <path d="M 103 256 Q 124 218 150 222 L 122 244 Z" fill="#08111F" />
        <path d="M 197 256 Q 176 218 150 222 L 178 244 Z" fill="#08111F" />

        {/* Neck */}
        <rect x="141" y="188" width="18" height="18" rx="7" fill="#CF8558" />

        {/* Head */}
        <circle cx="150" cy="136" r="55" fill="#CF8558" />

        {/* Ears */}
        <ellipse cx="95" cy="139" rx="8" ry="11" fill="#CF8558" />
        <ellipse cx="205" cy="139" rx="8" ry="11" fill="#CF8558" />

        {/* Front / top hair */}
        <path d="M 95 126 Q 97 68 150 63 Q 203 68 205 126 Q 192 83 150 80 Q 108 83 95 126 Z" fill="#180C06" />

        {/* Hair over ears */}
        <path d="M 96 126 Q 89 148 93 167" stroke="#180C06" strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M 204 126 Q 211 148 207 167" stroke="#180C06" strokeWidth="13" fill="none" strokeLinecap="round" />

        {/* Wavy hair detail */}
        <path d="M 94 157 Q 85 184 88 220" stroke="#250E07" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.55" />
        <path d="M 206 157 Q 215 184 212 220" stroke="#250E07" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.55" />

        {/* Eyebrows */}
        <path d="M 122 118 Q 132 112 143 116" stroke="#180C06" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 157 116 Q 168 112 178 118" stroke="#180C06" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Eye whites */}
        <ellipse cx="132" cy="132" rx="10" ry="11" fill="white" />
        <ellipse cx="168" cy="132" rx="10" ry="11" fill="white" />

        {/* Pupils + iris */}
        <circle cx="133" cy="133" r="7.5" fill="#180C06" />
        <circle cx="169" cy="133" r="7.5" fill="#180C06" />
        <circle cx="133" cy="133" r="4.5" fill="#3A2510" />
        <circle cx="169" cy="133" r="4.5" fill="#3A2510" />

        {/* Eye shine */}
        <circle cx="135.5" cy="130.5" r="2.2" fill="white" opacity="0.85" />
        <circle cx="171.5" cy="130.5" r="2.2" fill="white" opacity="0.85" />

        {/* Lashes */}
        <path d="M 122 123 Q 132 116 142 120" stroke="#180C06" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 158 120 Q 168 116 178 123" stroke="#180C06" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Nose */}
        <path d="M 149 142 Q 146 157 146 162" stroke="#B86840" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d="M 151 142 Q 154 157 154 162" stroke="#B86840" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
        <circle cx="145" cy="162" r="3" fill="#B86840" opacity="0.28" />
        <circle cx="155" cy="162" r="3" fill="#B86840" opacity="0.28" />

        {/* Lips */}
        <path d="M 139 169 Q 145 164 150 166 Q 155 164 161 169 Q 155 162 150 162 Q 145 162 139 169 Z" fill="#B53D32" />
        <path d="M 139 169 Q 150 180 161 169 Q 155 174 150 175 Q 145 174 139 169 Z" fill="#CF5040" />
        <path d="M 139 169 Q 150 172 161 169" stroke="#A03028" strokeWidth="1" fill="none" />

        {/* Blush */}
        <circle cx="116" cy="151" r="14" fill="#E07060" opacity="0.11" />
        <circle cx="184" cy="151" r="14" fill="#E07060" opacity="0.11" />

        {/* Hands on desk */}
        <path d="M 76 232 Q 86 224 102 227 Q 113 230 113 240 Q 95 242 76 240 Z" fill="#CF8558" />
        <path d="M 224 232 Q 214 224 198 227 Q 187 230 187 240 Q 205 242 224 240 Z" fill="#CF8558" />
      </g>

      {/* Circle border */}
      <circle cx="150" cy="150" r="148" stroke="#C5D5EC" strokeWidth="3" fill="none" />
    </svg>
  );
}
