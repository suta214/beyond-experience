import { ContactShadows, PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useCallback, useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../animations/scrollState'
import { FlowRibbon } from '../../components/three/FlowRibbon'
import SceneView from '../../components/three/SceneView'
import { StudioEnvironment } from '../../components/three/StudioEnvironment'
import { useLensShift } from '../../components/three/useLensShift'
import { WhenVisible } from '../../components/three/WhenVisible'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { bell, damp, sampleKeys, seg, type Key, type Vec3 } from '../../utils/math'
import { ATMModel } from './ATMModel'
import { setExplode, setHighlight, setOpacity, type ATMHandle, type PartKey } from './atmParts'
import { hotspotEls, hotspotState } from './hotspots'
import { HOTSPOT_PARTS } from './partKeys'

/**
 * Scroll-driven product story. Everything is a pure function of the pinned
 * section's progress p ∈ [0, 1] (smoothed), so scrubbing backwards is exact.
 *
 *  0.00–0.16  ATM Monitoring          rotate the terminal
 *  0.16–0.32  Transaction Supervision camera to the touchscreen, screen glow
 *  0.32–0.48  Equipment Availability  connectivity module lifts + signal rings
 *  0.48–0.62  Incident Detection      fascia opens, enclosure turns translucent
 *  0.62–0.82  Preventive Maintenance  full exploded view + hotspots
 *  0.82–1.00  Operational Visibility  reassembly, pull-back, data ribbons
 */

const CAM: Key<Vec3>[] = [
  { at: 0, v: [2.7, 1.7, 4.4] },
  { at: 0.14, v: [2.1, 1.55, 3.7] },
  { at: 0.28, v: [0.5, 1.38, 1.75] },
  { at: 0.36, v: [-1.6, 2.1, 2.2] },
  { at: 0.44, v: [-2.0, 2.7, -1.0] },
  { at: 0.58, v: [2.5, 1.85, 3.0] },
  { at: 0.7, v: [3.5, 2.5, 4.6] },
  { at: 0.8, v: [3.4, 2.4, 4.6] },
  { at: 0.9, v: [2.7, 2.0, 4.2] },
  { at: 1, v: [3.4, 4.6, 6.8] },
]
const TGT: Key<Vec3>[] = [
  { at: 0, v: [0, 0.9, 0] },
  { at: 0.14, v: [0, 0.95, 0] },
  { at: 0.28, v: [0, 1.2, 0.32] },
  { at: 0.36, v: [-0.05, 1.3, 0.1] },
  { at: 0.44, v: [-0.1, 1.45, 0] },
  { at: 0.58, v: [0, 0.9, 0.15] },
  { at: 0.7, v: [0, 1.05, 0.45] },
  { at: 0.8, v: [0, 1.05, 0.45] },
  { at: 1, v: [0, 0.7, 0] },
]
const YAW: Key<number>[] = [
  { at: 0, v: 0.5 },
  { at: 0.14, v: -0.3 },
  { at: 0.28, v: 0 },
  { at: 0.44, v: 0.25 },
  { at: 0.58, v: -0.45 },
  { at: 0.8, v: -0.55 },
  { at: 1, v: -0.15 },
]

const FRONT: PartKey[] = ['FrontPanel', 'Screen', 'Keypad', 'CardReader', 'ReceiptPrinter', 'Topper']
const INTERNAL: PartKey[] = ['CashDispenser', 'CashCassettes', 'Electronics', 'RearPanel']
const tmp = new THREE.Vector3()

function SignalRings({ getAnchor }: { getAnchor: () => THREE.Vector3 | null }) {
  const group = useRef<THREE.Group>(null)
  useFrame((state) => {
    const g = group.current
    if (!g || !scrollState.visible.story) return
    const p = scrollState.progress.story
    const k = bell(p, 0.32, 0.5)
    const anchor = getAnchor()
    g.visible = k > 0.01 && !!anchor
    if (!g.visible || !anchor) return
    g.position.copy(anchor)
    g.children.forEach((c, i) => {
      const t = (state.clock.elapsedTime * 0.6 + i / 3) % 1
      c.scale.setScalar(0.05 + t * 0.55)
      ;((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - t) * k * 0.9
    })
  })
  return (
    <group ref={group}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[1, 0.012, 6, 64]} />
          <meshBasicMaterial color="#D99450" transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const OUT_RIBBONS: THREE.Vector3Tuple[][] = [
  [[0, 1.6, 0], [0.8, 2.4, -0.6], [2.2, 3.0, -2.2], [4.5, 2.8, -5]],
  [[0, 1.6, 0], [-0.9, 2.2, -0.5], [-2.4, 2.9, -2.6], [-4.8, 2.6, -5.2]],
  [[0, 1.6, 0], [0.2, 2.8, -1.2], [0.6, 3.6, -3.5], [1.2, 3.4, -7]],
]

function Story() {
  useLensShift([0.16, 0], [0, -0.14])
  const handle = useRef<ATMHandle | null>(null)
  const group = useRef<THREE.Group>(null)
  const ribbons = useRef<THREE.Group>(null)
  const sp = useRef(0)
  const look = useRef(new THREE.Vector3(0, 0.9, 0))
  const onReady = useCallback((h: ATMHandle) => {
    handle.current = h
  }, [])

  const connAnchor = useCallback(() => {
    const c = handle.current?.parts.Connectivity
    if (!c || !group.current) return null
    return group.current.localToWorld(tmp.copy(c.center).sub(c.base).add(c.obj.position).add(new THREE.Vector3(0, 0.04, 0)))
  }, [])

  useFrame((state, rawDt) => {
    if (!scrollState.visible.story) return
    const dt = Math.min(rawDt, 0.05)
    sp.current = scrollState.reducedMotion ? scrollState.progress.story : damp(sp.current, scrollState.progress.story, 6, dt)
    const p = sp.current
    const h = handle.current
    const g = group.current
    if (!h || !g) return

    // camera
    const c = sampleKeys(CAM, p)
    const tg = sampleKeys(TGT, p)
    const px = scrollState.reducedMotion ? 0 : scrollState.pointer.x * 0.12
    state.camera.position.set(c[0] + px, c[1], c[2])
    look.current.set(tg[0], tg[1], tg[2])
    state.camera.lookAt(look.current)

    // model
    g.rotation.y = sampleKeys(YAW, p)

    const eFront = seg(p, 0.48, 0.6) * 0.55 + seg(p, 0.62, 0.74) * 0.45 - seg(p, 0.82, 0.94)
    const eInternal = seg(p, 0.62, 0.76) - seg(p, 0.82, 0.94)
    const eConn = seg(p, 0.32, 0.42) * 0.3 + seg(p, 0.62, 0.76) * 0.7 - seg(p, 0.82, 0.94)
    FRONT.forEach((k) => setExplode(h.parts[k], eFront))
    INTERNAL.forEach((k) => setExplode(h.parts[k], eInternal))
    setExplode(h.parts.Connectivity, eConn)

    const encOpacity = 1 - seg(p, 0.33, 0.4) * 0.55 - seg(p, 0.48, 0.56) * 0.3 + seg(p, 0.82, 0.93) * 0.85
    setOpacity(h.parts.Enclosure, Math.min(1, Math.max(0.12, encOpacity)))
    setOpacity(h.parts.Safe, Math.min(1, Math.max(0.3, encOpacity + 0.2)))

    // highlights (+ hovered hotspot)
    const hov = hotspotState.active
    const exploded = seg(p, 0.64, 0.7) - seg(p, 0.8, 0.84)
    for (const key of Object.keys(h.parts) as PartKey[]) {
      let hl = 0
      if (key === 'Screen') hl = bell(p, 0.16, 0.34)
      if (key === 'Connectivity') hl = bell(p, 0.32, 0.5) * 1.2
      if (key === 'CashDispenser' || key === 'CashCassettes' || key === 'CardReader') hl = bell(p, 0.5, 0.64) * 0.7
      if (hov === key && exploded > 0.5) hl = 1
      setHighlight(h.parts[key], hl)
    }

    // hotspots — project part centres into the view
    const { width, height } = state.size
    for (const key of HOTSPOT_PARTS) {
      const el = hotspotEls.get(key)
      const part = h.parts[key]
      if (!el || !part) continue
      tmp.copy(part.center).sub(part.base).add(part.obj.position)
      g.localToWorld(tmp)
      tmp.project(state.camera)
      const x = (tmp.x * 0.5 + 0.5) * width
      const y = (-tmp.y * 0.5 + 0.5) * height
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      el.style.opacity = String(exploded)
      el.style.pointerEvents = exploded > 0.6 ? 'auto' : 'none'
      el.tabIndex = exploded > 0.6 ? 0 : -1
    }

    // closing data ribbons
    if (ribbons.current) {
      const r = seg(p, 0.88, 1)
      ribbons.current.visible = r > 0.001
      ribbons.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh
        const mat = mesh.material as THREE.ShaderMaterial
        if (mat.uniforms) mat.uniforms.uReveal.value = r
      })
    }
  })

  return (
    <>
      <group ref={group}>
        <ATMModel onReady={onReady} />
      </group>
      <SignalRings getAnchor={connAnchor} />
      <group ref={ribbons} visible={false}>
        {OUT_RIBBONS.map((pts, i) => (
          <FlowRibbon key={i} points={pts} width={0.05} twist={0.4} color={i === 1 ? '#252044' : '#D99450'} reveal={0} />
        ))}
      </group>
    </>
  )
}

export default function ATMStoryScene() {
  const mobile = useIsMobile()
  return (
    <SceneView label="story" className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={mobile ? 48 : 30} position={[2.7, 1.7, 4.4]} near={0.05} far={80} />
      <StudioEnvironment />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#fffaf3" />
      <directionalLight position={[-3, 3, -4]} intensity={0.6} color="#edb579" />
      <Story />
      <WhenVisible scene="story">
        <ContactShadows position={[0, 0, 0]} opacity={0.38} scale={6} blur={2.6} far={2.5} resolution={mobile ? 256 : 512} color="#17142c" />
      </WhenVisible>
    </SceneView>
  )
}
