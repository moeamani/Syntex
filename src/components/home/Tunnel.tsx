'use client'
import { useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { clamp, fit, lamps, smooth, useFrame } from './draw'

const ORDER: MarkName[] = ['ideas', 'pm', 'design', 'motion', 'frontend', 'backend', 'data', 'security', 'seo', 'marketing', 'hq']
const GAP = 2.1
/** lamps along one side of a logo */
const N = 30

/** Scrolling flies the visitor through every department logo, down to the one of Syntex. */
export function Tunnel({ a, b }: { a: string; b: string }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useFrame(ref, (el, t) => {
    const { ctx, w, h } = fit(canvas.current!, 1.5)
    const box = el.getBoundingClientRect()
    const p = clamp(-box.top / Math.max(1, box.height - innerHeight))
    el.style.setProperty('--a', String(smooth(0.02, 0.1, p) * (1 - smooth(0.4, 0.48, p))))
    el.style.setProperty('--b', String(smooth(0.52, 0.6, p) * (1 - smooth(0.86, 0.95, p))))
    const eye = p * (ORDER.length - 1) * GAP - 1.6 * (1 - p) + 0.1 * Math.sin(t * 0.5)
    const f = Math.min(w, h) * 0.9
    const cx = w / 2
    const cy = h * 0.5
    // The walls: rings of dots going back.
    const wall = Math.max(1, w / h) * 0.86
    const step = 0.42
    ctx.fillStyle = '#8c8c8c'
    for (let i = 26; i > 0; i--) {
      const z = i * step - (((eye % step) + step) % step)
      if (z < 0.25) continue
      const k = f / z
      ctx.globalAlpha = clamp(1.05 - z / 10) * 0.55 * clamp(z * 1.4)
      const r = clamp(k * 0.0045, 0.4, 3)
      ctx.beginPath()
      for (let j = -8; j <= 8; j++) {
        const u = j / 8
        for (const [x, y] of [[u * wall, -0.86], [u * wall, 0.86], [-wall, u * 0.86], [wall, u * 0.86]]) {
          const X = cx + x * k
          const Y = cy + y * k
          if (X < -4 || Y < -4 || X > w + 4 || Y > h + 4) continue
          ctx.moveTo(X + r, Y)
          ctx.arc(X, Y, r, 0, 6.2832)
        }
      }
      ctx.fill()
    }
    // The logos in lamps, far to near, each with its reflection on the floor.
    for (let i = ORDER.length - 1; i >= 0; i--) {
      const z = 1.6 + i * GAP - eye
      if (z < 0.14 || z > 7) continue
      const near = i === ORDER.length - 1 ? 1 : smooth(0.3, 1.15, z)
      const alpha = near * (1 - smooth(1.8, 7, z)) ** 1.6
      const cell = ((f / z) * 1.05) / N
      const lit = lamps(ORDER[i], N)
      const paths = new Map<string, Path2D>()
      for (let k = 0; k < lit.length; k++) {
        const color = lit[k]
        if (!color) continue
        const x = cx + ((k % N) + 0.5 - N / 2) * cell
        const y = cy + (Math.floor(k / N) + 0.5 - N / 2) * cell
        if (x < -cell || x > w + cell) continue
        let path = paths.get(color)
        if (!path) paths.set(color, (path = new Path2D()))
        const r = cell * 0.4
        path.moveTo(x + r, y)
        path.arc(x, y, r, 0, 6.2832)
      }
      for (const [color, path] of paths) {
        ctx.fillStyle = color
        ctx.globalAlpha = alpha * 0.14
        ctx.save()
        ctx.translate(0, 2 * cy + (f / z) * 1.3)
        ctx.scale(1, -1)
        ctx.fill(path)
        ctx.restore()
        ctx.globalAlpha = alpha
        ctx.fill(path)
      }
    }
    ctx.globalAlpha = 1
  })
  return (
    <section className="tunnel" ref={ref} data-mark="hq">
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        <p className="ta">{a}</p>
        <p className="tb">{b}</p>
      </div>
    </section>
  )
}
