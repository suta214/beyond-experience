import type { SVGProps } from 'react'

/**
 * Two flowing curves — a navy and a copper ribbon — used as the visual motif
 * for transitions and decoration. They are an abstract interpretation inspired
 * by the curved shapes of the logo; they are not the logo.
 */
export const RIBBON_PATHS = {
  navy: 'M-20 250 C 120 80, 330 10, 620 70',
  copper: 'M0 300 C 170 170, 380 120, 610 150',
} as const

interface RibbonsProps extends SVGProps<SVGSVGElement> {
  animated?: boolean
  strokeScale?: number
}

export function Ribbons({ animated = false, strokeScale = 1, className = '', ...rest }: RibbonsProps) {
  return (
    <svg viewBox="0 0 600 320" fill="none" aria-hidden className={className} {...rest}>
      <defs>
        <linearGradient id="rb-navy" x1="0" x2="1">
          <stop offset="0" stopColor="#252044" stopOpacity="0" />
          <stop offset="0.25" stopColor="#252044" />
          <stop offset="1" stopColor="#3A3560" />
        </linearGradient>
        <linearGradient id="rb-copper" x1="0" x2="1">
          <stop offset="0" stopColor="#D99450" stopOpacity="0" />
          <stop offset="0.3" stopColor="#D99450" />
          <stop offset="1" stopColor="#EDB579" />
        </linearGradient>
      </defs>
      <path data-ribbon="navy" d={RIBBON_PATHS.navy} stroke="url(#rb-navy)" strokeWidth={14 * strokeScale} strokeLinecap="round" pathLength={1} />
      <path data-ribbon="copper" d={RIBBON_PATHS.copper} stroke="url(#rb-copper)" strokeWidth={10 * strokeScale} strokeLinecap="round" pathLength={1} />
      {animated && (
        <path
          d={RIBBON_PATHS.copper}
          stroke="#FFF6EA"
          strokeOpacity="0.9"
          strokeWidth={2 * strokeScale}
          strokeLinecap="round"
          strokeDasharray="18 380"
          style={{ animation: 'ribbon-flow 4s linear infinite' }}
        />
      )}
    </svg>
  )
}
