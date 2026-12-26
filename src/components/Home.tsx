import { dotsUrl, screensOf } from '@/cms/screens'
import { copy, digits, EMAIL, type Lang, PHONE } from '@/content/copy'
import { home } from '@/content/home'
import type { MarkName } from '@/content/marks'
import type { Project } from '@/payload-types'
import { Go } from './Go'
import { Device, Led } from './home/Led'
import { Mark } from './home/Mark'
import { Rise } from './home/Rise'
import { Statement } from './home/Statement'
import { Steps } from './home/Steps'
import { Tunnel } from './home/Tunnel'
import { Wave } from './home/Wave'
import { Plate } from './Plate'
import { Scenes } from './Stage'

const ALL: MarkName[] = ['hq', 'design', 'frontend', 'backend', 'seo', 'marketing', 'motion', 'data', 'security', 'ideas', 'pm']
/** file, width, where it stands across the column in percent, and how fast it drifts */
const CLIENTS: [file: string, width: number, x: number, by: number][] = [
  ['saya', 60, 8, 0.05], ['lance', 116, 62, -0.12], ['sharif', 64, 30, 0.1], ['mci', 74, 74, -0.04], ['ara', 40, 12, -0.14], ['farda', 104, 52, 0.08], ['penny', 170, 18, -0.06],
]

export function Home({ lang, projects }: { lang: Lang; projects: Project[] }) {
  const t = home[lang]
  const c = copy[lang]
  const quote = projects.find((p) => p.quote?.home && p.quote.text)?.quote
  return (
    <main id="main" className="hm" data-flat>
      <section id="top" className="top" data-led data-mark="hq">
        <div className="beam" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="lamp">
          <Led marks={ALL} n={26} delay={0.7} names={t.names} />
        </div>
        <h1>
          {t.hero.lines.map((l) => (
            <span key={l}>{l} </span>
          ))}
          <b>{t.hero.gold}</b>
        </h1>
        <p className="lede">{t.hero.sub}</p>
      </section>

      <Statement lines={t.statement} />
      <Wave to="light" />

      <section id="services" className="light offers" data-mark="design">
        <h2>{t.services.title}</h2>
        <p className="lede">{t.services.sub}</p>
        <ul>
          {t.services.rows.map((r) => (
            <li key={r.mark}>
              <a href="#contact">
                <span className="tile">
                  <Mark name={r.mark} />
                </span>
                <div>
                  <h3>{r.title}</h3>
                  <p className="askq">{r.ask}</p>
                  <p>{r.text}</p>
                </div>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Wave to="dark" />
      <section id="work" className="work" data-mark="motion">
        <h2>
          {t.work.title} <span>{t.work.soft}</span>
        </h2>
        {projects.map((p) => {
          const shots = screensOf(p.screens)
          const inside = (
            <>
              <div className="panel">
                {shots.slice(0, 2).map((s, i) => (
                  <Rise key={s.id} by={i ? -0.09 : 0.03} className={`shot${(s.height ?? 0) > (s.width ?? 1) ? ' tall' : ''}`}>
                    <Plate src={dotsUrl(s)} label={s.title ?? p.name} tall={(s.height ?? 0) > (s.width ?? 1)} />
                  </Rise>
                ))}
              </div>
              <h3>{p.name}</h3>
              <p className="kindof">{p.kind}</p>
              {p.study?.on && (
                <span className="more">
                  {c.work.open(p.name)} <Arrow />
                </span>
              )}
            </>
          )
          return (
            <article key={p.id} id={p.slug}>
              {p.study?.on ? (
                <Go className="card" href={`/${lang}/work/${p.slug}`}>
                  {inside}
                </Go>
              ) : (
                <div className="card">{inside}</div>
              )}
              <p className="note">{p.line}</p>
            </article>
          )
        })}
      </section>

      <Wave to="light" />
      <Steps t={t} />
      <Wave to="dark" />

      <section className="crew" data-mark="hq">
        <Device marks={ALL} names={t.names} label n={26} />
        <div>
          <h2>
            {t.team.title} <span>{t.team.soft}</span>
          </h2>
          <p>{t.team.text}</p>
        </div>
      </section>

      <section className="clients" data-mark="marketing">
        <h2>{t.clients}</h2>
        <ul>
          {CLIENTS.map(([file, w, x, by], i) => (
            <li key={file} style={{ '--x': `${x}%` } as React.CSSProperties}>
              <Rise by={by}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/clients/${file}.svg`} width={w} height={60} style={{ width: w }} alt={c.clients.replace(/^[^:]*:\s*/, '').split(/[,،]\s*/)[i] ?? ''} />
              </Rise>
            </li>
          ))}
        </ul>
      </section>

      <section className="rules" data-mark="security">
        <h2>
          {t.rules.title} <span>{t.rules.soft}</span>
        </h2>
        <ul>
          {t.rules.items.map((r) => (
            <li key={r.mark}>
              <Device marks={[r.mark]} names={t.names} n={20} />
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {quote?.text && (
        <>
          <Wave to="light" />
          <section className="light words" data-mark="data">
            <blockquote>
              <p>{lang === 'fa' ? `«${quote.text}»` : `“${quote.text}”`}</p>
              {quote.by && <footer>{quote.by}</footer>}
            </blockquote>
          </section>
          <Wave to="dark" />
        </>
      )}

      <Tunnel a={t.tunnel.a} b={t.tunnel.b} />

      <section id="contact" className="top finish" data-led data-mark="hq">
        <div className="beam" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="lamp">
          <Led marks={['hq']} n={26} />
        </div>
        <h2>
          {c.contact.before} {c.contact.last} {c.contact.after}
        </h2>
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
      </section>
      <Scenes />
    </main>
  )
}

export function Ticks({ n }: { n: number }) {
  return (
    <div className="ticks" data-ticks aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}

function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  )
}
