import { PerspectiveCamera, useCursor, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../animations/scrollState'
import { ErrorBoundary } from '../../components/three/ErrorBoundary'
import SceneView from '../../components/three/SceneView'
import { StudioEnvironment } from '../../components/three/StudioEnvironment'
import { MODELS } from '../../config/assets'
import { brand } from '../../config/brand'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { damp, lerp } from '../../utils/math'

const CENTER = new THREE.Vector3(0, 2.5, 0)
const N_NODES = 46
const USE_CASES = 6

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = []
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = g * i
    pts.push(new THREE.Vector3(Math.cos(th) * rad * r, y * r * 0.85, Math.sin(th) * rad * r))
  }
  return pts
}

/** Deterministic network layout (stable across renders). */
function useNetwork() {
  return useMemo(() => {
    const nodes = fibonacciSphere(N_NODES, 1.25)
    const outer = Array.from({ length: USE_CASES }, (_, i) => {
      const a = (i / USE_CASES) * Math.PI * 2 + 0.3
      return new THREE.Vector3(Math.cos(a) * 2.45, Math.sin(a * 2) * 0.35, Math.sin(a) * 2.45)
    })
    const edges: [THREE.Vector3, THREE.Vector3, number][] = [] // a, b, owner (-1 = inner)
    nodes.forEach((a, i) => {
      const near = nodes
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((x) => x.j > i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
      near.forEach(({ j }) => edges.push([a, nodes[j], -1]))
    })
    outer.forEach((o, k) => {
      nodes
        .map((b, j) => ({ j, d: o.distanceTo(b) }))
        .sort((x, y) => x.d - y.d)
        .slice(0, 4)
        .forEach(({ j }) => edges.push([o, nodes[j], k]))
    })
    return { nodes, outer, edges }
  }, [])
}

const lineVert = /* glsl */ `
  attribute float aT;
  attribute float aSeed;
  attribute float aOwner;
  varying float vT;
  varying float vSeed;
  varying float vOwner;
  void main() {
    vT = aT; vSeed = aSeed; vOwner = aOwner;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const lineFrag = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  uniform vec3 uColor;
  uniform vec3 uNavy;
  varying float vT;
  varying float vSeed;
  varying float vOwner;
  void main() {
    float head = fract(vSeed + uTime * (0.25 + vSeed * 0.2));
    float d = abs(vT - head);
    float pulse = smoothstep(0.12, 0.0, d);
    float isActive = step(-0.5, vOwner) * (1.0 - step(0.5, abs(vOwner - uActive)));
    vec3 col = mix(uNavy, uColor, 0.35 + pulse * 0.65 + isActive * 0.5);
    float a = 0.16 + pulse * 0.7 + isActive * 0.35;
    gl_FragColor = vec4(col, a);
  }
`

function Connections({ edges, active }: { edges: ReturnType<typeof useNetwork>['edges']; active: number }) {
  const { geom, uniforms } = useMemo(() => {
    const pos: number[] = []
    const t: number[] = []
    const seed: number[] = []
    const owner: number[] = []
    edges.forEach(([a, b, o], i) => {
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      t.push(0, 1)
      const s = ((i * 9301 + 49297) % 233280) / 233280
      seed.push(s, s)
      owner.push(o, o)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 1))
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1))
    g.setAttribute('aOwner', new THREE.Float32BufferAttribute(owner, 1))
    return {
      geom: g,
      uniforms: {
        uTime: { value: 0 },
        uActive: { value: -1 },
        uColor: { value: new THREE.Color(brand.copper) },
        uNavy: { value: new THREE.Color(brand.navy) },
      },
    }
  }, [edges])
  useEffect(() => () => geom.dispose(), [geom])
  uniforms.uActive.value = active
  useFrame((_, dt) => {
    if (scrollState.visible.ai && !scrollState.reducedMotion) uniforms.uTime.value += Math.min(dt, 0.05)
  })
  return (
    <lineSegments geometry={geom}>
      <shaderMaterial vertexShader={lineVert} fragmentShader={lineFrag} uniforms={uniforms} transparent depthWrite={false} />
    </lineSegments>
  )
}

function InnerNodes({ nodes }: { nodes: THREE.Vector3[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    nodes.forEach((p, i) => {
      const s = 0.045 + ((i * 37) % 10) * 0.004
      m.makeScale(s, s, s).setPosition(p)
      ref.current!.setMatrixAt(i, m)
      ref.current!.setColorAt(i, c.set(i % 5 === 0 ? brand.copper : i % 2 ? brand.navy : '#ffffff'))
    })
    ref.current!.instanceMatrix.needsUpdate = true
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true
  }, [nodes])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, nodes.length]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.25} metalness={0.3} />
    </instancedMesh>
  )
}

