import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * A curved tube carrying travelling light pulses — the copper "data flow".
 * One ShaderMaterial per stream; geometry is a low-segment TubeGeometry.
 */
const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const frag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uDensity;
  uniform vec3 uColor;
  uniform vec3 uHot;
  uniform float uOpacity;
  uniform float uActive;
  varying vec2 vUv;
  void main() {
    float t = fract(vUv.x * uDensity - uTime * uSpeed);
    float pulse = pow(1.0 - t, 10.0) * uActive;
    float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    vec3 col = mix(uColor, uHot, pulse);
    float a = (0.28 + pulse * 0.9) * ends * uOpacity;
    gl_FragColor = vec4(col, a);
  }
`

export interface DataStreamProps {
  from: THREE.Vector3Tuple
  to: THREE.Vector3Tuple
  height?: number
  radius?: number
  color?: string
  hot?: string
  speed?: number
  density?: number
  active?: boolean
  opacity?: number
  offset?: number
}

export function DataStream({
  from,
  to,
  height = 2,
  radius = 0.035,
  color = '#D99450',
  hot = '#FFF1DD',
  speed = 0.45,
  density = 2,
  active = true,
  opacity = 1,
  offset = 0,
}: DataStreamProps) {
  const geom = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y += height
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    return new THREE.TubeGeometry(curve, 48, radius, 6, false)
  }, [from, to, height, radius])
  useEffect(() => () => geom.dispose(), [geom])
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: offset },
      uSpeed: { value: speed },
      uDensity: { value: density },
      uColor: { value: new THREE.Color(color) },
      uHot: { value: new THREE.Color(hot) },
      uOpacity: { value: opacity },
      uActive: { value: active ? 1 : 0 },
    }),
    [],
  )
  uniforms.uColor.value.set(color)
  uniforms.uActive.value = active ? 1 : 0
  uniforms.uOpacity.value = opacity
  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05)
  })
  return (
    <mesh geometry={geom} renderOrder={2}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  )
}
