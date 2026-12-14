import { PerformanceMonitor, View } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import * as THREE from 'three'
import { deviceTier } from '../../hooks/useWebGL'

/**
 * The single, persistent WebGL context. Every section renders into it through
 * drei <View> (scissored viewports tracking DOM elements), so the site never
 * creates more than one GL context. Offscreen views are skipped automatically.
 */
export default function SceneCanvas() {
  const tier = deviceTier()
  const maxDpr = tier === 'high' ? 1.75 : tier === 'mid' ? 1.5 : 1.25
  const [dpr, setDpr] = useState(maxDpr)
  return (
    <Canvas
      className="scene-canvas"
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      dpr={dpr}
      gl={{
        antialias: tier !== 'low',
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      camera={{ position: [0, 0, 5], fov: 35 }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <View.Port />
    </Canvas>
  )
}
