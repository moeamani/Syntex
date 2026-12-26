import { copy, digits, EMAIL, type Lang, PHONE } from '@/content/copy'
import { home } from '@/content/home'
import { cues } from '@/stage/scenes'
import { Depth } from './home/Depth'
import { Finish } from './home/Finish'
import { Flight } from './home/Flight'
import { Gather, PixelLogo } from './home/Pixels'
import { Slabs } from './home/Slabs'
import { Steps } from './home/Steps'
import { Wave } from './home/Wave'
import { Words } from './home/Words'
import { Scenes } from './Stage'

export function Home({ lang }: { lang: Lang }) {
  const t = home[lang]
  const c = copy[lang]
  return (
    <main id="main" className="hm" data-flat>
      <section id="top" className="hero" data-hero data-disc="top" data-mark="hq" {...cues([{ form: 'rim', pose: 'rim', hold: [0, 0.58] }], 'cross')}>
        <PixelLogo />
        <div className="hc">
          <div className="spot" />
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
      </section>

      <Depth lines={t.statement} />
      <Steps t={t} />

      <Wave to="dark" />
      <Flight rows={t.flight.rows} title={t.flight.title} />
      <Wave to="light" />

      <section className="rules light" id="rules" data-mark="security">
        <Words text={t.rules.title} soft={t.rules.soft} />
        <ul>
          {t.rules.items.map((r) => (
            <li key={r.mark}>
              <Slabs mark={r.mark} />
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <Wave to="dark" />
      <Gather a={t.gather.a} b={t.gather.b} />

      <Finish>
        <Words text={`${c.contact.before} ${c.contact.last} ${c.contact.after}`.trim()} />
        <p className="reachus">
          <a className="gold" href={`mailto:${EMAIL}`}>
            {c.book}
          </a>
        </p>
        <p className="reachus">
          <a dir="ltr" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a dir="ltr" href={PHONE.href}>
            {digits(lang, PHONE.text)}
          </a>
        </p>
      </Finish>
      <Scenes />
    </main>
  )
}
