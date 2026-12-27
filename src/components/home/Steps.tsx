'use client'
import { useRef, useState } from 'react'
import type { MarkName } from '@/content/marks'
import type { Text } from '@/content/text'
import { getDirector } from '@/stage/director'
import { clamp, useFrame, useHold } from './draw'
import { Mark } from './Mark'

type Step = { mark: MarkName; title: string; question: string; answer: string }
/** The story in seconds: when each step comes, counted from the moment the section is on screen, and when the message types itself. */
const CUES = [0, 5, 8.8, 12.6]
const LAST = CUES.length - 1
const TYPING = [0.7, 4]
/** Seconds each step stands at least. A new scroll after that brings the next one early, and after the last one the page goes on. */
const STAND = 1.6

/** The section lies below the light of the opening. Is that light open? */
const visible = (el: HTMLElement | null) => (el?.previousElementSibling as HTMLElement | null)?.dataset.open === '1'

/**
 * One small AI product, from the first message to a working version. Reaching the section starts it. It plays through once, by itself,
 * and stays at the end. A press on a logo shows that step and stops the rest. Nobody can scroll past a step they have not seen.
 */
export function Steps({ steps, demo: d }: { steps: Step[]; demo: Text['demo'] }) {
  const ref = useRef<HTMLElement>(null)
  const clock = useRef<{ from: number | null; chosen: number | null; since: number; at: number; cuts: number }>({ from: null, chosen: null, since: 0, at: 0, cuts: 0 })
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(0)

  useFrame(ref, (el, t, calm) => {
    const c = clock.current
    const box = el.getBoundingClientRect()
    const cuts = getDirector()?.cuts ?? 0
    // Back in the opening, or here along a link: the next visit starts from the beginning.
    if (!visible(el) || cuts !== c.cuts) {
      c.from = c.chosen = null
      c.cuts = cuts
    }
    if (visible(el) && box.top < innerHeight * 0.4 && box.bottom > innerHeight * 0.6 && c.from === null) c.from = c.since = t
    let s = c.from === null ? 0 : t - c.from
    let now = CUES.findLastIndex((cue) => s >= cue)
    const pushed = (getDirector()?.guide.push ?? 0) / 1000
    if (c.from !== null && now < LAST && pushed > c.since + STAND) {
      now++
      s = CUES[now]
      c.from = t - s
    }
    now = c.chosen ?? now
    if (now !== c.at) c.since = t
    c.at = now
    // Without motion the scroll shows the steps.
    if (calm) now = clamp(Math.floor((-box.top / (box.height - innerHeight)) * steps.length), 0, steps.length - 1)
    const k = calm || now > 0 || c.chosen !== null ? 1 : clamp((s - TYPING[0]) / (TYPING[1] - TYPING[0]))
    if (now !== step) setStep(now)
    if (k !== typed) setTyped(k)
  })
  useHold(ref, (el) => {
    const c = clock.current
    const stood = performance.now() / 1000 - c.since
    const seen = c.chosen !== null || (c.from !== null && c.at === LAST && stood > STAND)
    return [-Infinity, !visible(el) || seen ? Infinity : el.offsetHeight * 0.12]
  })
  const show = (i: number) => {
    const el = ref.current!
    const director = getDirector()
    clock.current.chosen = i
    if (director?.calm) director.scrollTo(el.getBoundingClientRect().top + scrollY + ((i + 0.5) / steps.length) * (el.offsetHeight - innerHeight))
  }

  return (
    <section className="steps light" id="process" ref={ref} data-mark={steps[step].mark} data-at={step} data-pin style={{ '--p': step } as React.CSSProperties}>
      <div className="hold">
        <div className="rail">
          <ol>
            {steps.map((s, i) => (
              <li key={s.mark} className={`${i <= step ? 'lit' : ''}${i < step ? ' past' : i === step ? ' now' : ''}`} style={{ '--i': i } as React.CSSProperties}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => show(i)} onFocus={() => visible(ref.current) || getDirector()?.scrollTo(ref.current!)}>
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
