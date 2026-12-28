function Documents() {
  return (
    <>
      <g fill="#76cfc9" opacity=".52">
        <path d="M53 98 159 43l106 55zm10 7h191v10H63zm0 86h191v10H63zm-12 14h215v7H51z" />
        {[79, 119, 159, 199, 239].map(x => <rect key={x} x={x-10} y="118" width="20" height="70" rx="3" />)}
        <circle cx="159" cy="79" r="10" fill="white" />
      </g>
      <g className="choice-main">
        <rect x="209" y="44" width="155" height="184" rx="13" fill="#087c89" transform="rotate(-14 280 140)" />
        <g transform="rotate(8 300 134)">
          <rect x="231" y="25" width="155" height="198" rx="12" fill="white" stroke="#c6e1df" strokeWidth="2" />
          <rect x="242" y="36" width="133" height="176" rx="7" fill="none" stroke="#c6e1df" strokeWidth="2" />
          <path d="M291 56h34m-48 13h62" stroke="#062544" strokeWidth="6" />
          <path d="M259 95h99m-99 17h99m-99 17h66" stroke="#adced5" strokeWidth="7" />
          <path d="M259 185q24-63 18-20t16 6l-1 12 23-6" stroke="#147e96" strokeWidth="3" fill="none" />
        </g>
        <g className="choice-seal">
          <path d="m346 181-9 60 29-17 26 15 2-61" fill="#087c89" />
          <circle cx="368" cy="171" r="45" fill="#10b7be" stroke="#c7fff6" strokeWidth="4" />
          <circle cx="368" cy="171" r="35" fill="none" stroke="#075371" strokeWidth="2" strokeDasharray="2 5" />
          <path d="m350 170 13 13 23-26" fill="none" stroke="white" strokeWidth="8" />
        </g>
      </g>
    </>
  );
}

function Transport({ ride }: { ride: boolean }) {
  return (
    <>
      <circle cx="366" cy="102" r="76" fill="#ffcf91" />
      <path d="M0 165h78v-46h46v-13h56v26h43v-29h23v28h36v-15h89v14h40v-29h78v31h71v60H0Z" fill="#235575" />
      {!ride && <>
      <path d="M118 161l6-84h21l6 84m-35-86-9-22h55l-9 22Z" fill="#103550" />
      <path d="M113 59h43l-4 9h-35Z" fill="#76e2df" />
      <path d="M134 52V29" stroke="#c2fbff" strokeWidth="3" />
      <path className="choice-plane" d="m241 87 32-13-42-21 14-5 59 14 44-17q15-4 20 1t-16 15l-39 14-29 47-14 4 11-42-40 10-21-13 9-4Z" fill="white" />
      </>}
      <path d="M0 167h560v88H0z" fill="#062544" />
      <path d="M0 189h560" stroke="#487490" strokeWidth="3" strokeDasharray="38 21" />
      {ride && <g className="choice-main">
        <ellipse cx="279" cy="218" rx="197" ry="12" fill="#02182c" />
        <path d="M95 195l6-32 62-10 56-35q16-10 43-10h52q26 0 42 12l50 34 52 13 12 22-6 13H99Z" fill="url(#car-paint)" stroke="#94e0e8" strokeWidth="2" />
        <path d="m190 153 39-27q10-6 29-6h14v33zm96 0v-33h28q19 0 30 8l36 25Z" fill="#08263d" />
        <path d="M112 170h34m256 5h49" stroke="#cfffff" strokeWidth="7" />
        <path d="M105 170h21" stroke="#ff8762" strokeWidth="7" />
        <path d="M211 191h141m-106-25h16m72 0h16" stroke="#53829a" strokeWidth="4" />
        {[169,396].map(x => (
          <g key={x}>
            <circle cx={x} cy="198" r="29" fill="#031527" stroke="#4f7385" strokeWidth="2" />
            <circle cx={x} cy="198" r="18" fill="#a1c9d8" stroke="#345774" strokeWidth="5" />
            <circle cx={x} cy="198" r="8" fill="#13344f" />
          </g>
        ))}
      </g>}
    </>
  );
}

export function ServiceArtwork({ airport, ride = false }: { airport: boolean; ride?: boolean }) {
  return (
    <svg viewBox="0 0 560 255" className="choice-art" aria-hidden strokeLinecap="round" strokeLinejoin="round">
      {airport || ride ? (
        <>
          {ride && <defs>
            <linearGradient id="car-paint" x2="0" y2="1">
              <stop stopColor="#c5eef6" /><stop offset=".46" stopColor="#567c93" />
              <stop offset=".56" stopColor="#1d4766" /><stop offset="1" stopColor="#02182c" />
            </linearGradient>
          </defs>}
          <Transport ride={ride} />
        </>
      ) : <Documents />}
    </svg>
  );
}
