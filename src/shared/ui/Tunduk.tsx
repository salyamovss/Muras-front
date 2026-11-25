const SPOKES = Array.from({ length: 36 }, (_, i) => (i * Math.PI * 2) / 36)

// Line drawing of the yurt crown (түндүк / шаңырақ) with the roof poles fanning out from it.
export function Tunduk({ className }: { className?: string }) {
  return (
    <svg viewBox="-340 -340 680 680" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {SPOKES.map((angle) => (
          <line
            key={angle}
            x1={Math.cos(angle) * 176}
            y1={Math.sin(angle) * 176}
            x2={Math.cos(angle) * 330}
            y2={Math.sin(angle) * 330}
            strokeWidth="1.2"
            opacity="0.55"
          />
        ))}
        <circle r="170" strokeWidth="2.5" />
        <circle r="152" strokeWidth="1.2" />
        <path d="M-48 -144V144M0 -152V152M48 -144V144" strokeWidth="2.2" />
        <path d="M-144 -48H144M-152 0H152M-144 48H144" strokeWidth="2.2" />
      </g>
    </svg>
  )
}
