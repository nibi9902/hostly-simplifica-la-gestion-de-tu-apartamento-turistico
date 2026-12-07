/** El dibuix de dalt de la pàgina de l'IVA: un pis, l'etiqueta del 10 % i la factura. */
export default function Portada({ alt }: { alt: string }) {
  const blau = "hsl(221 83% 53%)";
  const fosc = "hsl(220 14% 11%)";
  return (
    <svg viewBox="0 0 480 360" role="img" aria-label={alt} className="w-full h-auto">
      {/* fons */}
      <ellipse cx="240" cy="190" rx="220" ry="150" fill="#eff6ff" />
      <ellipse cx="240" cy="318" rx="190" ry="10" fill="#dbeafe" />

      {/* arbre */}
      <rect x="62" y="262" width="6" height="52" rx="3" fill={fosc} />
      <circle cx="65" cy="246" r="26" fill="#bfdbfe" />
      <circle cx="52" cy="262" r="15" fill="#dbeafe" />

      {/* el pis */}
      <rect x="112" y="92" width="176" height="224" rx="16" fill="#fff" stroke={fosc} strokeWidth="3" />
      <rect x="100" y="80" width="200" height="22" rx="8" fill={fosc} />
      {[0, 1, 2].map((f) =>
        [0, 1, 2].map((c) => {
          const encesa = (f === 0 && c === 1) || (f === 1 && c === 2) || (f === 2 && c === 0);
          return (
            <g key={`${f}-${c}`}>
              <rect
                x={132 + c * 50} y={122 + f * 50} width="36" height="36" rx="7"
                fill={encesa ? blau : "#e2e8f0"}
              />
              <rect x={132 + c * 50} y={150 + f * 50 + 8} width="36" height="4" rx="2" fill={fosc} opacity={0.85} />
            </g>
          );
        }),
      )}
      {/* la porta */}
      <rect x="182" y="272" width="36" height="44" rx="8" fill={fosc} />
      <circle cx="210" cy="296" r="2.5" fill="#fff" />

      {/* l'etiqueta del 10 % */}
      <path d="M300 96 C 326 74, 342 70, 356 80" fill="none" stroke={fosc} strokeWidth="2.5" strokeLinecap="round" />
      <g transform="rotate(8 372 118)">
        <circle cx="372" cy="118" r="52" fill={blau} />
        <circle cx="372" cy="78" r="5" fill="#eff6ff" />
        <text x="372" y="132" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="38" fill="#fff" letterSpacing="-1.5">
          10 %
        </text>
      </g>

      {/* la factura */}
      <g transform="rotate(-6 356 250)">
        <rect x="306" y="186" width="104" height="132" rx="10" fill="#fff" stroke={fosc} strokeWidth="3" />
        <rect x="320" y="202" width="42" height="7" rx="3.5" fill={fosc} />
        <rect x="320" y="222" width="76" height="5" rx="2.5" fill="#cbd5e1" />
        <rect x="320" y="236" width="60" height="5" rx="2.5" fill="#cbd5e1" />
        <rect x="320" y="250" width="70" height="5" rx="2.5" fill="#cbd5e1" />
        <line x1="320" y1="270" x2="396" y2="270" stroke="#e2e8f0" strokeWidth="2" />
        <rect x="320" y="280" width="30" height="6" rx="3" fill={blau} />
        <rect x="366" y="280" width="30" height="6" rx="3" fill={blau} />
        <rect x="320" y="296" width="38" height="8" rx="4" fill={fosc} />
        <rect x="362" y="296" width="34" height="8" rx="4" fill={fosc} />
      </g>
      {/* el vist */}
      <circle cx="414" cy="300" r="17" fill="#16a34a" stroke="#eff6ff" strokeWidth="4" />
      <path d="M406 300 l6 6 l11 -12" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
