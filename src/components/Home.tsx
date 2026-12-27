'use client'
import type { MouseEvent } from 'react'
import { SERVICES, STEPS } from '@/content/text'
import { Copy } from './Copy'
import { Finish } from './home/Finish'
import { Flight } from './home/Flight'
import { Opening } from './home/Opening'
import { Gather } from './home/Pixels'
import { Steps } from './home/Steps'
import { Wave } from './home/Wave'
import { Words } from './home/Words'
import { useSpeech } from './Speak'
import { Scenes } from './Stage'

export function Home() {
  const { t, details, open } = useSpeech()
  // Without scripts the button still leads to the contact, or writes an email.
  const book = (e: MouseEvent) => {
    e.preventDefault()
    open('book')
  }
  return (
    <main id="main" className="hm" data-flat>
      <Opening lines={[t.story.one, t.story.two, t.story.three]}>
        <div className="hc">
          <h1>
            <span className="ln">
              <span>{t.hero.line1} </span>
            </span>
            <span className="ln">
              <span>
                {t.hero.line2} <span className="px dots">{t.hero.last}</span>
              </span>
            </span>
          </h1>
          <p className="sub">{t.hero.sub}</p>
          <p className="cta">
            <a className="gold" href="#contact" aria-haspopup="dialog" onClick={book}>
              {t.menu.book}
            </a>
            <a className="txt" href="#services">
              {t.hero.more}
            </a>
          </p>
        </div>
      </Opening>
      <Steps steps={STEPS.map((s) => ({ mark: s.mark, ...t.process[s.key] }))} demo={t.demo} pause={t.process.pause} play={t.process.play} />

      <Wave />
      <Flight rows={SERVICES.map((mark) => ({ mark, ...t.services[mark] }))} title={t.services.title} />
      <Gather a={t.team.skills} b={[t.team.one, t.team.two]} />

      <Finish>
        <Words text={t.contact.before} last={t.contact.last} after={t.contact.after} />
        <a className="gold" href={`mailto:${details.email}`} aria-haspopup="dialog" onClick={book}>
          {t.menu.book}
        </a>
        <p className="reachus">
          <Copy what="email" />
          <Copy what="phone" />
        </p>
      </Finish>
      <Scenes />
    </main>
  )
}
