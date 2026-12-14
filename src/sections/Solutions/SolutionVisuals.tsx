/** Lightweight animated SVG illustrations — one distinct visual per solution area. */
const C = { navy: '#252044', copper: '#D99450', light: '#EDB579', line: '#DEDDE6', ok: '#3F8F6B', warn: '#C7791F' }

function Monitoring() {
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => {
        const x = 40 + (i % 6) * 48
        const y = 40 + Math.floor(i / 6) * 48
        const warn = i === 7 || i === 17
        return (
          <g key={i}>
            <rect x={x - 14} y={y - 14} width="28" height="28" rx="8" fill="#fff" stroke={C.line} />
            <circle cx={x} cy={y} r="5" fill={warn ? C.warn : i === 12 ? C.copper : C.ok}>
              {warn && <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite" />}
            </circle>
          </g>
        )
      })}
    </svg>
  )
}

function Infrastructure() {
  const nodes = [[160, 120], [60, 60], [260, 60], [60, 190], [260, 190], [160, 30], [160, 215]]
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      {nodes.slice(1).map(([x, y], i) => (
        <g key={i}>
          <line x1="160" y1="120" x2={x} y2={y} stroke={C.line} strokeWidth="2" />
          <line x1="160" y1="120" x2={x} y2={y} stroke={C.copper} strokeWidth="2.5" strokeDasharray="6 40" style={{ animation: `ribbon-flow ${3 + i * 0.4}s linear infinite` }} />
          <rect x={x - 12} y={y - 12} width="24" height="24" rx="7" fill="#fff" stroke={C.navy} strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="160" cy="120" r="22" fill={C.navy} />
      <circle cx="160" cy="120" r="30" fill="none" stroke={C.copper} strokeWidth="1.5">
        <animate attributeName="r" values="26;44;26" dur="3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0;0.9" dur="3s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

function Incidents() {
  const steps = [C.warn, C.copper, C.navy, C.ok]
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      <line x1="40" y1="120" x2="280" y2="120" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
      <line x1="40" y1="120" x2="280" y2="120" stroke={C.copper} strokeWidth="3" strokeLinecap="round" strokeDasharray="240" strokeDashoffset="240">
        <animate attributeName="stroke-dashoffset" values="240;0;0" keyTimes="0;0.7;1" dur="4s" repeatCount="indefinite" />
      </line>
      {steps.map((c, i) => (
        <g key={i}>
          <circle cx={40 + i * 80} cy="120" r="14" fill="#fff" stroke={c} strokeWidth="3" />
          <circle cx={40 + i * 80} cy="120" r="5" fill={c} />
          <rect x={40 + i * 80 - 26} y={i % 2 ? 150 : 62} width="52" height="26" rx="8" fill="#fff" stroke={C.line} />
          <rect x={40 + i * 80 - 16} y={i % 2 ? 161 : 73} width="32" height="4" rx="2" fill={c} opacity="0.7" />
        </g>
      ))}
    </svg>
  )
}

function Intelligence() {
  const bars = [40, 55, 48, 70, 62, 84, 78, 96]
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      {bars.map((h, i) => (
        <rect key={i} x={40 + i * 32} y={200 - h * 1.5} width="18" height={h * 1.5} rx="5" fill={i === bars.length - 1 ? C.copper : C.navy} opacity={i === bars.length - 1 ? 1 : 0.15 + i * 0.08}>
          <animate attributeName="height" values={`0;${h * 1.5}`} dur="1.2s" begin={`${i * 0.08}s`} fill="freeze" />
          <animate attributeName="y" values={`200;${200 - h * 1.5}`} dur="1.2s" begin={`${i * 0.08}s`} fill="freeze" />
        </rect>
      ))}
      <path d="M49 140 C 110 120, 170 110, 273 50" fill="none" stroke={C.copper} strokeWidth="2.5" strokeDasharray="5 6" />
    </svg>
  )
}

function AIOps() {
  const L = [[60, [60, 120, 180]], [160, [45, 95, 145, 195]], [260, [90, 150]]] as const
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      {L.slice(0, -1).flatMap(([x, ys], li) =>
        ys.flatMap((y) => L[li + 1][1].map((y2, k) => <line key={`${li}-${y}-${k}`} x1={x} y1={y} x2={L[li + 1][0]} y2={y2} stroke={C.line} strokeWidth="1.5" />)),
      )}
      <path d="M60 120 L160 95 L260 150" fill="none" stroke={C.copper} strokeWidth="3" strokeDasharray="8 200" style={{ animation: 'ribbon-flow 3s linear infinite' }} />
      {L.flatMap(([x, ys], li) => ys.map((y) => <circle key={`${li}-${y}`} cx={x} cy={y} r={li === 2 ? 11 : 8} fill={li === 2 ? C.copper : '#fff'} stroke={C.navy} strokeWidth="1.5" />))}
    </svg>
  )
}

export const SOLUTION_VISUALS = [Monitoring, Infrastructure, Incidents, Intelligence, AIOps]
