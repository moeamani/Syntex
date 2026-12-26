'use client'
import { useRef } from 'react'
import { clamp, useFrame } from './draw'

/** Words light up one after another as the page scrolls. */
export function Statement({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLElement>(null)
  useFrame(ref, (el) => {
    const box = el.getBoundingClientRect()
    const p = clamp((innerHeight * 0.55 - box.top) / (box.height - innerHeight * 0.75))
    const words = el.querySelectorAll<HTMLElement>('span')
    words.forEach((s, i) => s.style.setProperty('opacity', String(0.16 + 0.84 * clamp(p * (words.length + 5) - i, 0, 5) / 5)))
  })
  return (
    <section className="say" ref={ref} data-mark="ideas">
      <div className="hold">
        {lines.map((l) => (
          <p key={l}>
            {l.split(' ').map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  )
}
