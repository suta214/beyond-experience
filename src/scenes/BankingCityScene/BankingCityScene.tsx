import { PerspectiveCamera, useCursor, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../animations/scrollState'
import { DataStream } from '../../components/three/DataStream'
import { ErrorBoundary } from '../../components/three/ErrorBoundary'
import SceneView from '../../components/three/SceneView'
import { StudioEnvironment } from '../../components/three/StudioEnvironment'
import { MODELS } from '../../config/assets'
import { brand } from '../../config/brand'
import layout from '../../data/city-layout.json'
import { useSimulation, type Terminal } from '../../data/simulation'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { damp, lerp, seg } from '../../utils/math'

const HUB: THREE.Vector3Tuple = [layout.hub.x, 3.15, layout.hub.z]
const statusColor = (s: Terminal['status']) => brand.status[s]

function CityModel() {
  const { scene } = useGLTF(MODELS.city)
  return <primitive object={scene} />
}

function CityFallback() {
  return (
    <group>
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[42, 0.8, 42]} />
        <meshStandardMaterial color="#ecebf0" />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 2, 48]} />
        <meshStandardMaterial color="#c9c8d8" metalness={0.5} roughness={0.2} />
      </mesh>
    </group>
  )
}

interface MarkerProps {
  atm: (typeof layout.atms)[number]
  terminal?: Terminal
  selected: boolean
  onSelect: (id: string) => void
}

function Marker({ atm, terminal, selected, onSelect }: MarkerProps) {
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const ring = useRef<THREE.Mesh>(null)
  const head = useRef<THREE.Mesh>(null)
  const status = terminal?.status ?? 'operational'
  const color = statusColor(status)
  useFrame((state) => {
    if (!scrollState.visible.city) return
    const t = state.clock.elapsedTime
    if (ring.current) {
      const k = scrollState.reducedMotion ? 0.5 : (t * (status === 'operational' ? 0.5 : 1.1)) % 1
      ring.current.scale.setScalar(0.6 + k * 1.6)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (status === 'offline' ? 0.35 : 0.7)
    }
    if (head.current) {
      const s = selected || hover ? 1.35 : 1
      head.current.scale.setScalar(damp(head.current.scale.x, s, 8, 1 / 60))
      head.current.position.y = 2.1 + (scrollState.reducedMotion ? 0 : Math.sin(t * 1.6 + atm.x) * 0.06)
    }
  })
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect(atm.id)
  }
  return (
    <group
      position={[atm.x, 0.12, atm.z]}
      onClick={click}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      {/* generous invisible hit area */}
      <mesh position={[0, 1.2, 0]} visible={false}>
        <cylinderGeometry args={[0.9, 0.9, 2.6, 8]} />
        <meshBasicMaterial />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.5, 6]} />
        <meshBasicMaterial color={selected ? brand.copper : brand.navy} transparent opacity={0.6} />
      </mesh>
      <mesh ref={head} position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.2, 20, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.55, 0.62, 40]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {selected && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.9, 0.97, 48]} />
          <meshBasicMaterial color={brand.copper} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

function Rig({ selected, labelRef }: { selected: string | null; labelRef: RefObject<HTMLDivElement | null> }) {
  const target = useRef(new THREE.Vector3(0, 0, 0))
  const dist = useRef(1)
  const sp = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, rawDt) => {
    if (!scrollState.visible.city) return
    const dt = Math.min(rawDt, 0.05)
    const reduced = scrollState.reducedMotion
    sp.current = reduced ? scrollState.progress.city : damp(sp.current, scrollState.progress.city, 4, dt)
    const p = sp.current
    const sel = layout.atms.find((a) => a.id === selected)
    const tx = sel ? sel.x * 0.85 : 0
    const tz = sel ? sel.z * 0.85 : 0
    target.current.set(damp(target.current.x, tx, 2.5, dt), 0.5, damp(target.current.z, tz, 2.5, dt))
    dist.current = damp(dist.current, sel ? 0.62 : 1, 2.5, dt)
    // descend from a bird's-eye view to an oblique orbit as the section scrolls in
    const descend = seg(p, 0, 0.45)
    const angle = lerp(-0.2, 0.55, seg(p, 0.1, 1)) + (reduced ? 0 : scrollState.pointer.x * 0.08)
    const radius = lerp(18, 34, descend) * dist.current
    const height = lerp(58, 22, descend) * dist.current
    state.camera.position.set(target.current.x + Math.sin(angle) * radius, height, target.current.z + Math.cos(angle) * radius)
    state.camera.lookAt(target.current)

    // selected terminal label
    const el = labelRef.current
    if (el) {
      if (sel) {
        tmp.set(sel.x, 2.7, sel.z).project(state.camera)
        const x = (tmp.x * 0.5 + 0.5) * state.size.width
        const y = (-tmp.y * 0.5 + 0.5) * state.size.height
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`
        el.style.opacity = '1'
      } else el.style.opacity = '0'
    }
  })
  return null
}

function Network({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const sim = useSimulation()
  const byId = useMemo(() => new Map(sim.terminals.map((t) => [t.id, t])), [sim])
  return (
    <>
      {layout.atms.map((atm, i) => {
        const term = byId.get(atm.id)
        const status = term?.status ?? 'operational'
        return (
          <group key={atm.id}>
            <Marker atm={atm} terminal={term} selected={selected === atm.id} onSelect={onSelect} />
            <DataStream
              from={[atm.x, 1.0, atm.z]}
              to={HUB}
              height={3 + (i % 3) * 0.8}
              radius={selected === atm.id ? 0.07 : 0.045}
              color={status === 'operational' ? brand.copper : status === 'warning' ? brand.status.warning : '#9b98ad'}
              active={status !== 'offline'}
              opacity={status === 'offline' ? 0.45 : 1}
              speed={status === 'warning' ? 0.25 : 0.45}
              offset={i * 0.37}
            />
          </group>
        )
      })}
      <HubBeacon />
    </>
  )
}

function HubBeacon() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (!ref.current || !scrollState.visible.city) return
    const k = (s.clock.elapsedTime * 0.4) % 1
    ref.current.scale.setScalar(1 + k * 5)
    ;(ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.5
  })
  return (
    <mesh ref={ref} position={[HUB[0], 0.4, HUB[2]]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[2.3, 2.45, 64]} />
      <meshBasicMaterial color={brand.copper} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export default function BankingCityScene({
  selected,
  onSelect,
  labelRef,
}: {
  selected: string | null
  onSelect: (id: string | null) => void
  labelRef: RefObject<HTMLDivElement | null>
}) {
  const mobile = useIsMobile()
  return (
    <SceneView label="city" className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={mobile ? 50 : 34} position={[0, 58, 18]} near={0.5} far={260} />
      <color attach="background" args={['#f1f0f3']} />
      <fog attach="fog" args={['#f1f0f3', 70, 150]} />
      <StudioEnvironment intensity={0.9} />
      <hemisphereLight args={['#ffffff', '#d9d8e6', 0.6]} />
      <directionalLight position={[20, 30, 14]} intensity={1.6} color="#fffaf3" />
      <directionalLight position={[-16, 12, -20]} intensity={0.45} color="#edb579" />
      <group onClick={() => onSelect(null)}>
        <ErrorBoundary label="city-model" fallback={<CityFallback />}>
          <CityModel />
        </ErrorBoundary>
      </group>
      <Network selected={selected} onSelect={onSelect} />
      <Rig selected={selected} labelRef={labelRef} />
    </SceneView>
  )
}

useGLTF.preload(MODELS.city)
