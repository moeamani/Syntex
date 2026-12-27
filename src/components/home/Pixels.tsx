'use client'
import { useRef } from 'react'
import { type MarkName, MARKS } from '@/content/marks'
import { PIXELS } from '@/content/pixel'
import { clamp, drawMark, fit, lamps, smooth, useFrame } from './draw'

const rand = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const rgb = (c: string) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.map(Number))
/** The Syntex logo in its own two colours: gold above, grey below. */
const GOLD = rgb(MARKS.hq[1].c)
const GREY = rgb(MARKS.hq[0].c)
const AROUND: MarkName[] = ['design', 'frontend', 'marketing', 'backend', 'seo']
const N = 22
const hue = ([r, g, b]: number[]) => {
  const m = Math.max(r, g, b)
  const d = m - Math.min(r, g, b)
  if (d < 30) return 9
  return ((m === r ? (g - b) / d + 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) + (m === r && b > g ? -6 : 0)
}
type Flyer = { x: number; y: number; to: number[]; from: number[]; mark: number; u: number; v: number; a: number; b: number }
let flyers: Flyer[] | null = null
/** Every square of the pixel logo gets a home in one of the other logos. The colours of the drawing in Figma decide which, so neighbours travel together. */
function plan() {
  if (flyers) return flyers
  const cells = AROUND.flatMap((name, mark) =>
    lamps(name, N).flatMap((c, i) => (c ? [{ mark, u: (i % N) - N / 2, v: Math.floor(i / N) - N / 2, from: rgb(c), h: 0 }] : [])),
  ).map((c) => ({ ...c, h: hue(c.from) }))
  cells.sort((a, b) => a.h - b.h)
  const goal = PIXELS.map(([x, y, c]) => ({ x, y, to: y < 495 ? GOLD : GREY, h: hue(rgb(c)) })).sort((a, b) => a.h - b.h)
  flyers = goal.map((g, i) => ({ ...g, ...cells[Math.floor((i / goal.length) * cells.length)], x: g.x, y: g.y, to: g.to, a: rand(i, 4), b: rand(i, 5) }))
  return flyers
}

/** Seconds: the words stay, then the logos come apart and the new one stands. */
const WAIT = 1.7
const FLY = 4

/** All the logos on screen come apart and become one. It plays by itself once it fills the screen, and scrolling on only hurries it. */
export function Gather({ a, b }: { a: string; b: [string, string] }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const soft = useRef<number | null>(null)
  const since = useRef<number | null>(null)
  useFrame(ref, (el, t, calm) => {
    if (!canvas.current) return
    const { ctx, w, h } = fit(canvas.current)
    const box = el.getBoundingClientRect()
    const H = innerHeight
    // How far the page is, up to the moment the gold circle starts to rise.
    const page = -box.top / Math.max(1, box.height - H * 1.45)
    if (box.top > H * 0.9) since.current = null
    else if (box.top < H * 0.12) since.current ??= t
    const own = since.current === null ? 0 : t - since.current
    const played = own < WAIT ? (own / WAIT) * 0.18 : 0.18 + clamp((own - WAIT) / FLY) * 0.82
    const want = calm ? 1 : box.top > 0 ? Math.max(-0.36 * (box.top / H), since.current === null ? -1 : played) : Math.max(played, page)
    soft.current = calm || soft.current === null ? want : soft.current + (want - soft.current) * 0.12
    const p = soft.current
    el.style.setProperty('--a', String((1 - smooth(0.2, 0.34, p)) * smooth(-0.35, -0.05, p)))
    el.style.setProperty('--b', String(smooth(0.68, 0.84, p) * (1 - smooth(1, 1.2, page))))
    el.dataset.at = p > 0.7 ? '1' : '0'
    const tall = w / h < 0.9
    const s = (h * (tall ? 0.4 : 0.5)) / 620
    const cy = h * (tall ? 0.36 : 0.37)
    const cell = Math.min(w * (tall ? 0.27 : 0.17), h * 0.26) / N
    const turn = calm ? 0 : t * 0.045 + p * 0.5
    const near = 1 - smooth(-0.7, 0.02, p)
    // Once every square is home, the steps along the edges melt into the logo itself.
    const whole = smooth(0.84, 0.98, p)
    for (const f of whole < 1 ? plan() : []) {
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
      ctx.globalAlpha = (1 - near) * (1 - whole)
      // Each square keeps the colour of its department until it is almost home, then switches.
      ctx.fillStyle = `rgb(${(k > 0.8 + f.b * 0.19 ? f.to : f.from).join(' ')})`
      ctx.fillRect(x, y, z, z)
    }
    if (whole > 0) {
      ctx.globalAlpha = whole
      ctx.translate(w / 2 - 500 * s, cy - 500 * s)
      ctx.scale(s, s)
      drawMark(ctx, 'hq')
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
