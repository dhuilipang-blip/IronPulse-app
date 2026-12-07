'use client'

import { useEffect, useRef } from 'react'

export function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const canvas = document.createElement('canvas')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.innerHTML = ''
    container.appendChild(canvas)

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(rect.width, 1)
      height = Math.max(rect.height, 1)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const particles = Array.from({ length: 48 }, (_, i) => ({
      angle: (i / 48) * Math.PI * 2,
      radius: 65 + (i % 4) * 24,
      yOffset: ((i % 7) - 3) * 14,
      speed: 0.004 + (i % 3) * 0.002,
      size: 1.5 + (i % 3) * 0.8,
    }))

    let t = 0
    const render = () => {
      t += 0.015
      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.5
      const cy = height * 0.5
      const scaleBase = Math.min(width, height) / 280

      // Core glow
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 110 * scaleBase)
      grad.addColorStop(0, 'rgba(198, 241, 53, 0.28)')
      grad.addColorStop(0.5, 'rgba(198, 241, 53, 0.06)')
      grad.addColorStop(1, 'rgba(198, 241, 53, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, 110 * scaleBase, 0, Math.PI * 2)
      ctx.fill()

      // 3D tilted wireframe rings
      const rings = [
        { r: 78 * scaleBase, tiltX: 0.65, rotZ: t * 0.7, alpha: 0.55 },
        { r: 102 * scaleBase, tiltX: -0.55, rotZ: -t * 0.5, alpha: 0.35 },
        { r: 52 * scaleBase, tiltX: 0.35, rotZ: t * 1.1, alpha: 0.8 },
      ]

      for (const ring of rings) {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(ring.rotZ)
        ctx.strokeStyle = `rgba(198, 241, 53, ${ring.alpha})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2
          const x = Math.cos(a) * ring.r
          const y = Math.sin(a) * ring.r * Math.cos(ring.tiltX)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
        ctx.restore()
      }

      // Orbiting 3D nodes
      for (const p of particles) {
        p.angle += p.speed
        const r = p.radius * scaleBase
        const x3d = Math.cos(p.angle) * r
        const z3d = Math.sin(p.angle) * r
        const y3d = p.yOffset * scaleBase + Math.sin(t + p.angle) * 6
        const perspective = 320 / (320 + z3d)
        const sx = cx + x3d * perspective
        const sy = cy + y3d * perspective
        const alpha = Math.max(0.15, Math.min(0.95, (z3d + r) / (2 * r)))

        ctx.fillStyle = `rgba(198, 241, 53, ${alpha})`
        ctx.beginPath()
        ctx.arc(sx, sy, p.size * perspective, 0, Math.PI * 2)
        ctx.fill()
      }

      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
    }
  }, [])

  return <div ref={containerRef} className="w-full h-full min-h-[240px]" />
}

export default HeroScene
