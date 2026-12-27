'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { MarkName } from '@/content/marks'
import type { Text } from '@/content/text'
import { clamp, isCalm } from './draw'
import { Mark } from './Mark'

type Step = { mark: MarkName; title: string; question: string; answer: string }
/** How long each step stays, in milliseconds. The first one waits for the message to be typed. */
const STAY = [6400, 4000, 4800, 5600]
const TYPING = [700, 4300]

/** One small AI product, from the first message to a working version. It plays by itself while it is on screen. */
export function Steps({ steps, demo: d, pause, play }: { steps: Step[]; demo: Text['demo']; pause: string; play: string }) {
  const ref = useRef<HTMLElement>(null)
  const clock = useRef(0)
  const at = useRef(0)
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(0)
  const [playing, setPlaying] = useState(true)

  const show = useCallback((i: number) => {
    at.current = i
    clock.current = 0
    setStep(i)
    if (!i) setTyped(isCalm() ? 1 : 0)
  }, [])

  useEffect(() => {
    if (!isCalm()) return
    setPlaying(false)
    setTyped(1)
  }, [])

  useEffect(() => {
    const el = ref.current!
    if (!playing) return
    let id = 0
    let last = 0
    let near = false
    const root = document.documentElement.classList
    const loop = (now: number) => {
      id = near ? requestAnimationFrame(loop) : 0
      const dt = Math.min(60, now - last)
      last = now
      // An open window or a change of language stops the clock.
      if (root.contains('still') || root.contains('changing')) return
      clock.current += dt
      const i = at.current
      el.style.setProperty('--k', String(clamp(clock.current / STAY[i])))
      if (!i) setTyped(clamp((clock.current - TYPING[0]) / (TYPING[1] - TYPING[0])))
      if (clock.current >= STAY[i]) show((i + 1) % STAY.length)
    }
    const seen = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      last = performance.now()
      if (near && !id) id = requestAnimationFrame(loop)
    }, { threshold: 0.55 })
    seen.observe(el.querySelector('.hold')!)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(id)
    }
  }, [playing, show])

  return (
    <section className="steps light" id="process" ref={ref} data-mark={steps[step].mark} data-at={step} style={{ '--p': step } as React.CSSProperties}>
      <div className="hold">
        <div className="rail">
          <ol>
            {steps.map((s, i) => (
              <li key={s.mark} className={`${i <= step ? 'lit' : ''}${i < step ? ' past' : i === step ? ' now' : ''}`} style={{ '--i': i } as React.CSSProperties}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => show(i)}>
                  <Mark name={s.mark} />
                  <span className="sr-only">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="ask">
          {steps.map((s, i) => (
            <h2 key={s.mark} className={i === step ? 'on' : i < step ? 'past' : ''}>
              {s.question} <span>{s.answer}</span>
            </h2>
          ))}
        </div>
        <div className="demo">
          <div className="scene" aria-hidden="true">
            <div className="mail">
              <p className="to">
                {d.to} <b>{d.team}</b>
              </p>
              <p className="msg">
                {d.message.slice(0, Math.round(typed * d.message.length))}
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
                <span>{d.product}</span>
              </div>
              <div className="cards">
                <div className="c1">
                  <h4>
                    <span>{d.inbox}</span>
                  </h4>
                  {[d.question1, d.question2, d.question3].map((q, i) => (
                    <p key={i}>
                      <span>{q}</span>
                    </p>
                  ))}
                </div>
                <div className="c2">
                  <h4>
                    <span>{d.draft}</span>
                  </h4>
                  <p className="q1">
                    <span>{d.question1}</span>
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
                  {[d.source1, d.source2].map((s, i) => (
                    <p key={i}>
                      <span>{s}</span>
                    </p>
                  ))}
                  <p className="who">
                    <span>{d.person}</span>
                  </p>
                </div>
              </div>
            </div>
            <span className="toast t1">{d.sent}</span>
            <span className="toast t2">{d.ready}</span>
          </div>
          <button type="button" className="halt" aria-label={playing ? pause : play} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d={playing ? 'M7 4.5v11M13 4.5v11' : 'M6.5 4.5l9 5.5-9 5.5z'} />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
