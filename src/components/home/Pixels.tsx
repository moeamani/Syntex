'use client'
import { useRef } from 'react'
import { type MarkName, MARKS } from '@/content/marks'
import { PIXELS } from '@/content/pixel'
import { Playhead } from '@/stage/play'
import { clamp, fit, lamps, smooth, useFrame, useHold, usePointer } from './draw'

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
/** The drawing in Figma is 1000 wide with squares of 10. Here two by two make one block, with a line between the blocks. */
const BLOCK = 20
const LEFT = 300
const TOP = 170
/** The logo is 20 blocks wide, and gold down to row 16. */
const WIDE = 20
const GREY_FROM = 16
type Goal = { x: number; y: number; right: number; low: number; to: number[]; h: number }
/** The blocks that the drawing fills at least half, each in four quarters. */
function blocks() {
  const found = new Map<string, string[]>()
  for (const [x, y, c] of PIXELS) {
    const key = `${Math.floor((x - LEFT) / BLOCK)},${Math.floor((y - TOP) / BLOCK)}`
    found.set(key, [...(found.get(key) ?? []), c])
  }
  return [...found].flatMap(([key, colors]): Goal[] => {
    if (colors.length < 2) return []
    const [x, y] = key.split(',').map(Number)
    return [0, 1, 2, 3].map((q) => ({ x, y, right: q & 1, low: q >> 1, to: y < GREY_FROM ? GOLD : GREY, h: hue(rgb(colors[q % colors.length])) }))
  })
}
type Flyer = Goal & { from: number[]; mark: number; u: number; v: number; a: number; b: number }
let flyers: Flyer[] | null = null
/** Every quarter of a block gets a home in one of the other logos. The colours of the drawing in Figma decide which, so neighbours travel together. */
function plan() {
  if (flyers) return flyers
  const cells = AROUND.flatMap((name, mark) =>
    lamps(name, N).flatMap((c, i) => (c ? [{ mark, u: (i % N) - N / 2, v: Math.floor(i / N) - N / 2, from: rgb(c), h: 0 }] : [])),
  ).map((c) => ({ ...c, h: hue(c.from) }))
  cells.sort((a, b) => a.h - b.h)
  const goals = blocks().sort((a, b) => a.h - b.h)
  flyers = goals.map((g, i) => ({ ...cells[Math.floor((i / goals.length) * cells.length)], ...g, a: rand(i, 4), b: rand(i, 5) }))
  return flyers
}

/** The story from 0 to 1: the words stay until here, then the squares fly. And how much of it passes in a second. */
const WORDS = 0.2
const RATE = { arrive: 0.95, words: 0.15, fly: 0.24 }
/** The height of the section, and how much of its end lies below the rising gold circle (`.last` in home.css), in screens. */
const HIGH = 2.3
const RISE = 1.45
/** From here on the logo is easy to recognise, and the page may go on. */
const BUILT = 0.7

