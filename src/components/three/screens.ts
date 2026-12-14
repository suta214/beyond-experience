/**
 * Canvas painters for in-scene displays (ATM touchscreen, video wall, monitors).
 * Textures are CanvasTextures with flipY=false because they are applied to
 * glTF geometry (glTF UV origin is top-left).
 */
import * as THREE from 'three'
import { brand, fonts } from '../../config/brand'
import type { Dictionary } from '../../i18n/en'
import { fleetKpis, type SimState } from '../../data/simulation'
import { getLogoImage } from '../ui/logoStatus'

export function makeCanvasTexture(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const tex = new THREE.CanvasTexture(canvas)
  tex.flipY = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { canvas, ctx: canvas.getContext('2d')!, tex }
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function ribbons(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineCap = 'round'
  ctx.lineWidth = h * 0.035
  const g1 = ctx.createLinearGradient(0, 0, w, 0)
  g1.addColorStop(0, 'rgba(250,249,246,0)')
  g1.addColorStop(1, 'rgba(250,249,246,0.22)')
  ctx.strokeStyle = g1
  ctx.beginPath()
  ctx.moveTo(-20, h * 0.95)
  ctx.bezierCurveTo(w * 0.25, h * 0.55, w * 0.6, h * 0.42, w + 20, h * 0.6)
  ctx.stroke()
  const g2 = ctx.createLinearGradient(0, 0, w, 0)
  g2.addColorStop(0, 'rgba(217,148,80,0)')
  g2.addColorStop(1, 'rgba(237,181,121,0.85)')
  ctx.strokeStyle = g2
  ctx.lineWidth = h * 0.022
  ctx.beginPath()
  ctx.moveTo(0, h * 1.02)
  ctx.bezierCurveTo(w * 0.3, h * 0.72, w * 0.62, h * 0.62, w + 10, h * 0.72)
  ctx.stroke()
  ctx.restore()
}

/** Draw the original logo contained (never stretched) inside a box. */
export function drawLogoContained(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const img = getLogoImage()
  if (!img) return false
  const s = Math.min(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * s
  const dh = img.naturalHeight * s
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  return true
}

/** ATM welcome screen (static; repainted on language change / font load). */
export function paintATMScreen(ctx: CanvasRenderingContext2D, t: Dictionary['screen']) {
  const { width: w, height: h } = ctx.canvas
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, brand.navyDeep)
  bg.addColorStop(1, '#2d2858')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ribbons(ctx, w, h)

  ctx.fillStyle = brand.copperLight
  ctx.font = `600 ${h * 0.03}px ${fonts.display}`
  ctx.textBaseline = 'top'
  ctx.fillText('● ONLINE', w * 0.07, h * 0.07)

  ctx.fillStyle = brand.ivory
  ctx.font = `500 ${h * 0.13}px ${fonts.display}`
  ctx.fillText(t.welcome, w * 0.07, h * 0.16)
  ctx.globalAlpha = 0.72
  ctx.font = `400 ${h * 0.045}px ${fonts.sans}`
  ctx.fillText(t.insert, w * 0.07, h * 0.32)
  ctx.globalAlpha = 1

  const labels = [t.withdraw, t.balance, t.deposit, t.more]
  const bw = w * 0.4
  const bh = h * 0.13
  labels.forEach((label, i) => {
    const x = w * 0.07 + (i % 2) * (bw + w * 0.06)
    const y = h * 0.5 + Math.floor(i / 2) * (bh + h * 0.05)
    rr(ctx, x, y, bw, bh, bh * 0.3)
    ctx.fillStyle = i === 0 ? brand.copper : 'rgba(250,249,246,0.08)'
    ctx.fill()
    ctx.strokeStyle = i === 0 ? brand.copper : 'rgba(250,249,246,0.25)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = i === 0 ? brand.navyDeep : brand.ivory
    ctx.font = `500 ${h * 0.045}px ${fonts.display}`
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x + bw * 0.1, y + bh / 2)
  })
  ctx.textBaseline = 'top'
  ctx.globalAlpha = 0.45
  ctx.fillStyle = brand.ivory
  ctx.font = `400 ${h * 0.028}px ${fonts.sans}`
  ctx.fillText('Concept interface · demo', w * 0.07, h * 0.92)
  ctx.globalAlpha = 1
}

/** Logo plate on the ATM header: the original logo on ivory, aspect preserved. */
export function paintLogoPlate(ctx: CanvasRenderingContext2D) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = brand.ivory
  ctx.fillRect(0, 0, w, h)
  return drawLogoContained(ctx, w * 0.08, h * 0.14, w * 0.84, h * 0.72)
}

const statusColor = (s: string) =>
  s === 'operational' ? brand.status.operational : s === 'warning' ? brand.status.warning : brand.status.offline

