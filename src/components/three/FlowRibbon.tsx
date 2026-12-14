import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/**
 * A flat, gently twisting ribbon swept along a curve, with a travelling sheen.
 * Visual motif inspired by the two curved shapes of the brand.
 */
const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const frag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uSheen;
  uniform float uOpacity;
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    if (vUv.x > uReveal) discard;
    float fade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
    float edge = 1.0 - pow(abs(vUv.y - 0.5) * 2.0, 6.0);
    float s = fract(vUv.x * 1.5 - uTime * 0.12);
    float sheen = smoothstep(0.0, 0.08, s) * smoothstep(0.22, 0.08, s);
    vec3 col = mix(uColor, uSheen, sheen * 0.85);
    gl_FragColor = vec4(col, fade * edge * uOpacity);
  }
`

interface Props {
  points: THREE.Vector3Tuple[]
  width?: number
  twist?: number
  color?: string
  sheen?: string
  opacity?: number
  /** 0..1 portion of the ribbon drawn — animate for a "drawing" effect */
  reveal?: number
  speed?: number
}

export function FlowRibbon({ points, width = 0.08, twist = 0.6, color = '#D99450', sheen = '#FFF3E2', opacity = 0.9, reveal = 1, speed = 1 }: Props) {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5)
    const N = 160
    const pos: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    const up = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i <= N; i++) {
      const t = i / N
      const p = curve.getPointAt(t)
      const tan = curve.getTangentAt(t)
      const side = new THREE.Vector3().crossVectors(tan, up).normalize()
      const normal = new THREE.Vector3().crossVectors(side, tan).normalize()
      const a = Math.sin(t * Math.PI * 2) * twist
      const dir = side.multiplyScalar(Math.cos(a)).addScaledVector(normal, Math.sin(a))
      const w = width * (0.35 + 0.65 * Math.sin(t * Math.PI))
      pos.push(p.x + dir.x * w, p.y + dir.y * w, p.z + dir.z * w, p.x - dir.x * w, p.y - dir.y * w, p.z - dir.z * w)
      uv.push(t, 0, t, 1)
      if (i < N) {
        const k = i * 2
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    return g
  }, [points, width, twist])
  useEffect(() => () => geom.dispose(), [geom])

  const uniforms = useMemo(
    () => ({
      uTime: { value: Math.random() * 10 },
      uColor: { value: new THREE.Color(color) },
      uSheen: { value: new THREE.Color(sheen) },
      uOpacity: { value: opacity },
      uReveal: { value: reveal },
    }),
    [color, sheen], // eslint-disable-line
  )
  uniforms.uOpacity.value = opacity
  uniforms.uReveal.value = reveal
  useFrame((_, dt) => {
    uniforms.uTime.value += Math.min(dt, 0.05) * speed
  })
  return (
    <mesh geometry={geom} renderOrder={3}>
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}
