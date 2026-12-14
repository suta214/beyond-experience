import { Suspense, type ReactNode } from 'react'
import { hasWebGL } from '../../hooks/useWebGL'
import { useI18n } from '../../i18n/context'
import { Ribbons } from '../ui/Ribbons'
import { ErrorBoundary } from './ErrorBoundary'

/** Static, brand-consistent stand-in when WebGL is unavailable or a scene chunk fails. */
export function SceneFallback({ kind = 'unavailable', className = '' }: { kind?: 'unavailable' | 'error'; className?: string }) {
  const { t } = useI18n()
  return (
    <div className={`absolute inset-0 grid place-items-center ${className}`}>
      <div className="flex max-w-sm flex-col items-center gap-4 px-6 text-center">
        <Ribbons className="w-64 opacity-80" />
        <p className="text-sm text-ink-soft">{kind === 'error' ? t.scenes.error : t.scenes.unavailable}</p>
      </div>
    </div>
  )
}

/** Wraps a lazily-loaded 3D scene: Suspense for the code chunk, error isolation, WebGL check. */
export function SceneSlot({ children }: { children: ReactNode }) {
  if (!hasWebGL()) return <SceneFallback />
  return (
    <ErrorBoundary label="scene-chunk" fallback={<SceneFallback kind="error" />}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  )
}
