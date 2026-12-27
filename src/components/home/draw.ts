'use client'
import { type RefObject, useEffect, useRef } from 'react'
import { getDirector } from '@/stage/director'
import type { Hold } from '@/stage/guide'
import { type MarkName, MARKS, STROKE } from '@/content/marks'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const isCalm = () => document.documentElement.classList.contains('calm')

/** Drops the resolution of the drawn scenes on slower machines, never the picture. */
export const pace = { k: 1, slow: 0.016, count: 0, last: 0 }
function tick(now: number) {
  if (now === pace.last) return
  const dt = Math.min(0.1, (now - pace.last) / 1000)
  pace.last = now
  pace.slow = pace.slow * 0.95 + dt * 0.05
  if (++pace.count > 90 && pace.slow > 0.023 && pace.k > 0.6) {
    pace.k *= 0.85
    pace.count = 0
  }
}

/** Runs every frame while the element is near the window. With reduced motion, only when the page scrolls. */
export function useFrame<T extends HTMLElement>(ref: RefObject<T | null>, draw: (el: T, time: number, calm: boolean) => void) {
  const latest = useRef(draw)
  useEffect(() => {
    latest.current = draw
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let id = 0
    let near = false
    let lastY = -1
    let lastW = 0
    const loop = (now: number) => {
      id = near ? requestAnimationFrame(loop) : 0
      tick(now)
      const calm = isCalm()
      if (calm && lastY === scrollY && lastW === innerWidth) return
      lastY = scrollY
      lastW = innerWidth
      latest.current(el, calm ? 0 : now / 1000, calm)
    }
    const seen = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      lastY = -1
      if (near && !id) id = requestAnimationFrame(loop)
    }, { rootMargin: '15%' })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(id)
    }
  }, [ref])
}

/** Match the canvas to its box. Returns its size in CSS pixels. */
export function fit(c: HTMLCanvasElement, max = 2) {
  const k = Math.min(max, devicePixelRatio || 1)
  const w = c.clientWidth
  const h = c.clientHeight
  const W = Math.round(w * k)
  const H = Math.round(h * k)
  if (c.width !== W || c.height !== H) {
    c.width = W
    c.height = H
  }
  const ctx = c.getContext('2d')!
  ctx.setTransform(k, 0, 0, k, 0, 0)
  ctx.clearRect(0, 0, w, h)
  return { ctx, w, h }
}

export function drawMark(ctx: CanvasRenderingContext2D, name: MarkName) {
  ctx.lineWidth = STROKE
  for (const s of MARKS[name]) {
    ctx.strokeStyle = s.c
    ctx.stroke(new Path2D(s.d))
  }
}

const cache = new Map<string, (string | null)[]>()
/** A logo sampled for a square dot screen: one colour per lamp, or null where it is off. */
export function lamps(name: MarkName, n: number) {
  const key = `${name}${n}`
  const known = cache.get(key)
  if (known) return known
  const k = 6
  const c = document.createElement('canvas')
  c.width = c.height = n * k
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.scale((n * k) / 660, (n * k) / 660)
  ctx.translate(-170, -170)
  drawMark(ctx, name)
  const px = ctx.getImageData(0, 0, n * k, n * k).data
  const out: (string | null)[] = []
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let on = 0
      let best = 0
      for (let j = 0; j < k; j++)
        for (let i = 0; i < k; i++) {
          const at = ((y * k + j) * n * k + x * k + i) * 4
          if (px[at + 3] > 128) {
            on++
            best = at
          }
        }
      out.push(on > (k * k) / 2 ? `rgb(${px[best]} ${px[best + 1]} ${px[best + 2]})` : null)
    }
  cache.set(key, out)
  return out
}

/** The pointer inside an element, eased: x, y, how present it is, and how far it leans from the middle (-1 to 1). */
export function usePointer() {
  const raw = useRef({ x: 0, y: 0, on: false })
  const at = useRef([-999, -999, 0, 0, 0] as [number, number, number, number, number])
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') raw.current = { x: e.clientX, y: e.clientY, on: true }
    }
    const gone = () => {
      raw.current.on = false
    }
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', gone)
    return () => {
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', gone)
    }
  }, [])
  return useRef((el: Element, calm: boolean) => {
    const { x, y, on } = raw.current
    const b = el.getBoundingClientRect()
    const v = at.current
    const inside = !calm && on && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom
    const px = x - b.left
    const py = y - b.top
    if (v[2] < 0.02 && inside) {
      v[0] = px
      v[1] = py
    }
    v[0] += (px - v[0]) * 0.14
    v[1] += (py - v[1]) * 0.14
    v[2] += ((inside ? 1 : 0) - v[2]) * 0.07
    v[3] += ((inside ? (px / b.width) * 2 - 1 : 0) - v[3]) * 0.05
    v[4] += ((inside ? (py / b.height) * 2 - 1 : 0) - v[4]) * 0.05
    return v
  }).current
}

/** Lets a scene hold the page while it plays. It answers in pixels, from the top of its section. */
export function useHold<T extends HTMLElement>(ref: RefObject<T | null>, hold: (el: T) => [up: number, down: number]) {
  const latest = useRef(hold)
  useEffect(() => {
    latest.current = hold
  })
  useEffect(() => {
    const guide = getDirector()?.guide
    if (!guide) return
    const ask: Hold = () => {
      const el = ref.current
      if (!el) return [-Infinity, Infinity]
      const top = el.getBoundingClientRect().top + scrollY
      const [up, down] = latest.current(el)
      return [top + up, top + down]
    }
    guide.holds.add(ask)
    return () => {
      guide.holds.delete(ask)
    }
  }, [ref])
}
