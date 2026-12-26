'use client'
import { useRef } from 'react'
import type { HomeCopy } from '@/content/home'
import { getDirector } from '@/stage/director'
import { clamp, smooth, useFrame } from './draw'
import { Words } from './Words'

const W = 420
/** Ten screens. Three of them need AI. */
function Screens() {
  return (
    <svg viewBox="0 0 420 260" className="d1" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => {
        const x = 20 + (i % 5) * 80
        const y = 16 + Math.floor(i / 5) * 124
        const ai = [1, 5, 8].indexOf(i)
        return (
          <g key={i} className={ai < 0 ? undefined : 'ai'} style={{ '--d': `${0.25 + ai * 0.22}s` } as React.CSSProperties}>
            <rect x={x} y={y} width="60" height="104" rx="10" />
            <path d={`M${x + 14} ${y + 26}h32M${x + 14} ${y + 42}h20M${x + 14} ${y + 78}h32`} />
          </g>
        )
      })}
    </svg>
  )
}
/** A phrase in an answer, and the line in the document it came from. */
function Source() {
  return (
    <svg viewBox="0 0 420 260" className="d2" aria-hidden="true">
      <path className="thin" d="M18 76h170M18 104h140M18 132h62M18 160h170M18 188h96" />
      <rect className="mark" x="92" y="119" width="98" height="26" />
      <path className="wire" pathLength="1" d="M192 132C250 132 218 88 276 88" />
      <rect x="276" y="22" width="128" height="216" rx="10" />
      <path className="thin" d="M294 48h52M294 120h92M294 146h92M294 172h64M294 210h30" />
      <rect className="mark late" x="288" y="75" width="104" height="26" />
    </svg>
  )
}
/** The product has written something. A person presses the button. */
function Person({ edit, send, rtl }: { edit: string; send: string; rtl: boolean }) {
  const at = (x: number, w: number) => (rtl ? W - x - w : x)
  return (
    <svg viewBox="0 0 420 260" className="d3" aria-hidden="true">
      <rect x="16" y="18" width="388" height="138" rx="14" />
      <path className="thin" d={`M${at(40, 300)} 56h300M${at(40, 332)} 86h332M${at(40, 180)} 116h180`} />
      <g className="quiet">
        <rect x={at(170, 124)} y="178" width="124" height="54" rx="27" />
        <text x={at(170, 124) + 62} y="212">
          {edit}
        </text>
      </g>
      <g className="press">
        <rect x={at(16, 140)} y="178" width="140" height="54" rx="27" />
        <text x={at(16, 140) + 70} y="212">
          {send}
        </text>
      </g>
      <path className="hand" style={{ '--x': `${rtl ? -230 : 230}px` } as React.CSSProperties} d={`M${at(16, 140) + 106} 215l0 34 9-8 6 14 7-3-6-14 12-1z`} />
    </svg>
  )
}

/** Three rules in large type. A band of gold moves down the list with the page and opens the rule it is on. */
export function Rules({ t, rtl }: { t: HomeCopy; rtl: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { title, soft, items } = t.rules
  const n = items.length
  useFrame(ref, (el, _, calm) => {
    const box = el.getBoundingClientRect()
    const x = clamp(-box.top / Math.max(1, box.height - innerHeight)) * n
    const i = Math.min(n - 1, Math.floor(x))
    const turn = i < n - 1 ? smooth(0.6, 1, x - i) : 0
    const s = i + (calm ? Math.round(turn) : turn)
    const here = calm ? 1 : 1 - smooth(0.02, 0.62, box.top / innerHeight)
    el.querySelectorAll<HTMLElement>('li').forEach((row, j) => {
      const open = Math.max(0, 1 - Math.abs(s - j)) * here
      row.style.setProperty('--o', open.toFixed(4))
      row.style.setProperty('--from', s > j ? 'bottom' : 'top')
      row.classList.toggle('on', open > 0.7)
    })
  })
  const go = (i: number) => {
    const el = ref.current!
    getDirector()?.scrollTo(el.offsetTop + ((el.offsetHeight - innerHeight) * (i + 0.3)) / n)
  }
  const art = [<Screens key="1" />, <Source key="2" />, <Person key="3" edit={t.demo.edit} send={t.demo.send} rtl={rtl} />]
  return (
    <section className="rules light" id="rules" ref={ref} data-mark="hq">
      <div className="hold">
        <Words text={title} soft={soft} />
        <ul>
          {items.map((r, i) => (
            <li key={r.title}>
              <div>
                <h3>
                  <button type="button" onClick={() => go(i)}>
                    {r.title}
                  </button>
                </h3>
                <p>{r.text}</p>
              </div>
              {art[i]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
