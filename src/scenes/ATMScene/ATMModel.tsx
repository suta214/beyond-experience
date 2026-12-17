import { useGLTF } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { ErrorBoundary } from '../../components/three/ErrorBoundary'
import { makeCanvasTexture, paintATMScreen, paintLogoPlate } from '../../components/three/screens'
import { onLogoReady } from '../../components/ui/logoStatus'
import { MODELS } from '../../config/assets'
import { useI18n } from '../../i18n/context'
import { PART_KEYS, type ATMHandle, type ATMPart, type PartKey } from './atmParts'
import { buildProceduralATM } from './proceduralATM'

type GroupProps = ThreeElements['group']
interface Props extends GroupProps {
  onReady?: (h: ATMHandle) => void
}

/**
 * Per-instance copy of a glTF material. Clearcoat materials (MeshPhysicalMaterial)
 * cost far more per pixel; on the large fascia and cabinet surfaces the visual
 * gain is small, so they become standard PBR materials with a slightly lower
 * roughness to keep the lacquered look.
 */
function toStandard(src: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const phys = src as THREE.MeshPhysicalMaterial
  if (!phys.isMeshPhysicalMaterial) return src.clone()
  const m = new THREE.MeshStandardMaterial()
  THREE.MeshStandardMaterial.prototype.copy.call(m, src)
  m.roughness = Math.max(0.04, src.roughness - phys.clearcoat * 0.08)
  return m
}

/** Clone a source scene with per-instance materials and build the part handle. */
function prepare(source: THREE.Object3D) {
  const root = source.clone(true)
  root.updateMatrixWorld(true)
  const handle: ATMHandle = { root, parts: {} }
  const screenTex = makeCanvasTexture(1024, 768)
  let plateTex: ReturnType<typeof makeCanvasTexture> | null = null
  const plateMats: THREE.MeshStandardMaterial[] = []

  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const src = mesh.material as THREE.MeshStandardMaterial
    const m = toStandard(src)
    if (m.name === 'BX_Screen') {
      m.map = screenTex.tex
      m.emissiveMap = screenTex.tex
      m.emissive.set('#ffffff')
      m.emissiveIntensity = 1
      m.color.set('#ffffff')
      m.roughness = 0.15
      m.userData.isScreen = true
    }
    if (m.name === 'BX_LogoPlate') plateMats.push(m)
    mesh.material = m
  })

  for (const key of PART_KEYS) {
    const obj = root.getObjectByName(`ATM_${key}`)
    if (!obj) continue
    const mats: THREE.MeshStandardMaterial[] = []
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) mats.push(mesh.material as THREE.MeshStandardMaterial)
    })
    const e = (obj.userData.explode as number[] | undefined) ?? [0, 0, 0]
    const box = new THREE.Box3().setFromObject(obj)
    const part: ATMPart = {
      key: key as PartKey,
      obj,
      base: obj.position.clone(),
      explode: new THREE.Vector3(e[0], e[1], e[2]),
      mats,
      baseEmissive: mats.map((m) => m.emissive.clone()),
      baseEmissiveIntensity: mats.map((m) => m.emissiveIntensity),
      center: box.getCenter(new THREE.Vector3()),
    }
    handle.parts[key] = part
  }

  // Original logo on the header plate, when the logo file is available.
  const applyLogo = () => {
    if (!plateMats.length) return
    plateTex = makeCanvasTexture(1000, 200)
    if (paintLogoPlate(plateTex.ctx)) {
      plateMats.forEach((m) => {
        m.map = plateTex!.tex
        m.needsUpdate = true
      })
    }
  }

  const dispose = () => {
    screenTex.tex.dispose()
    plateTex?.tex.dispose()
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) (mesh.material as THREE.Material).dispose()
    })
  }
  return { root, handle, screenTex, applyLogo, dispose }
}

function ATMInstance({ source, onReady, ...props }: Props & { source: THREE.Object3D }) {
  const { t } = useI18n()
  const inst = useMemo(() => prepare(source), [source])

  useEffect(() => {
    onReady?.(inst.handle)
    onLogoReady(inst.applyLogo)
    return inst.dispose
  }, [inst, onReady])

  // (Re)paint the touchscreen for the current language once fonts are ready.
  useEffect(() => {
    let alive = true
    const paint = () => {
      if (!alive) return
      paintATMScreen(inst.screenTex.ctx, t.screen)
      inst.screenTex.tex.needsUpdate = true
    }
    paint()
    document.fonts?.ready.then(paint)
    return () => {
      alive = false
    }
  }, [inst, t])

  return <primitive object={inst.root} {...props} />
}

function ATMFromGLB(props: Props) {
  const { scene } = useGLTF(MODELS.atm)
  return <ATMInstance source={scene} {...props} />
}

function ATMProcedural(props: Props) {
  const source = useMemo(buildProceduralATM, [])
  return <ATMInstance source={source} {...props} />
}

/** The conceptual ATM: Blender GLB when available, procedural geometry otherwise. */
export function ATMModel(props: Props) {
  return (
    <ErrorBoundary label="atm-model" fallback={<ATMProcedural {...props} />}>
      <ATMFromGLB {...props} />
    </ErrorBoundary>
  )
}

useGLTF.preload(MODELS.atm)
