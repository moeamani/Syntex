import { copy, digits, EMAIL, type Lang, PHONE } from '@/content/copy'
import { home } from '@/content/home'
import { CopyMail } from './home/CopyMail'
import { Finish } from './home/Finish'
import { Flight } from './home/Flight'
import { Opening } from './home/Opening'
import { Gather } from './home/Pixels'
import { Steps } from './home/Steps'
import { Wave } from './home/Wave'
import { Words } from './home/Words'
import { Scenes } from './Stage'

export function Home({ lang }: { lang: Lang }) {
  const t = home[lang]
  const c = copy[lang]
  return (
    <main id="main" className="hm" data-flat>
      <Opening lines={t.statement}>
        <div className="hc">
          <h1>
            <span className="ln">
              <span>{t.hero.lines[0]} </span>
            </span>
            <span className="ln">
              <span>
                {t.hero.lines[1]} <span className="px dots">{t.hero.last}</span>
              </span>
            </span>
          </h1>
          <p className="sub">{t.hero.sub}</p>
          <p className="cta">
            <a className="gold" href="#contact">
              {c.book}
            </a>
            <a className="txt" href="#services">
              {t.hero.more}
            </a>
          </p>
        </div>
      </Opening>
      <Steps t={t} />

      <Wave />
      <Flight rows={t.flight.rows} title={t.flight.title} />
      <Gather a={t.gather.a} b={t.gather.b} />

      <Finish
        below={
          <p className="reachus">
            <a dir="ltr" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <CopyMail mail={EMAIL} label={c.copyMail} done={c.copied} />
            <a dir="ltr" href={PHONE.href}>
              {digits(lang, PHONE.text)}
            </a>
          </p>
        }
      >
        <Words text={`${c.contact.before} ${c.contact.last} ${c.contact.after}`.trim()} />
        <p className="hint">{c.contact.hint}</p>
        <a className="gold" href={`mailto:${EMAIL}`}>
          {c.book}
        </a>
      </Finish>
      <Scenes />
    </main>
  )
}
