'use client'
import { useRef } from 'react'
import { glow, type MarkName } from '@/content/marks'
import { clamp, fit, lamps, useFrame } from './draw'

const noise = (i: number) => {
  const v = Math.sin(i * 127.1) * 43758.5453
  return v - Math.floor(v)
}

/**
 * A square screen of round lamps that shows a logo, and changes from one to the next when it gets
 * several. The name of the logo goes to the nearest [data-name] and its colour to --c.
 */
export function Led({ marks, n = 24, every = 2.2, delay = 0, names, unlit = 0.07 }: { marks: MarkName[]; n?: number; every?: number; delay?: number; names?: Record<MarkName, string>; unlit?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const born = useRef(0)
  const said = useRef('')
  useFrame(ref, (c, t, calm) => {
    const { ctx, w } = fit(c)
    const cell = w / n
    if (!born.current && t) born.current = t
    const age = calm ? 99 : t - born.current - delay
    // The first logo stays twice as long.
    const turn = calm ? 0 : Math.max(0, age / every - 1)
    const at = Math.floor(turn) % marks.length
    const now = marks[at]
    const before = turn < 1 ? null : marks[(at - 1 + marks.length) % marks.length]
    const f = marks.length > 1 && turn >= 1 ? (turn % 1) * every : age
    const a = lamps(now, n)
    const b = before && lamps(before, n)
    if (said.current !== now) {
      said.current = now
      const host = c.closest<HTMLElement>('[data-led]')
      host?.style.setProperty('--c', glow(now))
      const label = host?.querySelector('[data-name]')
      if (label && names) label.textContent = names[now]
    }
    const mid = (n - 1) / 2
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x
        const wait = Math.hypot(x - mid, y - mid) / n * 0.55 + noise(i) * 0.22
        const k = clamp((f - wait) / 0.22)
        const color = k >= 0.5 ? a[i] : b ? b[i] : null
        const flash = Math.sin(k * Math.PI)
        const pulse = color && !calm ? 0.94 + 0.06 * Math.sin(t * 2 + x * 0.4 + y * 0.3) : 1
        ctx.globalAlpha = color ? (k >= 0.5 ? clamp(k * 2 - 0.4, 0.2) : 1 - k) * pulse : unlit + flash * 0.25
        ctx.fillStyle = color ?? '#ECEBE6'
        ctx.beginPath()
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, cell * (color ? 0.42 : 0.2 + flash * 0.12), 0, 6.2832)
        ctx.fill()
      }
    ctx.globalAlpha = 1
  })
  return <canvas ref={ref} className="led" aria-hidden="true" />
}

/** The desk device the logos appear on. */
export function Device({ marks, names, label, n = 24 }: { marks: MarkName[]; names: Record<MarkName, string>; label?: boolean; n?: number }) {
  return (
    <div className="device" data-led aria-hidden="true">
      <div className="screen">
        <Led marks={marks} n={n} names={names} />
      </div>
      <div className="chin">
        <i />
        <span data-name={label ? '' : undefined}>{label ? names[marks[0]] : ''}</span>
        <b />
        <b />
        <b />
      </div>
    </div>
  )
}
