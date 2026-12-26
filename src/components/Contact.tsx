import { copy, digits, EMAIL, type Lang, PHONE } from '@/content/copy'
import { cues } from '@/stage/scenes'

export function Contact({ lang }: { lang: Lang }) {
  const t = copy[lang]
  return (
    <section id="contact" className="contact" data-disc="end" {...cues([{ form: 'dust', pose: 'horizon', hold: [0.5, 9] }], 'cross')}>
      <h2>
        {t.contact.before} <em className="px dots">{t.contact.last}</em> {t.contact.after}
      </h2>
      <p className="cta">
        <a className="pill" href={`mailto:${EMAIL}`}>
          {t.book}
        </a>
      </p>
      <p className="reach">
        <a dir="ltr" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <a dir="ltr" href={PHONE.href}>
          {digits(lang, PHONE.text)}
        </a>
      </p>
    </section>
  )
}
