'use client'
import { cues } from '@/stage/scenes'
import { Copy } from './Copy'
import { useSpeech } from './Speak'

export function Contact() {
  const { t, open } = useSpeech()
  return (
    <section id="contact" className="contact" data-disc="end" {...cues([{ form: 'dust', pose: 'horizon', hold: [0.5, 9] }], 'cross')}>
      <h2>
        {t.contact.before} <em className="px dots">{t.contact.last}</em> {t.contact.after}
      </h2>
      <p className="cta">
        <button type="button" className="pill" aria-haspopup="dialog" onClick={() => open('book')}>
          {t.menu.book}
        </button>
      </p>
      <p className="reach">
        <Copy what="email" />
        <Copy what="phone" />
      </p>
    </section>
  )
}
