import { useFrame } from '@react-three/fiber'
import { useState, type ReactNode } from 'react'
import { scrollState, type SceneKey } from '../../animations/scrollState'

/** Mounts children only while the given scene is near the viewport (saves per-frame passes). */
export function WhenVisible({ scene, children }: { scene: SceneKey; children: ReactNode }) {
  const [on, setOn] = useState(scrollState.visible[scene])
  useFrame(() => {
    const v = scrollState.visible[scene]
    if (v !== on) setOn(v)
  })
  return on ? <>{children}</> : null
}