function UseCaseNode({ pos, index, active, onSelect, label }: { pos: THREE.Vector3; index: number; active: boolean; onSelect: (i: number) => void; label: string }) {
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const ref = useRef<THREE.Group>(null)
  useFrame((s, dt) => {
    if (!ref.current || !scrollState.visible.ai) return
    const target = active ? 1.6 : hover ? 1.3 : 1
    const k = damp(ref.current.scale.x, target, 8, Math.min(dt, 0.05))
    ref.current.scale.setScalar(k)
    const halo = ref.current.children[1] as THREE.Mesh
    halo.lookAt(s.camera.position)
  })
  return (
    <group
      ref={ref}
      position={pos}
      name={label}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(index)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      <mesh>
        <sphereGeometry args={[0.13, 24, 16]} />
        <meshStandardMaterial color={brand.copper} emissive={brand.copperLight} emissiveIntensity={active ? 1.4 : 0.5} metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh>
        <ringGeometry args={[0.2, 0.225, 40]} />
        <meshBasicMaterial color={active ? brand.copper : brand.navy} transparent opacity={active || hover ? 0.9 : 0.35} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh visible={false}>
        <sphereGeometry args={[0.38, 8, 8]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}

const pVert = /* glsl */ `
  uniform float uTime;
  attribute float aAngle;
  attribute float aPhase;
  varying float vA;
  void main() {
    float t = fract(aPhase + uTime * 0.12);
    vec3 p;
    if (t < 0.72) {
      float k = t / 0.72;
      float r = mix(5.4, 0.9, k);
      p = vec3(cos(aAngle) * r, 0.06, -sin(aAngle) * r);
    } else {
      float k = (t - 0.72) / 0.28;
      float r = mix(0.9, 0.15, k);
      p = vec3(cos(aAngle + k * 3.0) * r, mix(0.6, 2.4, k), -sin(aAngle + k * 3.0) * r);
    }
    vA = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.9, t);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = 7.0 * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const pFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.1, d) * vA * 0.9);
  }
`

function DataParticles({ count }: { count: number }) {
  const { geom, uniforms } = useMemo(() => {
    const ang: number[] = []
    const ph: number[] = []
    const pos: number[] = []
    for (let i = 0; i < count; i++) {
      const ch = i % 10
      // matches the radial floor channels authored in create_ai_infrastructure.py
      ang.push(THREE.MathUtils.degToRad(-114 + ch * 25.3) + Math.PI / 2)
      ph.push(((i * 0.618034) % 1 + Math.floor(i / 10) * 0.031) % 1)
      pos.push(0, 0, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aAngle', new THREE.Float32BufferAttribute(ang, 1))
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 7)
    return { geom: g, uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(brand.copper) } } }
  }, [count])
  useEffect(() => () => geom.dispose(), [geom])
  useFrame((_, dt) => {
    if (scrollState.visible.ai && !scrollState.reducedMotion) uniforms.uTime.value += Math.min(dt, 0.05)
  })
  return (
    <points geometry={geom}>
      <shaderMaterial vertexShader={pVert} fragmentShader={pFrag} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  )
}

function Stage() {
  const { scene } = useGLTF(MODELS.ai)
  // the overhead cable ring competes with the network visual — keep the stage calm
  const ring = scene.getObjectByName('AI_CableRing')
  if (ring) ring.visible = false
  return <primitive object={scene} />
}

function Brain({ active, onSelect, labels }: { active: number; onSelect: (i: number) => void; labels: string[] }) {
  const net = useNetwork()
  const group = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (!group.current || !scrollState.visible.ai || scrollState.reducedMotion) return
    group.current.rotation.y += Math.min(dt, 0.05) * (active >= 0 ? 0.03 : 0.08)
  })
  return (
    <group ref={group} position={CENTER}>
      <InnerNodes nodes={net.nodes} />
      <Connections edges={net.edges} active={active} />
      {net.outer.map((p, i) => (
        <UseCaseNode key={i} pos={p} index={i} active={active === i} onSelect={onSelect} label={labels[i]} />
      ))}
    </group>
  )
}

function Rig() {
  const sp = useRef(0)
  const look = useMemo(() => new THREE.Vector3(0, 1.9, 0), [])
  useFrame((state, rawDt) => {
    if (!scrollState.visible.ai) return
    const dt = Math.min(rawDt, 0.05)
    sp.current = scrollState.reducedMotion ? scrollState.progress.ai : damp(sp.current, scrollState.progress.ai, 4, dt)
    const p = sp.current
    const a = lerp(-0.45, 0.35, p) + (scrollState.reducedMotion ? 0 : scrollState.pointer.x * 0.1)
    const r = lerp(12.5, 9.2, p)
    state.camera.position.set(Math.sin(a) * r, lerp(5.2, 3.4, p) + (scrollState.reducedMotion ? 0 : scrollState.pointer.y * 0.2), Math.cos(a) * r)
    state.camera.lookAt(look)
  })
  return null
}

export default function AIScene({ active, onSelect, labels }: { active: number; onSelect: (i: number) => void; labels: string[] }) {
  const mobile = useIsMobile()
  return (
    <SceneView label="ai" className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={mobile ? 52 : 36} position={[0, 5, 12]} near={0.1} far={80} />
      <color attach="background" args={['#f2f1f4']} />
      <fog attach="fog" args={['#f2f1f4', 16, 34]} />
      <StudioEnvironment intensity={0.8} />
      <hemisphereLight args={['#ffffff', '#d9d8e6', 0.7]} />
      <directionalLight position={[4, 8, 6]} intensity={1.2} color="#fffaf3" />
      <pointLight position={[0, 2.5, 0]} intensity={8} distance={7} color="#edb579" />
      <ErrorBoundary label="ai-stage" fallback={null}>
        <Stage />
      </ErrorBoundary>
      <Brain active={active} onSelect={onSelect} labels={labels} />
      <DataParticles count={mobile ? 160 : 360} />
      <Rig />
    </SceneView>
  )
}

useGLTF.preload(MODELS.ai)
