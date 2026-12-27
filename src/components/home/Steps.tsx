'use client'
import { useRef, useState } from 'react'
import type { MarkName } from '@/content/marks'
import type { Text } from '@/content/text'
import { getDirector } from '@/stage/director'
import { clamp, useFrame } from './draw'
import { Mark } from './Mark'

type Step = { mark: MarkName; title: string; question: string; answer: string }
/** Screens of scrolling for each step. */
const EACH = 0.45
/** When the message types itself, in seconds after the light has opened. */
const TYPING = [0.5, 3.2]

/** The section lies below the light of the opening. Is that light open? */
const visible = (el: HTMLElement | null) => (el?.previousElementSibling as HTMLElement | null)?.dataset.open === '1'

/** One small AI product, from the first message to a working version. A short scroll brings the next step, and the step plays by itself. */
export function Steps({ steps, demo: d }: { steps: Step[]; demo: Text['demo'] }) {
  const ref = useRef<HTMLElement>(null)
  const clock = useRef<{ from: number | null; done: boolean }>({ from: null, done: false })
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(0)

  useFrame(ref, (el, t, calm) => {
    const box = el.getBoundingClientRect()
    const screens = (-box.top / box.height) * (steps.length * EACH + 1)
    const now = clamp(Math.floor(screens / EACH), 0, steps.length - 1)
    if (now !== step) setStep(now)
    const c = clock.current
    if (c.done) return
    // Someone who scrolls on has seen enough of the typing.
    if (calm || now > 0) c.done = true
    else if (visible(el)) c.from ??= t
    const k = c.done ? 1 : c.from === null ? 0 : clamp((t - c.from - TYPING[0]) / (TYPING[1] - TYPING[0]))
    if (k === 1) c.done = true
    if (k !== typed) setTyped(k)
  })
  const show = (i: number) => {
    const box = ref.current!.getBoundingClientRect()
    getDirector()?.scrollTo(box.top + scrollY + ((i + 0.4) * EACH * box.height) / (steps.length * EACH + 1))
  }

  return (
    <section className="steps light" id="process" ref={ref} data-mark={steps[step].mark} data-at={step} style={{ '--p': step, height: `${(steps.length * EACH + 1) * 100}svh` } as React.CSSProperties}>
      <div className="hold">
        <div className="rail">
          <ol>
            {steps.map((s, i) => (
              <li key={s.mark} className={`${i <= step ? 'lit' : ''}${i < step ? ' past' : i === step ? ' now' : ''}`} style={{ '--i': i } as React.CSSProperties}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => show(i)} onFocus={() => visible(ref.current) || show(i)}>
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
        </div>
      </div>
    </section>
  )
}
