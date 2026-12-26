'use client'
import { type RefObject, useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { clamp, useFrame, usePointer } from './draw'
import { partsOf, Trails } from './trail'

/** One logo as slabs of light that slide together as it comes into view. With `around`, they stop at the edges of that element. */
export function Slabs({ mark, size = 0.78, around }: { mark: MarkName; size?: number; around?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const art = useRef<Trails | null>(null)
  const soft = useRef(0)
  const open = useRef(0)
  const pointer = usePointer()
  useFrame(ref, (c, t, calm) => {
    art.current ??= new Trails(c)
    const box = c.getBoundingClientRect()
    const w = c.clientWidth
    const h = c.clientHeight
    const want = calm ? 1 : clamp((innerHeight * 1.02 - box.top) / (Math.min(innerHeight, h) * 0.95))
    soft.current += (want - soft.current) * (calm ? 1 : 0.1)
    const m = pointer(c, calm)
    open.current += (m[2] - open.current) * 0.08
    const s = around ? Math.min(w * 0.00165, h * 0.00098) : (Math.min(w, h) / 1000) * (size / 0.6)
    const inner = around?.current ? around.current.offsetHeight / 2 + 26 - 32 * s : 0
    const head = (1 - soft.current) ** 2.4 * h * 1.1 + (around ? inner : open.current * 34 * s)
    art.current.draw(
      partsOf(mark).map((part, i) => ({ part, s, head, tail: Math.hypot(w, h) * 1.6, x: w / 2 + m[3] * (i % 2 ? 8 : -8), y: h / 2 })),
      Math.min(w, h) * (around ? 0.1 : 0.15),
      t,
      [m[0], m[1], m[2]],
    )
  })
  return <canvas ref={ref} className="slabs" aria-hidden="true" />
}