/** All the logos on screen come apart and build the Syntex logo out of their squares. Reaching the section starts it. It plays once, at its own speed, and the page only leaves once the logo can be recognised. */
export function Gather({ a, b }: { a: string; b: [string, string] }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const play = useRef<Playhead>(null)
  const before = useRef(0)
  const pointer = usePointer()
  useFrame(ref, (el, t, calm) => {
    if (!canvas.current) return
    const { ctx, w, h } = fit(canvas.current)
    if (!play.current) {
      play.current = new Playhead()
      play.current.jump(-1)
    }
    const box = el.getBoundingClientRect()
    const H = innerHeight
    const dt = Math.min(0.05, Math.max(0, t - before.current))
    before.current = t
    // How far the page is, up to the moment the gold circle starts to rise.
    const page = -box.top / Math.max(1, box.height - H * RISE)
    const now = play.current.at ?? -1
    if (calm) play.current.jump(1)
    else if (box.top > H * 0.95) play.current.jump(-1)
    else if (box.top < H * 0.45) {
      const rate = now < 0 ? RATE.arrive : now < WORDS ? RATE.words : RATE.fly
      // A visitor who scrolls on makes it hurry a little.
      play.current.go(1, rate * (1 + 1.4 * clamp((page - now) * 2.5)), dt)
    }
    const p = play.current.at ?? -1
    el.style.setProperty('--a', String((1 - smooth(0.2, 0.34, p)) * smooth(-0.35, -0.05, p)))
    el.style.setProperty('--b', String(smooth(0.68, 0.84, p) * (1 - smooth(1, 1.3, page))))
    el.dataset.at = p > 0.7 ? '1' : '0'
    const m = pointer(canvas.current, calm)
    const tall = w / h < 0.9
    const cy = h * (tall ? 0.36 : 0.37)
    // Blocks in whole screen pixels: every line between them is equally wide, the edges are sharp and the gold stays pure.
    const grid = Math.min(2, devicePixelRatio || 1)
    const snap = (v: number) => Math.round(v * grid) / grid
    const pitch = snap((h * (tall ? 0.4 : 0.5)) / 31)
    const block = pitch - Math.max(1 / grid, snap(pitch * 0.085))
    const half = snap(block / 2)
    const left = snap(w / 2) - (WIDE / 2) * pitch
    const top = snap(cy) - GREY_FROM * pitch
    const cell = Math.min(w * (tall ? 0.27 : 0.17), h * 0.26) / N
    const turn = calm ? 0 : t * 0.045 + p * 0.5
    const near = 1 - smooth(-0.7, 0.02, p)
    // Once the logo stands, a light runs over its squares now and then.
    const light = calm || p < 0.95 ? -99 : ((t * 0.42) % 2.6) * 75 - 20
    for (const f of plan()) {
      const angle = (f.mark / AROUND.length) * 6.2832 - 1.57 + turn
      const rx = w * (tall ? 0.35 : 0.385) * (1 + near * 0.5)
      const ry = h * (tall ? 0.37 : 0.34) * (1 + near * 0.5)
      const bob = Math.sin(t * 0.8 + f.mark * 2) * 5
      const x0 = w / 2 + Math.cos(angle) * rx + f.u * cell
      const y0 = h * 0.47 + Math.sin(angle) * ry + f.v * cell + bob
      // This quarter in the finished block.
      const x1 = left + f.x * pitch + (f.right ? half : 0)
      const y1 = top + f.y * pitch + (f.low ? half : 0)
      const w1 = f.right ? block - half : half
      const h1 = f.low ? block - half : half
      const k = smooth(0, 1, clamp((p - 0.2 - f.a * 0.2 - (f.mark / AROUND.length) * 0.06) / 0.34))
      const arc = Math.sin(k * Math.PI)
      let x = x0 + (x1 - x0) * k + arc * (f.b - 0.5) * w * 0.22
      let y = y0 + (y1 - y0) * k + arc * (f.a - 0.5) * h * 0.3
      const z = cell * 0.8 * (1 - k)
      // The squares make room for the pointer.
      const dx = x - m[0]
      const dy = y - m[1]
      const push = m[2] * Math.exp(-(dx * dx + dy * dy) / 5200) * 26 * (0.4 + f.b)
      if (push > 0.05) {
        const d = Math.hypot(dx, dy) || 1
        x += (dx / d) * push
        y += (dy / d) * push
      }
      ctx.globalAlpha = 1 - near
      // Each square keeps the colour of its department until it is almost home, then switches.
      const c = k > 0.8 + f.b * 0.19 ? f.to : f.from
      const glow = Math.exp(-(((f.x + f.y - light) / 4.5) ** 2)) * 60
      ctx.fillStyle = glow > 1 ? `rgb(${c.map((v) => Math.round(Math.min(255, v + glow))).join(' ')})` : `rgb(${c.join(' ')})`
      ctx.fillRect(x, y, z + w1 * k, z + h1 * k)
    }
  })
  useHold(ref, (el) => ((play.current?.at ?? -1) >= BUILT ? Infinity : (el.offsetHeight * (HIGH - RISE) * 0.9) / HIGH))
  return (
    <section className="gather" style={{ height: `${HIGH * 100}svh` }} ref={ref} data-mark="hq" data-at="0">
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
