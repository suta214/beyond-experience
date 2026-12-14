import { ContactShadows, PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../animations/scrollState'
import { FlowRibbon } from '../../components/three/FlowRibbon'
import SceneView from '../../components/three/SceneView'
import { SceneLoader } from '../../components/three/SceneLoader'
import { StudioEnvironment } from '../../components/three/StudioEnvironment'
import { useLensShift } from '../../components/three/useLensShift'
import { WhenVisible } from '../../components/three/WhenVisible'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { damp } from '../../utils/math'
import { ATMModel } from '../ATMScene/ATMModel'

const TARGET = new THREE.Vector3(0, 0.88, 0)

const RIBBON_A: THREE.Vector3Tuple[] = [[-1.7, 0.1, -1.4], [-1.0, 0.45, 0.8], [0.2, 1.1, 1.2], [1.3, 1.6, 0.2], [2.4, 2.2, -1.4]]
const RIBBON_B: THREE.Vector3Tuple[] = [[-1.6, 0.02, -0.6], [-0.8, 0.22, 1.2], [0.7, 0.55, 1.1], [1.7, 1.0, -0.2], [2.8, 1.3, -1.6]]

function Rig() {
  useLensShift([0.2, 0], [0, 0.27])
  const group = useRef<THREE.Group>(null)
  const appear = useRef(0)
  const cam = useRef({ x: 0, y: 0 })
  useFrame((state, rawDt) => {
    if (!scrollState.visible.hero || !group.current) return
    const dt = Math.min(rawDt, 0.05)
    const reduced = scrollState.reducedMotion
    const t = state.clock.elapsedTime
    if (scrollState.introDone) appear.current = reduced ? 1 : damp(appear.current, 1, 2.2, dt)
    const a = appear.current
    const p = scrollState.progress.hero
    const px = reduced ? 0 : scrollState.pointer.x
    const py = reduced ? 0 : scrollState.pointer.y
    const g = group.current
    g.position.y = (1 - a) * -0.35 + (reduced ? 0 : Math.sin(t * 0.8) * 0.02) + p * 0.15
    g.rotation.y = -0.55 + (1 - a) * 1.1 + (reduced ? 0 : Math.sin(t * 0.25) * 0.06) + px * 0.22 + p * 0.9
    g.rotation.x = py * 0.04
    g.scale.setScalar(0.92 + a * 0.08)
    cam.current.x = damp(cam.current.x, px * 0.25, 3, dt)
    cam.current.y = damp(cam.current.y, py * 0.12, 3, dt)
    state.camera.position.set(cam.current.x + 0.15, 1.35 + cam.current.y, 4.9)
    state.camera.lookAt(TARGET)
  })
  return (
    <group ref={group}>
      <ATMModel />
    </group>
  )
}

function Ribbons() {
  const reveal = useRef({ v: 0 })
  const a = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (!scrollState.visible.hero) return
    if (scrollState.introDone) reveal.current.v = Math.min(1, reveal.current.v + dt * 0.6)
    if (a.current) a.current.rotation.y = scrollState.progress.hero * -0.6
  })
  return (
    <group ref={a}>
      <RibbonPair reveal={reveal} />
    </group>
  )
}

function RibbonPair({ reveal }: { reveal: React.RefObject<{ v: number }> }) {
  const r1 = useRef<{ v: number }>({ v: 0 })
  useFrame(() => {
    r1.current.v = reveal.current?.v ?? 1
  })
  return (
    <>
      <RevealRibbon points={RIBBON_A} color="#252044" sheen="#6d6799" width={0.07} src={r1} delay={0} />
      <RevealRibbon points={RIBBON_B} color="#D99450" sheen="#FFF3E2" width={0.055} src={r1} delay={0.15} />
    </>
  )
}

function RevealRibbon({ src, delay, ...props }: { src: React.RefObject<{ v: number }>; delay: number } & React.ComponentProps<typeof FlowRibbon>) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const mesh = ref.current?.children[0] as THREE.Mesh | undefined
    const mat = mesh?.material as THREE.ShaderMaterial | undefined
    if (mat?.uniforms) mat.uniforms.uReveal.value = Math.max(0, Math.min(1, (src.current?.v ?? 1) * 1.2 - delay))
  })
  return (
    <group ref={ref}>
      <FlowRibbon {...props} reveal={0} opacity={0.85} />
    </group>
  )
}

export default function HeroScene() {
  const mobile = useIsMobile()
  return (
    <>
      <SceneView label="hero" className="absolute inset-0">
        <PerspectiveCamera makeDefault fov={mobile ? 38 : 30} position={[0, 1.35, 4.9]} near={0.1} far={60} />
        <StudioEnvironment />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} color="#fffaf3" />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#edb579" />
        <Rig />
        <Ribbons />
        <WhenVisible scene="hero">
          <ContactShadows position={[0, 0, 0]} opacity={0.42} scale={2.8} blur={2.2} far={1.8} resolution={mobile ? 256 : 512} color="#17142c" />
        </WhenVisible>
      </SceneView>
      <SceneLoader className="absolute bottom-24 left-1/2 -translate-x-1/2" />
    </>
  )
}
