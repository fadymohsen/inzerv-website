const bodies = {
  sedan: ["M30 148l6-38 68-12 71-41q12-7 42-7h88q24 0 43 14l52 34 70 14q18 4 20 18l3 28-18 9H42Z", "M133 97l53-31 54-2v33zm121 0V64h46q22 0 34 9l36 24Z"],
  suv: ["M30 150l6-66 20-49 212-3q35 0 56 16l63 44 88 13 16 20v37l-458 3Z", "M60 84l10-37h82v40zm105 3V47h78v42zm92 2V47h20q19 0 37 13l40 30Z"],
  van: ["M25 164V45q0-28 23-28h275q36 0 49 19l45 64 49 10q22 5 22 31v23Z", "M42 88V35h77v53zm88 0V35h78v53zm89 0V35h78v53zm94 0V35h29q14 0 22 14l28 42Z"],
};

export function Vehicle({ name, id }: { name: string; id: string }) {
  const kind = /\b(?:van|sprinter|mini\s?bus|bus)\b/i.test(name) ? "van" : /suv/i.test(name) ? "suv" : "sedan";
  const premium = /business|premium|luxury/i.test(name);
  const [body, windows] = bodies[kind];
  const paint = premium ? ["#638398","#122c45","#41617b","#07192b"] : ["#ffffff","#afc4d5","#f5ffff","#7b98ae"];
  return (
    <svg aria-hidden viewBox="0 0 520 208" className="ride-car" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          {paint.map((color,i) => <stop key={i} offset={[0,.53,.56,1][i]} stopColor={color} />)}
        </linearGradient>
      </defs>
      <ellipse cx="258" cy="184" rx="238" ry="10" fill="#031528" opacity=".23" />
      <path d={body} fill={`url(#${id})`} stroke="#8facbd" strokeWidth="2"/>
      <path d={windows} fill="#0b263d" stroke="#91abba" strokeWidth="2"/>
      <path d="M153 152h206M46 152h28m372 0h38" stroke="#152f48" strokeWidth="5"/>
      <path d="M150 143h215m68-29 49 8M170 110h20m84 0h20" stroke="#dbf4fa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M433 114l47 6 4 8-38-4Z" fill="white"/>
      <path d="M34 112h34l-12 10H33Z" fill="#ff765d"/>
      {[111,405].map(x => (
        <g key={x} transform={`translate(${x} 153)`}>
          <circle r="40" fill="#091826" stroke="#405569" strokeWidth="2"/>
          <circle r="27" fill="#435c73" stroke="#c3d7e1" strokeWidth="3"/>
          {Array.from({length:10},(_,i)=><path key={i} d="M-2 0 0-26 5-25 3 0" fill="#cbdae5" transform={`rotate(${36*i})`} />)}
          <circle r="9" fill="#19334c" stroke="#b4cbd6" strokeWidth="3"/>
        </g>
      ))}
    </svg>
  );
}

export function AirportScene() {
  return (
    <div className="ride-scene" aria-hidden>
      <svg viewBox="0 0 600 380" className="w-full">
        <circle cx="319" cy="188" r="175" fill="#106078" />
        <circle cx="319" cy="188" r="187" stroke="#49dad7" opacity=".4" fill="none"/>
        <circle cx="377" cy="136" r="88" fill="#ffcb8a" />
        <path d="M16 252H90v-52h33v-15h62v36h54v-29h48v29h55v-33h24v12h49v-36h44v35h47v23h53v30Z" fill="#0c405f"/>
        <path d="M146 246l8-122h26l9 122M146 120l-12-33h67l-12 33Z" fill="#092440" />
        <path d="M144 97h47l-5 13h-37Z" fill="#58d5db"/>
        <path d="M167 86V54" stroke="#a9f2f4" strokeWidth="3"/>
        <circle cx="167" cy="53" r="4" fill="#ff9673"/>
        <path d="M49 247h498" stroke="#86f6ec" strokeWidth="3" strokeDasharray="5 12"/>
        <path className="ride-flight" d="m253 114 41-17-58-28 18-7 82 20 59-23q22-8 30 0t-24 20l-52 19-41 62-19 5 17-57-54 14-28-17 12-5Z" fill="white"/>
        <path d="M0 255h600v125H0z" fill="#062544"/>
        <ellipse cx="300" cy="345" rx="278" ry="18" fill="#031a30"/>
      </svg>
      <Vehicle id="hero-paint" name="Business sedan" />
    </div>
  );
}
