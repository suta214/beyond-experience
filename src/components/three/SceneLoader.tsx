import { useProgress } from '@react-three/drei'
import { useI18n } from '../../i18n/context'

/** DOM loading pill reflecting real asset loading progress. */
export function SceneLoader({ className = '' }: { className?: string }) {
  const { active, progress } = useProgress()
  const { t } = useI18n()
  if (!active) return null
  return (
    <div role="status" aria-live="polite" className={`pointer-events-none flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-xs text-navy shadow-[var(--shadow-soft)] backdrop-blur ${className}`}>
      <span className="relative h-1 w-20 overflow-hidden rounded-full bg-navy/10">
        <span className="absolute inset-y-0 left-0 bg-copper transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </span>
      {t.scenes.loading} · {Math.round(progress)}%
    </div>
  )
}
