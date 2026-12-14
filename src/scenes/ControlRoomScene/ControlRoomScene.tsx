import { PerspectiveCamera, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../animations/scrollState'
import { ErrorBoundary } from '../../components/three/ErrorBoundary'
import SceneView from '../../components/three/SceneView'
import { makeCanvasTexture, paintMonitor, paintVideoWall } from '../../components/three/screens'
import { StudioEnvironment } from '../../components/three/StudioEnvironment'
import { MODELS } from '../../config/assets'
import { simulation } from '../../data/simulation'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { useI18n } from '../../i18n/context'
import { damp, sampleKeys, type Key, type Vec3 } from '../../utils/math'

/** Camera path: outside the entrance → through the doorway → behind the supervisor table. */
const CAM: Key<Vec3>[] = [
  { at: 0, v: [0.6, 1.8, 14] },
  { at: 0.45, v: [0, 1.75, 7.6] },
  { at: 0.8, v: [-0.4, 2.3, 5.4] },
  { at: 1, v: [0, 2.55, 5.0] },
]
const LOOK: Key<Vec3>[] = [
  { at: 0, v: [0, 1.9, 0] },
  { at: 0.6, v: [0, 1.9, -4] },
  { at: 1, v: [0, 1.95, -6.5] },
]

function Room() {
  const { scene } = useGLTF(MODELS.controlRoom)
  const { t } = useI18n()
  const tRef = useRef(t)
  tRef.current = t
  const screens = useMemo(() => {
    const wall = makeCanvasTexture(2048, 512)
    const mon = makeCanvasTexture(512, 300)
    const wallMat = new THREE.MeshBasicMaterial({ map: wall.tex, toneMapped: false })
    const monMat = new THREE.MeshBasicMaterial({ map: mon.tex, toneMapped: false })
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const name = (mesh.material as THREE.Material).name
      if (name === 'BX_VideoWall') mesh.material = wallMat
      if (name === 'BX_MonitorScreen') mesh.material = monMat
    })
    return { wall, mon, wallMat, monMat }
  }, [scene])
  useEffect(
    () => () => {
      screens.wall.tex.dispose()
      screens.mon.tex.dispose()
      screens.wallMat.dispose()
      screens.monMat.dispose()
    },
    [screens],
  )

  const lastWall = useRef(-10)
  const lastMon = useRef(-10)
  useFrame((state) => {
    if (!scrollState.visible.control) return
    const now = state.clock.elapsedTime
    // repaint at a low, fixed rate — displays don't need 60 fps
    if (now - lastWall.current > (scrollState.reducedMotion ? 2 : 0.25)) {
      lastWall.current = now
      paintVideoWall(screens.wall.ctx, simulation.get(), tRef.current, now)
      screens.wall.tex.needsUpdate = true
    }
    if (now - lastMon.current > 1.5) {
      lastMon.current = now
      paintMonitor(screens.mon.ctx, simulation.get(), tRef.current)
      screens.mon.tex.needsUpdate = true
    }
  })
  return <primitive object={scene} />
}

function RoomFallback() {
  return (
    <group>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[18, 0.1, 14]} />
        <meshStandardMaterial color="#e9e8ee" />
      </mesh>
      <mesh position={[0, 2.35, -6.5]}>
        <planeGeometry args={[9, 2.7]} />
        <meshBasicMaterial color="#1b1838" />
      </mesh>
    </group>
  )
}

function Rig() {
  const sp = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, rawDt) => {
    if (!scrollState.visible.control) return
    const dt = Math.min(rawDt, 0.05)
    sp.current = scrollState.reducedMotion ? scrollState.progress.control : damp(sp.current, scrollState.progress.control, 4, dt)
    const c = sampleKeys(CAM, sp.current)
    const l = sampleKeys(LOOK, sp.current)
    const px = scrollState.reducedMotion ? 0 : scrollState.pointer.x * 0.25
    const py = scrollState.reducedMotion ? 0 : scrollState.pointer.y * 0.12
    state.camera.position.set(c[0] + px, c[1] + py, c[2])
    look.set(l[0] + px * 2, l[1] + py, l[2])
    state.camera.lookAt(look)
  })
  return null
}

export default function ControlRoomScene() {
  const mobile = useIsMobile()
  return (
    <SceneView label="control" className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={mobile ? 62 : 48} position={[0.6, 1.8, 14]} near={0.1} far={80} />
      <color attach="background" args={['#f4f3f0']} />
      <StudioEnvironment intensity={0.7} />
      <hemisphereLight args={['#ffffff', '#e3e2ea', 0.9]} />
      <directionalLight position={[2, 8, 4]} intensity={0.9} color="#fffaf3" />
      <pointLight position={[0, 3.6, 0]} intensity={18} distance={14} color="#fff4e6" />
      <pointLight position={[0, 2, -5]} intensity={10} distance={9} color="#edb579" />
      <ErrorBoundary label="control-room" fallback={<RoomFallback />}>
        <Room />
      </ErrorBoundary>
      <Rig />
    </SceneView>
  )
}

useGLTF.preload(MODELS.controlRoom)
