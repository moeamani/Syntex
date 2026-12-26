'use client'
import { useRef, useState } from 'react'
import type { HomeCopy } from '@/content/home'
import { getDirector } from '@/stage/director'
import { clamp, useFrame } from './draw'
import { Mark } from './Mark'

/** One small AI product, from the first message to a working version. */
export function Steps({ t }: { t: HomeCopy }) {
  const ref = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(0)
  const d = t.demo
  const n = t.steps.length
  useFrame(ref, (el, _, calm) => {
    const box = el.getBoundingClientRect()
    const p = clamp(-box.top / Math.max(1, box.height - innerHeight), 0, 0.9999)
    el.style.setProperty('--p', String(p * n - 0.5 < 0 ? 0 : Math.min(n - 1, p * n - 0.5)))
    setStep(Math.floor(p * n))
    setTyped(calm ? d.message.length : Math.round(clamp((innerHeight * 0.45 - box.top) / (innerHeight * 0.95)) * d.message.length))
  })
  const go = (i: number) => {
    const el = ref.current!
    getDirector()?.scrollTo(el.offsetTop + ((el.offsetHeight - innerHeight) * (i + 0.5)) / n)
  }
  return (
    <section className="steps light" id="process" ref={ref} data-mark={t.steps[step].mark} data-at={step}>
      <div className="hold">
        <div className="rail">
          <ol>
            {t.steps.map((s, i) => (
              <li key={s.mark} className={i <= step ? 'lit' : ''} style={{ '--i': i } as React.CSSProperties}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  <span className="tile">
                    <Mark name={s.mark} />
                  </span>
                  <span className="sr-only">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="ask">
          {t.steps.map((s, i) => (
            <h2 key={s.mark} className={i === step ? 'on' : i < step ? 'past' : ''}>
              {s.text} <span>{s.soft}</span>
            </h2>
          ))}
        </div>
        <div className="demo" aria-hidden="true">
          <div className="mail">
            <p className="to">
              {d.to} <b>{d.team}</b>
            </p>
            <p className="msg">
              {d.message.slice(0, typed)}
              <i />
            </p>
            <span className="up">
              <svg viewBox="0 0 24 24">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </span>
          </div>
          <div className="app">
            <div className="tab">
              <span dir="ltr">{d.address}</span>
            </div>
            <div className="cards">
              <div className="c1">
                <h4>{d.inbox}</h4>
                {d.questions.map((q) => (
                  <p key={q}>
                    <span>{q}</span>
                  </p>
                ))}
              </div>
              <div className="c2">
                <h4>
                  <span>{d.draft}</span>
                </h4>
                <p className="q1">
                  <span>{d.asked}</span>
                </p>
                <p className="a1">
                  <span>{d.answer}</span>
                </p>
                <p className="act">
                  <b>{d.send}</b>
                  <em>{d.edit}</em>
                </p>
              </div>
              <div className="c3">
                <h4>
                  <span>{d.sources}</span>
                </h4>
                {d.list.map((s) => (
                  <p key={s}>
                    <span>{s}</span>
                  </p>
                ))}
                <p className="who">
                  <span>{d.person}</span>
                </p>
              </div>
            </div>
          </div>
          <small>{t.example}</small>
          <span className="toast t1">{d.sent}</span>
          <span className="toast t2">{d.ready}</span>
        </div>
      </div>
    </section>
  )
}
