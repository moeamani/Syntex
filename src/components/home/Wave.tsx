'use client'
import { useRef } from 'react'
import { glow, type MarkName, MARKS } from '@/content/marks'
import { fit, useFrame } from './draw'

const COLORS = (Object.keys(MARKS) as MarkName[]).filter((m) => m !== 'backend').map(glow)
const DARK = '#121212'

/** Where dark meets light. The edge is printed in dots, and the first dots carry the department colours. */
export function Wave({ to }: { to: 'light' | 'dark' }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useFrame(ref, (c, t) => {
    const { ctx, w, h } = fit(c, 1.5)
    const s = w < 700 ? 7 : 9
    const cols = Math.ceil(w / s) + 1
    const rows = Math.ceil(h / s) + 1
    const shift = c.getBoundingClientRect().top * 0.0016 + t * 0.16
    const bright: [number, number, number, string][] = []
    ctx.fillStyle = DARK
    ctx.beginPath()
    for (let x = 0; x < cols; x++) {
      const u = (x * s) / Math.max(w, 900)
      const edge = h * (0.5 + 0.13 * Math.sin(u * 6.1 + shift * 1.7) + 0.075 * Math.sin(u * 13.7 - shift * 2.3) + 0.035 * Math.sin(u * 29 + shift * 3))
      for (let y = 0; y < rows; y++) {
        const far = (to === 'light' ? edge - y * s : y * s - edge) / (h * 0.3)
        // 0 at the last dot, 1 where the dots have closed into solid dark
        const v = far + 0.18
        if (v <= 0) continue
        if (v >= 1.02) {
          ctx.rect(x * s - 0.3, y * s - 0.3, s + 0.6, s + 0.6)
          continue
        }
        const r = Math.sqrt(v) * s * 0.72
        const pick = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
        if (v < 0.2 && Math.abs(pick) > 0.4) {
          bright.push([(x + 0.5) * s, (y + 0.5) * s, Math.max(r, s * 0.26), COLORS[Math.floor(Math.abs(pick) * 997) % COLORS.length]])
          continue
        }
        ctx.moveTo((x + 0.5) * s + r, (y + 0.5) * s)
        ctx.arc((x + 0.5) * s, (y + 0.5) * s, r, 0, 6.2832)
      }
    }
    ctx.fill()
    for (const [x, y, r, color] of bright) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 6.2832)
      ctx.fill()
    }
  })
  return <canvas ref={ref} className="wave" aria-hidden="true" />
}
