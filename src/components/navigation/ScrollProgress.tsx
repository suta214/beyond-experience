import { useEffect, useRef } from 'react'
import { gsap } from '../../animations/gsap'
import { scrollState } from '../../animations/scrollState'
import { useI18n } from '../../i18n/context'

/** Thin copper bar reflecting overall page progress (updated on the GSAP ticker, no re-renders). */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  const { t } = useI18n()
  useEffect(() => {
    let last = -1
    const tick = () => {
      const p = scrollState.page
      if (Math.abs(p - last) > 0.0005 && bar.current) {
        bar.current.style.transform = `scaleX(${p})`
        bar.current.parentElement?.setAttribute('aria-valuenow', String(Math.round(p * 100)))
        last = p
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])
  return (
    <div
      role="progressbar"
      aria-label={t.nav.progress}
      aria-valuemin={0}
      aria-valuemax={100}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
    >
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-copper to-copper-light" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
