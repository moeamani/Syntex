'use client'
import { useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { clamp, smooth, useFrame, usePointer } from './draw'
import { partsOf, type Slab, Trails } from './trail'

/** How far each piece stands from its place in the logo while the words are on screen: x, y, then the size of the scene. */
const HOLD: Partial<Record<MarkName, { at: [number, number][]; size: number }>> = {
  design: { at: [[-330, -82], [340, 88]], size: 1 },
  frontend: { at: [[24, 0], [-24, 0]], size: 0.76 },
  backend: { at: [[42, 0], [-42, 0]], size: 0.94 },
  seo: { at: [[-96, 0], [96, 0]], size: 0.98 },
  marketing: { at: [[0, -132], [0, 26]], size: 0.94 },
}

type Row = { mark: MarkName; first: string; second: string; third: string; text: string }

/** The services. For each one a logo flies in piece by piece, and every piece leaves light behind it. */
export function Flight({ rows, title }: { rows: Row[]; title: string }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const art = useRef<Trails | null>(null)
  const soft = useRef<number | null>(null)
  const pointer = usePointer()
  useFrame(ref, (el, t, calm) => {
    if (!canvas.current) return
    art.current ??= new Trails(canvas.current)
    const box = el.getBoundingClientRect()
    const vh = innerHeight
    const want = (-box.top / Math.max(1, box.height - vh)) * rows.length
    soft.current = calm || soft.current === null || Math.abs(want - soft.current) > 1.2 ? want : soft.current + (want - soft.current) * 0.16
    const p = soft.current
    const w = canvas.current.clientWidth
    const h = canvas.current.clientHeight
    const tall = w / h < 0.9
    const m = pointer(canvas.current, calm)
    const far = Math.hypot(w, h) * 0.95
    const slabs: Slab[] = []
    const now = Math.round(clamp(p - 0.5, 0, rows.length - 1))
    rows.forEach((row, i) => {
      const last = i === rows.length - 1
      let x = p - i
      if (calm) x = i === now ? 0.5 : 9
      if (last && !calm) x = Math.min(x, 0.76)
      const line = el.querySelectorAll<HTMLElement>('.says')[i]
      line.classList.toggle('on', x > 0.06 && x < 0.8)
      line.style.setProperty('--x', String(clamp(x, 0, 1) - 0.45))
      if (x < -0.2 || x > 1.3) return
      const hold = HOLD[row.mark]!
      const s = (tall ? Math.min(w * 0.00125, h * 0.0007) : Math.min(w * 0.00077, h * 0.00126)) * hold.size
      const come = 1 - (1 - clamp((x + 0.2) / 0.5)) ** 3.2
      const go = clamp((x - 0.78) / 0.45) ** 2.1
      const head = far * (1 - come) + (0.45 - clamp(x, 0, 0.9)) * 70 * s - go * far * 1.7
      const tail = far * 1.6 + (head - far * 1.6) * smooth(0.86, 1.28, x)
      partsOf(row.mark).forEach((part, j) => {
        const [ox, oy] = hold.at[j]
        const k = tall ? 0.28 : 1
        const lean = (j ? -1 : 1) * 12
        slabs.push({ part, s, head, tail, x: w / 2 + ox * s * k + m[3] * lean, y: h * (tall ? 0.36 : 0.5) + oy * s * k + m[4] * lean })
      })
    })
    el.dataset.mark = rows[now].mark
    art.current.draw(slabs, Math.min(w, h) * (tall ? 0.13 : 0.092), t, [m[0], m[1], m[2]], tall ? 2 : 1.5)
  })
  return (
    <section className="flight" id="services" ref={ref} data-mark={rows[0].mark} style={{ '--n': rows.length } as React.CSSProperties}>
      <h2 className="sr-only">{title}</h2>
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        {rows.map((r) => (
          <div className="says" key={r.mark}>
            <h3>
              {[r.first, r.second, r.third].map((w, i) => (
                <span key={i}>
                  <i>{w}</i>{' '}
                </span>
              ))}
            </h3>
            <p>{r.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
