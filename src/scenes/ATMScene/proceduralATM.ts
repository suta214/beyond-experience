import * as THREE from 'three'
import type { PartKey } from './atmParts'

/**
 * Procedural fallback ATM, used only if atm-machine.glb cannot be loaded.
 * Same part names, positions and explode vectors as the Blender model
 * (blender/bx_atm.py), in three.js Y-up coordinates.
 */
const M = (name: string, color: string, metalness = 0, roughness = 0.5, emissive?: string, ei = 0) => {
  const m = new THREE.MeshStandardMaterial({ color, metalness, roughness })
  m.name = name
  if (emissive) {
    m.emissive.set(emissive)
    m.emissiveIntensity = ei
  }
  return m
}

export function buildProceduralATM(): THREE.Group {
  const mat = {
    white: M('BX_WhitePaint', '#F3F2EE', 0, 0.34),
    navy: M('BX_NavyPaint', '#252044', 0.35, 0.36),
    copper: M('BX_Copper', '#D99450', 1, 0.26),
    glow: M('BX_CopperGlow', '#EDB579', 0, 0.4, '#EDB579', 4),
    satin: M('BX_SatinAluminium', '#D9DAE0', 1, 0.32),
    dark: M('BX_DarkSteel', '#4B4A57', 0.85, 0.46),
    black: M('BX_BlackGlass', '#0C0B14', 0, 0.06),
    screen: M('BX_Screen', '#1B1838', 0, 0.18, '#2D2858', 1.2),
    pcb: M('BX_CircuitBoard', '#1E1B3A', 0.1, 0.55),
    grey: M('BX_LightGrey', '#EDEDF2', 0, 0.6),
    plate: M('BX_LogoPlate', '#FAF9F6', 0, 0.5),
  }
  type Box = [w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, rx?: number]
  const root = new THREE.Group()
  root.name = 'ATM_Root'
  const part = (key: PartKey, explode: THREE.Vector3Tuple, boxes: Box[]) => {
    const g = new THREE.Group()
    g.name = `ATM_${key}`
    g.userData = { part_key: key, explode }
    for (const [w, h, d, x, y, z, m, rx = 0] of boxes) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      mesh.position.set(x, y, z)
      mesh.rotation.x = rx
      g.add(mesh)
    }
    root.add(g)
  }
  const deg = THREE.MathUtils.degToRad
  part('Enclosure', [0, 0, 0], [
    [0.05, 1.54, 0.8, -0.345, 0.84, 0, mat.navy],
    [0.05, 1.54, 0.8, 0.345, 0.84, 0, mat.navy],
    [0.74, 0.05, 0.82, 0, 1.635, 0, mat.white],
    [0.7, 0.07, 0.74, 0, 0.035, -0.01, mat.black],
  ])
  part('Safe', [0, 0, 0], [[0.6, 0.55, 0.03, 0, 0.365, -0.325, mat.dark], [0.6, 0.03, 0.64, 0, 0.105, -0.02, mat.dark]])
  part('CashCassettes', [0, -0.04, 0.4], [0, 1, 2, 3].map((i) => [0.5, 0.1, 0.52, 0, 0.175 + i * 0.12, 0.01, mat.satin] as Box))
  part('CashDispenser', [0, 0.06, 0.3], [
    [0.5, 0.2, 0.46, 0, 0.76, -0.04, mat.dark],
    [0.34, 0.075, 0.035, 0, 0.86, 0.412, mat.navy],
  ])
  part('FrontPanel', [0, 0, 0.55], [
    [0.64, 0.86, 0.04, 0, 0.5, 0.38, mat.white],
    [0.64, 0.5, 0.04, 0, 1.23, 0.37, mat.white],
    [0.64, 0.035, 0.2, 0, 0.985, 0.47, mat.satin, deg(9)],
  ])
  part('Topper', [0, 0.26, 0.5], [
    [0.64, 0.12, 0.09, 0, 1.545, 0.355, mat.navy],
    [0.54, 0.008, 0.006, 0, 1.502, 0.402, mat.glow],
    [0.3, 0.06, 0.002, 0, 1.56, 0.401, mat.plate],
  ])
  part('Screen', [0, 0.2, 1], [
    [0.4, 0.31, 0.024, 0, 1.235, 0.395, mat.black, deg(-8)],
    [0.36, 0.27, 0.002, 0, 1.236, 0.408, mat.screen, deg(-8)],
  ])
  part('Keypad', [0, -0.04, 1], [[0.21, 0.03, 0.165, 0.055, 1.01, 0.47, mat.dark, deg(9)]])
  part('CardReader', [0.34, 0.04, 0.88], [[0.08, 0.11, 0.05, 0.268, 1.06, 0.41, mat.navy]])
  part('ReceiptPrinter', [-0.36, 0.04, 0.84], [[0.08, 0.06, 0.04, -0.268, 1.05, 0.405, mat.navy]])
  part('Electronics', [0.46, 0.06, -0.06], [[0.012, 0.26, 0.34, 0.24, 1.22, -0.12, mat.pcb]])
  part('Connectivity', [-0.04, 0.5, -0.06], [[0.16, 0.035, 0.1, -0.14, 1.4, -0.22, mat.navy], [0.1, 0.02, 0.1, -0.18, 1.665, -0.2, mat.copper]])
  part('RearPanel', [0, 0, -0.6], [[0.64, 1.5, 0.03, 0, 0.84, -0.395, mat.grey]])
  return root
}
