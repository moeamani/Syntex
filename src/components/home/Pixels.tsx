'use client'
import { useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { PIXELS } from '@/content/pixel'
import { clamp, drawMark, fit, lamps, smooth, useFrame, usePointer } from './draw'

const rand = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const AROUND: MarkName[] = ['design', 'frontend', 'marketing', 'backend', 'seo']
const N = 22
const rgb = (c: string) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.map(Number))
const hue = ([r, g, b]: number[]) => {
  const m = Math.max(r, g, b)
  const d = m - Math.min(r, g, b)
  if (d < 30) return 9
  return ((m === r ? (g - b) / d + 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) + (m === r && b > g ? -6 : 0)
}
type Flyer = { x: number; y: number; to: number[]; from: number[]; mark: number; u: number; v: number; a: number; b: number }
let flyers: Flyer[] | null = null
/** Every square of the pixel logo gets a home in one of the other logos, matched by colour. */
function plan() {
  if (flyers) return flyers
  const cells = AROUND.flatMap((name, mark) =>
    lamps(name, N).flatMap((c, i) => (c ? [{ mark, u: (i % N) - N / 2, v: Math.floor(i / N) - N / 2, from: rgb(c), h: 0 }] : [])),
  ).map((c) => ({ ...c, h: hue(c.from) }))
  cells.sort((a, b) => a.h - b.h)
  const goal = PIXELS.map(([x, y, c]) => ({ x, y, to: rgb(c), h: hue(rgb(c)) })).sort((a, b) => a.h - b.h)
  flyers = goal.map((g, i) => ({ ...g, ...cells[Math.floor((i / goal.length) * cells.length)], x: g.x, y: g.y, to: g.to, a: rand(i, 4), b: rand(i, 5) }))
  return flyers
}

/** All the logos on screen come apart and become one. */
export function Gather({ a, b }: { a: string; b: [string, string] }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const soft = useRef(0)
  useFrame(ref, (el, t, calm) => {
    if (!canvas.current) return
    const { ctx, w, h } = fit(canvas.current)
    const box = el.getBoundingClientRect()
    const want = calm ? 1 : -box.top / Math.max(1, box.height - innerHeight * 1.45)
    soft.current += (want - soft.current) * (calm ? 1 : 0.12)
    const p = soft.current
    el.style.setProperty('--a', String((1 - smooth(0.2, 0.34, p)) * smooth(-0.35, -0.05, p)))
    el.style.setProperty('--b', String(smooth(0.68, 0.84, p) * (1 - smooth(1, 1.07, p))))
    el.dataset.at = p > 0.7 ? '1' : '0'
    const tall = w / h < 0.9
    const s = (h * (tall ? 0.4 : 0.5)) / 620
    const cy = h * (tall ? 0.36 : 0.37)
    const cell = Math.min(w * (tall ? 0.27 : 0.17), h * 0.26) / N
    const turn = calm ? 0 : t * 0.045 + p * 0.5
    const near = 1 - smooth(-0.7, 0.02, p)
    for (const f of plan()) {
      const angle = (f.mark / AROUND.length) * 6.2832 - 1.57 + turn
      const rx = w * (tall ? 0.35 : 0.385) * (1 + near * 0.5)
      const ry = h * (tall ? 0.37 : 0.34) * (1 + near * 0.5)
      const bob = Math.sin(t * 0.8 + f.mark * 2) * 5
      const x0 = w / 2 + Math.cos(angle) * rx + f.u * cell
      const y0 = h * 0.47 + Math.sin(angle) * ry + f.v * cell + bob
      const x1 = w / 2 + (f.x - 495) * s
      const y1 = cy + (f.y - 495) * s
      const k = smooth(0, 1, clamp((p - 0.2 - f.a * 0.2 - (f.mark / AROUND.length) * 0.06) / 0.34))
      const arc = Math.sin(k * Math.PI)
      const x = x0 + (x1 - x0) * k + arc * (f.b - 0.5) * w * 0.22
      const y = y0 + (y1 - y0) * k + arc * (f.a - 0.5) * h * 0.3
      const z = (cell * 0.8) * (1 - k) + 10.4 * s * k
      ctx.globalAlpha = 1 - near
      ctx.fillStyle = `rgb(${f.from.map((c, i) => Math.round(c + (f.to[i] - c) * k)).join(' ')})`
      ctx.fillRect(x, y, z, z)
    }
  })
  return (
    <section className="gather" ref={ref} data-mark="hq" data-at="0">
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        <h2>
          <span className="ga">{a} </span>
          <span className="gb">
            {b[0]} <em>{b[1]}</em>
          </span>
        </h2>
      </div>
    </section>
  )
}
