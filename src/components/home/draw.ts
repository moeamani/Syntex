'use client'
import { type RefObject, useEffect, useRef } from 'react'
import { type MarkName, MARKS, STROKE } from '@/content/marks'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const isCalm = () => document.documentElement.classList.contains('calm')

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
    const p = new Path2D(s.d)
    if (s.fill) {
      ctx.fillStyle = s.c
      ctx.fill(p)
    } else {
      ctx.strokeStyle = s.c
      ctx.stroke(p)
    }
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