/** Video wall: network map · availability · alerts. 2048×512 canvas. */
export function paintVideoWall(ctx: CanvasRenderingContext2D, s: SimState, t: Dictionary, time: number) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = '#121027'
  ctx.fillRect(0, 0, w, h)
  const pad = 36
  const k = fleetKpis(s)

  // panel frames
  const panels = [
    [pad, pad, w * 0.36, h - pad * 2],
    [w * 0.36 + pad * 2, pad, w * 0.27, h - pad * 2],
    [w * 0.63 + pad * 3, pad, w * 0.37 - pad * 4, h - pad * 2],
  ]
  panels.forEach(([x, y, pw, ph]) => {
    rr(ctx, x, y, pw, ph, 18)
    ctx.fillStyle = '#1b1838'
    ctx.fill()
    ctx.strokeStyle = 'rgba(237,181,121,0.18)'
    ctx.lineWidth = 2
    ctx.stroke()
  })
  ctx.textBaseline = 'top'
  const title = (txt: string, x: number, y: number) => {
    ctx.fillStyle = brand.copperLight
    ctx.font = `600 22px ${fonts.display}`
    ctx.fillText(txt.toUpperCase(), x, y)
  }

  // 1 — network map
  const [mx, my, mw, mh] = panels[0]
  title(t.ecosystem.flows, mx + 24, my + 20)
  const cx = mx + mw / 2
  const cy = my + mh / 2 + 18
  s.terminals.forEach((term, i) => {
    const a = (i / s.terminals.length) * Math.PI * 2
    const r = (i % 2 ? 0.36 : 0.27) * mh
    const x = cx + Math.cos(a) * r * 1.9
    const y = cy + Math.sin(a) * r
    ctx.strokeStyle = term.status === 'offline' ? 'rgba(184,67,59,0.35)' : 'rgba(217,148,80,0.35)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(x, y)
    ctx.stroke()
    if (term.status !== 'offline') {
      const p = (time * 0.35 + i * 0.17) % 1
      ctx.fillStyle = brand.copperLight
      ctx.beginPath()
      ctx.arc(x + (cx - x) * p, y + (cy - y) * p, 3.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = statusColor(term.status)
    ctx.beginPath()
    ctx.arc(x, y, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = brand.copper
  ctx.beginPath()
  ctx.arc(cx, cy, 20, 0, Math.PI * 2)
  ctx.fill()

  // 2 — availability ring
  const [ax, ay, aw, ah] = panels[1]
  title(t.control.kpis.availability, ax + 24, ay + 20)
  const rcx = ax + aw / 2
  const rcy = ay + ah / 2 + 20
  const R = ah * 0.3
  ctx.lineWidth = 22
  ctx.strokeStyle = 'rgba(250,249,246,0.08)'
  ctx.beginPath()
  ctx.arc(rcx, rcy, R, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = brand.copper
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(rcx, rcy, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * k.availability) / 100)
  ctx.stroke()
  ctx.lineCap = 'butt'
  ctx.fillStyle = brand.ivory
  ctx.font = `500 64px ${fonts.display}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${k.availability.toFixed(1)}%`, rcx, rcy)
  ctx.font = `400 22px ${fonts.sans}`
  ctx.globalAlpha = 0.6
  ctx.fillText(`${k.online}/${k.total} ${t.control.kpis.online.toLowerCase()}`, rcx, rcy + R + 44)
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'

  // 3 — alerts + activity
  const [lx, ly, lw, lh] = panels[2]
  title(`${t.control.alerts} · ${s.alerts.length}`, lx + 24, ly + 20)
  s.alerts.slice(0, 5).forEach((a, i) => {
    const y = ly + 70 + i * 50
    ctx.fillStyle = statusColor(a.severity === 'offline' ? 'offline' : 'warning')
    ctx.fillRect(lx + 24, y + 6, 8, 26)
    ctx.fillStyle = brand.ivory
    ctx.font = `500 22px ${fonts.display}`
    ctx.fillText(a.terminalId, lx + 46, y + 2)
    ctx.globalAlpha = 0.65
    ctx.font = `400 19px ${fonts.sans}`
    ctx.fillText(t.incidents[a.incident], lx + 46, y + 28)
    ctx.globalAlpha = 1
  })
  const bars = s.activity.slice(-28)
  const bw = (lw - 48) / bars.length
  bars.forEach((v, i) => {
    const bh = (v / 50) * 90
    ctx.fillStyle = i === bars.length - 1 ? brand.copperLight : 'rgba(217,148,80,0.5)'
    ctx.fillRect(lx + 24 + i * bw, ly + lh - 24 - bh, bw - 4, bh)
  })
  ctx.globalAlpha = 0.4
  ctx.fillStyle = brand.ivory
  ctx.font = `400 16px ${fonts.sans}`
  ctx.fillText(t.meta.simulated.toUpperCase(), w - 240, h - 30)
  ctx.globalAlpha = 1
}

/** Operator monitor: compact chart + terminal grid. 512×300 canvas. */
export function paintMonitor(ctx: CanvasRenderingContext2D, s: SimState, t: Dictionary) {
  const { width: w, height: h } = ctx.canvas
  ctx.fillStyle = '#f6f5f2'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = brand.navy
  ctx.fillRect(0, 0, w, 34)
  ctx.fillStyle = brand.ivory
  ctx.font = `600 15px ${fonts.display}`
  ctx.textBaseline = 'middle'
  ctx.fillText(t.control.consoleTitle.toUpperCase(), 14, 17)
  ctx.fillStyle = brand.copperLight
  ctx.fillText('DEMO', w - 56, 17)
  // grid of terminals
  s.terminals.forEach((term, i) => {
    const col = i % 8
    const row = Math.floor(i / 8)
    rr(ctx, 14 + col * 30, 50 + row * 30, 24, 24, 5)
    ctx.fillStyle = statusColor(term.status)
    ctx.fill()
  })
  // activity line
  const data = s.activity
  ctx.strokeStyle = brand.copper
  ctx.lineWidth = 3
  ctx.beginPath()
  data.forEach((v, i) => {
    const x = 14 + (i / (data.length - 1)) * (w - 28)
    const y = h - 20 - (v / 50) * 120
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  })
  ctx.stroke()
  const k = fleetKpis(s)
  ctx.fillStyle = brand.navy
  ctx.font = `500 34px ${fonts.display}`
  ctx.textBaseline = 'top'
  ctx.fillText(`${k.availability.toFixed(1)}%`, 272, 48)
  ctx.font = `400 14px ${fonts.sans}`
  ctx.fillStyle = '#5a5772'
  ctx.fillText(t.control.kpis.availability, 274, 88)
  ctx.fillText(`${t.control.kpis.incidents}: ${k.incidents}`, 274, 108)
}
