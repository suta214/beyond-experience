import { Environment, Lightformer } from '@react-three/drei'

/**
 * Procedural studio reflections (no HDR download): soft white softboxes plus a
 * warm copper kicker. Rendered once into a small cube map.
 */
export function StudioEnvironment({ intensity = 1, warm = true }: { intensity?: number; warm?: boolean }) {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={intensity}>
      <color attach="background" args={['#f3f2ef']} />
      <Lightformer form="rect" intensity={3} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
      <Lightformer form="rect" intensity={2} position={[-6, 2, 3]} rotation-y={Math.PI / 2.5} scale={[6, 5, 1]} />
      <Lightformer form="rect" intensity={1.4} position={[6, 2, 2]} rotation-y={-Math.PI / 2.5} scale={[6, 5, 1]} />
      <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, 1, 8]} scale={[10, 3, 1]} />
      {warm && <Lightformer form="ring" intensity={2.2} color="#edb579" position={[4, 3, -5]} scale={3} />}
      <Lightformer form="rect" intensity={0.6} color="#d9d8e6" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
    </Environment>
  )
}
