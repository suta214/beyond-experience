import { View } from '@react-three/drei'
import { Suspense, type ReactNode } from 'react'
import { ErrorBoundary } from './ErrorBoundary'

interface Props {
  className?: string
  children: ReactNode
  label: string
  /** fallback rendered inside the 3D view if the scene throws */
  fallback?: ReactNode
}

/** A DOM-tracked viewport into the persistent canvas, with Suspense + error isolation. */
export default function SceneView({ className = '', children, label, fallback = null }: Props) {
  return (
    <View className={className} aria-hidden data-scene={label}>
      <ErrorBoundary label={label} fallback={fallback}>
        <Suspense fallback={null}>{children}</Suspense>
      </ErrorBoundary>
    </View>
  )
}
