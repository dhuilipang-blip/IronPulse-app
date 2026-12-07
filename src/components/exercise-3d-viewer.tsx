'use client'

import { useEffect, useRef, useState } from 'react'
import { MotionType, MuscleGroup } from '@/lib/fitness-data'

type Vec3 = [number, number, number]

export function Exercise3DViewer({
  motion,
  muscle,
  compact = false,
}: {
  motion: MotionType
  muscle: MuscleGroup
  compact?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(false)
  const yawRef = useRef(0.65)
  const pitchRef = useRef(0.18)
  const draggingRef = useRef(false)
  const lastMouseRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let phase = 0

    const project = (p: Vec3, w: number, h: number): [number, number, number] => {
      const cy = Math.cos(yawRef.current)
      const sy = Math.sin(yawRef.current)
      const cp = Math.cos(pitchRef.current)
      const sp = Math.sin(pitchRef.current)

      const x1 = p[0] * cy - p[2] * sy
      const z1 = p[0] * sy + p[2] * cy
      const y2 = p[1] * cp - z1 * sp
      const z2 = p[1] * sp + z1 * cp

      const fov = compact ? 235 : 350
      const dist = 4.1
      const scale = fov / (dist + z2)
      return [w * 0.5 + x1 * scale, h * 0.54 - y2 * scale, scale]
    }

    // Dibuja cápsula 3D con volumen, sombreado y brillo muscular
    const drawLimb3D = (
      a: Vec3,
      b: Vec3,
      w: number,
      h: number,
      radius: number,
      isActive: boolean
    ) => {
      const [x1, y1, s1] = project(a, w, h)
      const [x2, y2, s2] = project(b, w, h)
      const rAvg = Math.max(3, (radius * (s1 + s2)) / 175)

      const angle = Math.atan2(y2 - y1, x2 - x1)
      const nx = -Math.sin(angle) * rAvg * 0.35
      const ny = Math.cos(angle) * rAvg * 0.35

      ctx.save()
      // Sombra base oscura para dar volumen 3D
      ctx.strokeStyle = isActive ? '#3f520d' : '#1b202b'
      ctx.lineWidth = rAvg * 2.15
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x1 - nx * 0.6, y1 - ny * 0.6)
      ctx.lineTo(x2 - nx * 0.6, y2 - ny * 0.6)
      ctx.stroke()

      // Cuerpo principal del músculo
      if (isActive) {
        ctx.shadowColor = 'rgba(198, 241, 53, 0.55)'
        ctx.shadowBlur = 14
      }
      ctx.strokeStyle = isActive ? '#a3cc29' : '#3a4252'
      ctx.lineWidth = rAvg * 1.85
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()

      // Brillo especular superior (efecto iluminación 3D)
      ctx.shadowBlur = 0
      ctx.strokeStyle = isActive ? '#e3ff7a' : '#647087'
      ctx.lineWidth = rAvg * 0.55
      ctx.beginPath()
      ctx.moveTo(x1 + nx * 0.7, y1 + ny * 0.7)
      ctx.lineTo(x2 + nx * 0.7, y2 + ny * 0.7)
      ctx.stroke()
      ctx.restore()
    }

    const drawSphere3D = (p: Vec3, w: number, h: number, radius: number, color: string, hi: string) => {
      const [x, y, s] = project(p, w, h)
      const r = Math.max(2.5, (radius * s) / 90)
      const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
      grad.addColorStop(0, hi)
      grad.addColorStop(0.65, color)
      grad.addColorStop(1, '#11141b')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(rect.width, 1)
      const h = Math.max(rect.height, 1)
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      if (!paused) phase += 0.048
      const rep = (Math.sin(phase) + 1) * 0.5

      // Suelo 3D con perspectiva
      ctx.strokeStyle = 'rgba(198, 241, 53, 0.08)'
      ctx.lineWidth = 1
      for (let g = -1.2; g <= 1.21; g += 0.4) {
        const [ax, ay] = project([g, -1.1, -1.2], w, h)
        const [bx, by] = project([g, -1.1, 1.2], w, h)
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()

        const [cx, cy] = project([-1.2, -1.1, g], w, h)
        const [dx, dy] = project([1.2, -1.1, g], w, h)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(dx, dy)
        ctx.stroke()
      }

      // Postura base
      let hip: Vec3 = [0, -0.05, 0]
      let chest: Vec3 = [0, 0.56, 0]
      let head: Vec3 = [0, 0.87, 0]
      let lShoulder: Vec3 = [-0.27, 0.52, 0]
      let rShoulder: Vec3 = [0.27, 0.52, 0]
      let lElbow: Vec3 = [-0.36, 0.2, 0.06]
      let rElbow: Vec3 = [0.36, 0.2, 0.06]
      let lHand: Vec3 = [-0.36, -0.08, 0.12]
      let rHand: Vec3 = [0.36, -0.08, 0.12]
      let lHip: Vec3 = [-0.15, -0.05, 0]
      let rHip: Vec3 = [0.15, -0.05, 0]
      let lKnee: Vec3 = [-0.17, -0.56, 0.04]
      let rKnee: Vec3 = [0.17, -0.56, 0.04]
      let lFoot: Vec3 = [-0.17, -1.08, 0.04]
      let rFoot: Vec3 = [0.17, -1.08, 0.04]

      let showBar = false
      let barLeft: Vec3 = [-0.65, 0, 0]
      let barRight: Vec3 = [0.65, 0, 0]
      let showDumbbells = false
      let showBench = false
      let showCable = false
      let cableAnchor: Vec3 = [0, 1.05, 0.85]

      if (motion === 'bench_press' || motion === 'incline_press' || motion === 'skullcrusher') {
        showBench = true
        const inc = motion === 'incline_press' ? 0.24 : 0
        hip = [0, -0.36, -0.24]
        chest = [0, -0.36 + inc, 0.35]
        head = [0, -0.32 + inc * 1.25, 0.63]
        lShoulder = [-0.27, -0.36 + inc, 0.32]
        rShoulder = [0.27, -0.36 + inc, 0.32]
        const pushY = -0.18 + inc + rep * 0.46
        lElbow = [-0.42, -0.33 + inc + rep * 0.22, 0.25]
        rElbow = [0.42, -0.33 + inc + rep * 0.22, 0.25]
        lHand = [-0.34, pushY, 0.32]
        rHand = [0.34, pushY, 0.32]
        lHip = [-0.15, -0.36, -0.24]
        rHip = [0.15, -0.36, -0.24]
        lKnee = [-0.2, -0.45, -0.68]
        rKnee = [0.2, -0.45, -0.68]
        lFoot = [-0.22, -1.08, -0.68]
        rFoot = [0.22, -1.08, -0.68]
        showBar = true
        barLeft = [-0.68, pushY, 0.32]
        barRight = [0.68, pushY, 0.32]
      } else if (motion === 'fly') {
        showBench = true
        hip = [0, -0.36, -0.24]
        chest = [0, -0.36, 0.35]
        head = [0, -0.32, 0.63]
        lShoulder = [-0.27, -0.36, 0.32]
        rShoulder = [0.27, -0.36, 0.32]
        const spread = 0.64 - rep * 0.5
        const heightY = -0.28 + rep * 0.48
        lElbow = [-spread * 0.85, heightY - 0.05, 0.32]
        rElbow = [spread * 0.85, heightY - 0.05, 0.32]
        lHand = [-spread, heightY, 0.32]
        rHand = [spread, heightY, 0.32]
        lHip = [-0.15, -0.36, -0.24]
        rHip = [0.15, -0.36, -0.24]
        lKnee = [-0.2, -0.45, -0.68]
        rKnee = [0.2, -0.45, -0.68]
        lFoot = [-0.22, -1.08, -0.68]
        rFoot = [0.22, -1.08, -0.68]
        showDumbbells = true
      } else if (motion === 'dips') {
        const dip = rep * 0.32
        hip = [0, -0.15 - dip, -0.05]
        chest = [0, 0.46 - dip, 0.08]
        head = [0, 0.76 - dip, 0.12]
        lShoulder = [-0.28, 0.42 - dip, 0.06]
        rShoulder = [0.28, 0.42 - dip, 0.06]
        lHand = [-0.36, 0.05, 0]
        rHand = [0.36, 0.05, 0]
        lElbow = [-0.42, 0.26 - dip * 0.65, -0.16]
        rElbow = [0.42, 0.26 - dip * 0.65, -0.16]
        lHip = [-0.14, -0.15 - dip, -0.05]
        rHip = [0.14, -0.15 - dip, -0.05]
        lKnee = [-0.15, -0.58 - dip * 0.7, -0.18]
        rKnee = [0.15, -0.58 - dip * 0.7, -0.18]
        lFoot = [-0.15, -0.92 - dip * 0.5, -0.35]
        rFoot = [0.15, -0.92 - dip * 0.5, -0.35]
      } else if (motion === 'squat' || motion === 'lunge') {
        const drop = rep * 0.44
        hip = [0, -0.05 - drop, -0.14 * rep]
        chest = [0, 0.56 - drop * 0.92, 0.14 * rep]
        head = [0, 0.86 - drop * 0.9, 0.18 * rep]
        lShoulder = [-0.27, 0.52 - drop * 0.92, 0.12 * rep]
        rShoulder = [0.27, 0.52 - drop * 0.92, 0.12 * rep]
        lElbow = [-0.42, 0.28 - drop * 0.92, 0.05]
        rElbow = [0.42, 0.28 - drop * 0.92, 0.05]
        lHand = [-0.38, 0.55 - drop * 0.92, 0.02]
        rHand = [0.38, 0.55 - drop * 0.92, 0.02]
        lHip = [-0.16, -0.05 - drop, -0.14 * rep]
        rHip = [0.16, -0.05 - drop, -0.14 * rep]
        lKnee = [-0.22, -0.56 - drop * 0.35, 0.28 * rep]
        rKnee = [0.22, -0.56 - drop * 0.35, motion === 'lunge' ? -0.35 : 0.28 * rep]
        lFoot = [-0.22, -1.08, 0.1]
        rFoot = [0.22, -1.08, motion === 'lunge' ? -0.45 : 0.1]
        showBar = motion === 'squat'
        showDumbbells = motion === 'lunge'
        barLeft = [-0.72, 0.56 - drop * 0.92, 0.04]
        barRight = [0.72, 0.56 - drop * 0.92, 0.04]
      } else if (motion === 'leg_press') {
        showBench = true
        hip = [0, -0.45, -0.32]
        chest = [0, -0.08, -0.62]
        head = [0, 0.18, -0.78]
        lShoulder = [-0.25, -0.08, -0.6]
        rShoulder = [0.25, -0.08, -0.6]
        lHand = [-0.34, -0.38, -0.35]
        rHand = [0.34, -0.38, -0.35]
        lElbow = [-0.34, -0.24, -0.5]
        rElbow = [0.34, -0.24, -0.5]
        lHip = [-0.16, -0.45, -0.32]
        rHip = [0.16, -0.45, -0.32]
        const press = rep * 0.42
        lKnee = [-0.2, -0.28 + press * 0.3, 0.05 + press * 0.25]
        rKnee = [0.2, -0.28 + press * 0.3, 0.05 + press * 0.25]
        lFoot = [-0.2, 0.18 + press * 0.32, 0.28 + press * 0.42]
        rFoot = [0.2, 0.18 + press * 0.32, 0.28 + press * 0.42]
      } else if (motion === 'calf_raise') {
        const rise = rep * 0.14
        hip = [0, -0.05 + rise, 0]
        chest = [0, 0.56 + rise, 0]
        head = [0, 0.87 + rise, 0]
        lShoulder = [-0.27, 0.52 + rise, 0]
        rShoulder = [0.27, 0.52 + rise, 0]
        lElbow = [-0.32, 0.2 + rise, 0.04]
        rElbow = [0.32, 0.2 + rise, 0.04]
        lHand = [-0.32, -0.1 + rise, 0.06]
        rHand = [0.32, -0.1 + rise, 0.06]
        lHip = [-0.15, -0.05 + rise, 0]
        rHip = [0.15, -0.05 + rise, 0]
        lKnee = [-0.17, -0.56 + rise, 0.03]
        rKnee = [0.17, -0.56 + rise, 0.03]
        lFoot = [-0.17, -1.08 + rise * 0.6, 0.12]
        rFoot = [0.17, -1.08 + rise * 0.6, 0.12]
        showDumbbells = true
      } else if (motion === 'deadlift' || motion === 'rdl' || motion === 'barbell_row') {
        const bend = motion === 'barbell_row' ? 0.65 : 1 - rep
        hip = [0, -0.06, -0.18 * bend]
        chest = [0, 0.56 - bend * 0.38, 0.45 * bend]
        head = [0, 0.84 - bend * 0.45, 0.65 * bend]
        lShoulder = [-0.27, 0.52 - bend * 0.38, 0.42 * bend]
        rShoulder = [0.27, 0.52 - bend * 0.38, 0.42 * bend]
        const pullUp = motion === 'barbell_row' ? rep * 0.25 : 0
        const handY = -0.05 - bend * 0.45 + pullUp
        const handZ = 0.24 + bend * 0.18
        lElbow = [-0.34, handY + 0.26 + pullUp * 0.3, handZ - 0.12]
        rElbow = [0.34, handY + 0.26 + pullUp * 0.3, handZ - 0.12]
        lHand = [-0.3, handY, handZ]
        rHand = [0.3, handY, handZ]
        lHip = [-0.15, -0.06, -0.18 * bend]
        rHip = [0.15, -0.06, -0.18 * bend]
        lKnee = [-0.16, -0.57, 0.06 * bend]
        rKnee = [0.16, -0.57, 0.06 * bend]
        showBar = true
        barLeft = [-0.7, handY, handZ]
        barRight = [0.7, handY, handZ]
      } else if (motion === 'cable_row') {
        showBench = true
        showCable = true
        cableAnchor = [0, -0.1, 0.95]
        const pull = rep * 0.36
        hip = [0, -0.35, -0.35]
        chest = [0, 0.22, -0.38 - rep * 0.12]
        head = [0, 0.52, -0.4 - rep * 0.14]
        lShoulder = [-0.26, 0.18, -0.36 - rep * 0.1]
        rShoulder = [0.26, 0.18, -0.36 - rep * 0.1]
        lHand = [-0.12, -0.05, 0.22 - pull]
        rHand = [0.12, -0.05, 0.22 - pull]
        lElbow = [-0.3, -0.02, -0.06 - pull * 1.15]
        rElbow = [0.3, -0.02, -0.06 - pull * 1.15]
        lHip = [-0.15, -0.35, -0.35]
        rHip = [0.15, -0.35, -0.35]
        lKnee = [-0.18, -0.36, 0.15]
        rKnee = [0.18, -0.36, 0.15]
        lFoot = [-0.18, -0.36, 0.65]
        rFoot = [0.18, -0.36, 0.65]
      } else if (motion === 'pull_up' || motion === 'leg_raise') {
        const lift = motion === 'pull_up' ? rep * 0.34 : 0
        hip = [0, -0.25 + lift, 0]
        chest = [0, 0.36 + lift, 0]
        head = [0, 0.65 + lift, 0]
        lShoulder = [-0.27, 0.32 + lift, 0]
        rShoulder = [0.27, 0.32 + lift, 0]
        lHand = [-0.38, 0.92, 0]
        rHand = [0.38, 0.92, 0]
        lElbow = [-0.44 + rep * 0.06, 0.62 + lift * 0.4, 0.05]
        rElbow = [0.44 - rep * 0.06, 0.62 + lift * 0.4, 0.05]
        lHip = [-0.14, -0.25 + lift, 0]
        rHip = [0.14, -0.25 + lift, 0]
        const legUp = motion === 'leg_raise' ? rep * 0.55 : 0
        lKnee = [-0.15, -0.72 + lift + legUp, legUp * 0.85]
        rKnee = [0.15, -0.72 + lift + legUp, legUp * 0.85]
        lFoot = [-0.15, -1.06 + lift + legUp * 1.4, legUp * 1.4]
        rFoot = [0.15, -1.06 + lift + legUp * 1.4, legUp * 1.4]
        showBar = true
        barLeft = [-0.68, 0.92, 0]
        barRight = [0.68, 0.92, 0]
      } else if (motion === 'ohp') {
        const press = rep * 0.48
        lElbow = [-0.38, 0.34 + press * 0.55, 0.14]
        rElbow = [0.38, 0.34 + press * 0.55, 0.14]
        lHand = [-0.34, 0.56 + press, 0.1]
        rHand = [0.34, 0.56 + press, 0.1]
        showBar = true
        barLeft = [-0.68, 0.56 + press, 0.1]
        barRight = [0.68, 0.56 + press, 0.1]
      } else if (motion === 'lateral_raise') {
        const ang = rep * 1.38
        lElbow = [-0.27 - Math.sin(ang) * 0.34, 0.52 - Math.cos(ang) * 0.32, 0.04]
        rElbow = [0.27 + Math.sin(ang) * 0.34, 0.52 - Math.cos(ang) * 0.32, 0.04]
        lHand = [-0.27 - Math.sin(ang) * 0.64, 0.52 - Math.cos(ang) * 0.62, 0.08]
        rHand = [0.27 + Math.sin(ang) * 0.64, 0.52 - Math.cos(ang) * 0.62, 0.08]
        showDumbbells = true
      } else if (motion === 'face_pull') {
        showCable = true
        cableAnchor = [0, 0.78, 0.95]
        const pull = rep * 0.38
        lHand = [-0.14 - rep * 0.14, 0.72, 0.55 - pull]
        rHand = [0.14 + rep * 0.14, 0.72, 0.55 - pull]
        lElbow = [-0.32 - rep * 0.14, 0.62, 0.32 - pull * 0.9]
        rElbow = [0.32 + rep * 0.14, 0.62, 0.32 - pull * 0.9]
      } else if (motion === 'curl' || motion === 'hammer_curl') {
        const flex = rep * 2.15
        lElbow = [-0.3, 0.22, 0.04]
        rElbow = [0.3, 0.22, 0.04]
        lHand = [-0.3, 0.22 - Math.cos(flex) * 0.3, 0.04 + Math.sin(flex) * 0.3]
        rHand = [0.3, 0.22 - Math.cos(flex) * 0.3, 0.04 + Math.sin(flex) * 0.3]
        showDumbbells = true
      } else if (motion === 'tricep_pushdown') {
        showCable = true
        cableAnchor = [0, 0.98, 0.45]
        const ext = rep * 1.45
        lElbow = [-0.28, 0.24, 0.08]
        rElbow = [0.28, 0.24, 0.08]
        lHand = [-0.26, 0.24 + Math.cos(ext) * 0.28 - 0.14, 0.28 - rep * 0.14]
        rHand = [0.26, 0.24 + Math.cos(ext) * 0.28 - 0.14, 0.28 - rep * 0.14]
      } else if (motion === 'plank' || motion === 'crunch') {
        hip = [0, -0.78 + (motion === 'crunch' ? rep * 0.12 : 0), -0.1]
        chest = [0, -0.72 + (motion === 'crunch' ? rep * 0.38 : 0), 0.48]
        head = [0, -0.64 + (motion === 'crunch' ? rep * 0.52 : 0), 0.74]
        lShoulder = [-0.24, -0.72 + (motion === 'crunch' ? rep * 0.38 : 0), 0.45]
        rShoulder = [0.24, -0.72 + (motion === 'crunch' ? rep * 0.38 : 0), 0.45]
        lElbow = [-0.24, -1.04, 0.52]
        rElbow = [0.24, -1.04, 0.52]
        lHand = [-0.2, -1.04, 0.78]
        rHand = [0.2, -1.04, 0.78]
        lHip = [-0.14, -0.78, -0.1]
        rHip = [0.14, -0.78, -0.1]
        lKnee = [-0.14, -0.92, -0.58]
        rKnee = [0.14, -0.92, -0.58]
        lFoot = [-0.14, -1.06, -1.02]
        rFoot = [0.14, -1.06, -1.02]
      }

      // Banco 3D
      if (showBench) {
        drawLimb3D([0, -0.44, -0.45], [0, -0.44, 0.68], w, h, 14, false)
        drawLimb3D([0, -0.44, -0.35], [0, -1.08, -0.35], w, h, 5, false)
        drawLimb3D([0, -0.44, 0.55], [0, -1.08, 0.55], w, h, 5, false)
      }

      // Cable de polea 3D
      if (showCable) {
        const midHand: Vec3 = [
          (lHand[0] + rHand[0]) * 0.5,
          (lHand[1] + rHand[1]) * 0.5,
          (lHand[2] + rHand[2]) * 0.5,
        ]
        const [cx, cy] = project(cableAnchor, w, h)
        const [hx, hy] = project(midHand, w, h)
        ctx.strokeStyle = '#9ca3af'
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        drawSphere3D(cableAnchor, w, h, 7, '#374151', '#c6f135')
      }

      const isChest = muscle === 'Pecho'
      const isBack = muscle === 'Espalda'
      const isLegs = muscle === 'Piernas'
      const isShoulders = muscle === 'Hombros'
      const isBiceps = muscle === 'Bíceps'
      const isTriceps = muscle === 'Tríceps'
      const isCore = muscle === 'Core'

      // Piernas con volumen muscular (muslo + pantorrilla)
      drawLimb3D(lHip, lKnee, w, h, 10, isLegs)
      drawLimb3D(rHip, rKnee, w, h, 10, isLegs)
      drawLimb3D(lKnee, lFoot, w, h, 7.5, isLegs)
      drawLimb3D(rKnee, rFoot, w, h, 7.5, isLegs)

      // Cadera y Torso / Dorsal / Core
      drawLimb3D(lHip, rHip, w, h, 9, isCore || isLegs)
      drawLimb3D(hip, chest, w, h, 14, isCore || isBack)

      // Pectoral / Cintura escapular
      drawLimb3D(lShoulder, rShoulder, w, h, 11, isChest || isShoulders || isBack)
      if (isChest) {
        const midChest: Vec3 = [
          chest[0],
          chest[1] - 0.08,
          chest[2] + 0.06,
        ]
        drawLimb3D(lShoulder, midChest, w, h, 9, true)
        drawLimb3D(rShoulder, midChest, w, h, 9, true)
      }

      // Hombros (deltoides)
      drawSphere3D(
        lShoulder,
        w,
        h,
        8.5,
        isShoulders ? '#a3cc29' : '#3a4252',
        isShoulders ? '#e3ff7a' : '#647087'
      )
      drawSphere3D(
        rShoulder,
        w,
        h,
        8.5,
        isShoulders ? '#a3cc29' : '#3a4252',
        isShoulders ? '#e3ff7a' : '#647087'
      )

      // Brazos (Bíceps / Tríceps)
      const armActive = isBiceps || isTriceps
      drawLimb3D(lShoulder, lElbow, w, h, 7.5, armActive)
      drawLimb3D(rShoulder, rElbow, w, h, 7.5, armActive)
      drawLimb3D(lElbow, lHand, w, h, 6, isBiceps)
      drawLimb3D(rElbow, rHand, w, h, 6, isBiceps)

      // Cuello y Cabeza 3D
      drawLimb3D(chest, head, w, h, 6, false)
      drawSphere3D(head, w, h, 12, '#4b5563', '#9ca3af')

      // Barra olímpica o mancuernas 3D
      if (showBar) {
        drawLimb3D(barLeft, barRight, w, h, 3, false)
        drawSphere3D(barLeft, w, h, 11, '#1f2937', '#c6f135')
        drawSphere3D(barRight, w, h, 11, '#1f2937', '#c6f135')
      } else if (showDumbbells) {
        drawSphere3D(lHand, w, h, 7.5, '#1f2937', '#c6f135')
        drawSphere3D(rHand, w, h, 7.5, '#1f2937', '#c6f135')
      }

      animId = requestAnimationFrame(render)
    }

    render()
    return () => cancelAnimationFrame(animId)
  }, [motion, muscle, compact, paused])

  return (
    <div className="relative w-full h-full select-none">
      <canvas
        ref={canvasRef}
        onMouseDown={(e) => {
          draggingRef.current = true
          lastMouseRef.current = { x: e.clientX, y: e.clientY }
        }}
        onMouseMove={(e) => {
          if (!draggingRef.current) return
          const dx = e.clientX - lastMouseRef.current.x
          const dy = e.clientY - lastMouseRef.current.y
          yawRef.current += dx * 0.012
          pitchRef.current = Math.max(-0.6, Math.min(0.8, pitchRef.current + dy * 0.01))
          lastMouseRef.current = { x: e.clientX, y: e.clientY }
        }}
        onMouseUp={() => {
          draggingRef.current = false
        }}
        onMouseLeave={() => {
          draggingRef.current = false
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
      />
      {!compact && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-[#9ca3af]">
          <span>Arrastra para rotar 360° · Modelo anatómico 3D</span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-2.5 py-1 rounded-lg bg-[#0b0d10]/90 border border-[#2a313c] text-[#f3f4f6] hover:border-[#c6f135]"
          >
            {paused ? '▶ Reanudar' : '❚❚ Pausar'}
          </button>
        </div>
      )}
    </div>
  )
}
