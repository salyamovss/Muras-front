// Ram's horn medallion (кочкор мүйүз) in a stepped rhombus, as in the centre of a shyrdak.
const HORNS =
  'M0 -18V-46C0 -112 -96 -138 -128 -84C-148 -50 -112 -18 -88 -40C-72 -56 -88 -78 -104 -66' +
  'M0 -46C0 -112 96 -138 128 -84C148 -50 112 -18 88 -40C72 -56 88 -78 104 -66'

export function Medallion({ className }: { className?: string }) {
  return (
    <svg viewBox="-234 -234 468 468" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength={1} d="M0 -210L210 0L0 210L-210 0Z" strokeWidth="2.5" />
        <path pathLength={1} d="M0 -186L186 0L0 186L-186 0Z" strokeWidth="1.2" opacity="0.6" />
        <path pathLength={1} d={HORNS} strokeWidth="3" />
        <path pathLength={1} d={HORNS} strokeWidth="3" transform="scale(1 -1)" />
        <path pathLength={1} d="M-18 0H18M0 -18V18" strokeWidth="2" />
        <path
          pathLength={1}
          d="M0 -210V-232M0 210V232M-210 0H-232M210 0H232"
          strokeWidth="2"
          opacity="0.6"
        />
      </g>
    </svg>
  )
}
