import { PointerStage } from "@/components/PointerStage";
import { Vehicle } from "../limousine/Fleet";

export function ServiceScene() {
  return (
    <PointerStage className="service-scene">
      <svg viewBox="0 0 580 420" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="294" cy="210" r="198" stroke="#51dcd3" strokeOpacity=".22" />
        <circle cx="294" cy="210" r="166" fill="#0d5c70" stroke="#45e3d5" strokeOpacity=".35" />
        <circle cx="370" cy="156" r="85" fill="#ffcf8b" />
        <path d="M219 261 357 139l132 122" fill="#efad66" />
        <path d="m357 139 132 122h-94Z" fill="#bf7840" />
        <path d="M315 272 442 174l105 98" fill="#ffdb99" />
        <path d="m442 174 105 98h-81Z" fill="#d68e54" />
        <path d="M63 269h478l-40 41H97Z" fill="#09435b" />
        <path d="M257 106Q323 17 422 63" stroke="#8ff5e6" strokeWidth="3" strokeDasharray="5 10" />
        <g className="depth-b">
          <path className="services-flight" d="m394 84 38-15-51-27 17-6 73 18 50-20q20-7 26 0t-21 18l-46 17-36 55-16 4 15-51-50 13-24-15 11-4Z" fill="white" />
        </g>
        <g className="depth-a">
          <g className="services-paper">
            <rect x="76" y="88" width="179" height="233" rx="16" fill="#10b7be" transform="rotate(-18 165 204)" />
            <g transform="rotate(-8 190 194)">
              <rect x="99" y="72" width="183" height="240" rx="14" fill="#f6fcff" />
              <rect x="111" y="85" width="159" height="214" rx="7" stroke="#bdd8e1" strokeWidth="2" />
              <path d="M157 127l34-20 34 20zM159 155h64" fill="#062544" stroke="#062544" strokeWidth="5" />
              <path d="M169 134v13m15-13v13m15-13v13m15-13v13" stroke="#062544" strokeWidth="7" />
              <path d="M136 182h108m-108 18h108m-108 18h74" stroke="#aac8d8" strokeWidth="8" />
              <path d="M133 271q31-59 20-18t20 5l-1 11 21-5" stroke="#0e8293" strokeWidth="3" />
            </g>
            <g className="services-seal">
              <circle cx="247" cy="242" r="38" fill="#10b7be" stroke="#e8fffc" strokeWidth="5" />
              <path d="m230 242 12 12 22-25" stroke="#062544" strokeWidth="8" />
            </g>
          </g>
        </g>
      </svg>
      <Vehicle name="sedan" id="services-sedan-paint" />
    </PointerStage>
  );
}
