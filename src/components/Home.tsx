import { copy, digits, type Lang } from '@/content/copy'
import { dotsUrl, screensOf } from '@/cms/screens'
import type { Project } from '@/payload-types'
import { cues, formsOf, type SceneCue, type ScreenForm } from '@/stage/scenes'
import { Contact } from './Contact'
import { Go } from './Go'
import { Quote } from './Quote'
import { Scenes } from './Stage'

const CLIENTS: [file: string, width: number][] = [['saya', 33], ['lance', 63], ['sharif', 24], ['mci', 36], ['ara', 20], ['farda', 55], ['penny', 103]]
const formId = (p: Project) => `project-${p.slug}`

export function Home({ lang, projects }: { lang: Lang; projects: Project[] }) {
  const t = copy[lang]
  const forms: ScreenForm[] = projects.map((p) => ({ id: formId(p), shape: p.shape, screens: screensOf(p.screens).map((s) => dotsUrl(s)) })).filter((f) => f.screens.length)
  const quoted = projects.find((p) => p.quote?.home && p.quote.text)
  return (
    <main id="main" {...formsOf(forms)}>
      <section id="top" className="hero" data-hero data-disc="top" {...cues([{ form: 'rim', pose: 'rim', hold: [0, 0.58] }], 'cross')}>
        <div className="hc">
          <h1>
            {t.hero.lines.map((l) => (
              <span className="ln" key={l}>
                <span>{l} </span>
              </span>
            ))}
            <span className="px dots">{t.hero.last}</span>
          </h1>
          <p className="sub">{t.hero.sub}</p>
          <p className="cta">
            <a className="pill" href="#contact">
              {t.book}
            </a>
            <a className="txt" href="#work">
              {t.hero.work}
            </a>
          </p>
        </div>
        <div className="logos" role="img" aria-label={t.clients}>
          <div>
            {[...CLIENTS, ...CLIENTS, ...CLIENTS, ...CLIENTS].map(([file, w], i) => (
              <i key={i} style={{ width: w * 1.15, height: 28, backgroundImage: `url(/clients/${file}.svg)` }} />
            ))}
          </div>
        </div>
      </section>

      <Line lang={lang} />

      <section
        id="services"
        className="track shade"
        style={{ '--n': 4.2 } as React.CSSProperties}
        {...cues([
          { form: 'planes', pose: 'design', hold: [0.05, 0.27] },
          { form: 'queue', pose: 'development', hold: [0.4, 0.6] },
          { form: 'beacon', pose: 'marketing', hold: [0.73, 1] },
        ])}
      >
        <div className="pin">
          {t.services.map((s, i) => (
            <div className="cap side" key={s.title} data-step={`${i / 3},${i === 2 ? 1.01 : (i + 1) / 3}`}>
              <h2>{s.title}</h2>
              <p className="q">{s.question}</p>
              {s.list && (
                <ul>
                  {s.list.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
              {s.fact && <p className="fact">{s.fact}</p>}
            </div>
          ))}
        </div>
      </section>

      <section id="work" className="intro" {...cues([{ form: 'halo', pose: 'halo', hold: [0.36, 0.62] }], 'cross')}>
        <h2>
          {t.work.title} <em className="px dots">{t.work.last}</em>
        </h2>
      </section>

      {projects.map((p) => (
        <Job key={p.id} lang={lang} project={p} />
      ))}

      {quoted?.quote?.text && <Quote lang={lang} text={quoted.quote.text} by={quoted.quote.by} />}

      <section
        id="process"
        className="track"
        style={{ '--n': 5 } as React.CSSProperties}
        {...cues([
          { form: 'notes', pose: 'notes', hold: [-0.02, 0.18] },
          { form: 'wire', pose: 'wire', hold: [0.31, 0.44] },
          { form: 'phone', pose: 'finished', hold: [0.56, 0.69] },
          { form: 'phones', pose: 'phones', hold: [0.81, 1.03] },
        ])}
      >
        <div className="pin">
          <h2 className="head">
            {t.process.before} <em className="px">{t.process.last}</em> {t.process.after}
          </h2>
          {t.process.steps.map((s, i) => (
            <div className="cap foot" key={s.title} data-step={`${i / 4},${i === 3 ? 1.01 : (i + 1) / 4}`}>
              <h3>
                <b>{digits(lang, i + 1)}</b>
                <span>{s.title}</span>
              </h3>
              <p>{s.text}</p>
            </div>
          ))}
          <Ticks n={4} />
        </div>
      </section>

      <Contact lang={lang} />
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

/** The signature moment: a tangle, five decisions, then the system on the finished car. */
function Line({ lang }: { lang: Lang }) {
  const t = copy[lang].line
  const scenes: SceneCue[] = [
    { form: 'tangle', pose: 'tangle', hold: [0.03, 0.2] },
    { form: 'loosened', pose: 'loosened', hold: [0.32, 0.46] },
    { form: 'car', pose: 'car', hold: [0.58, 1.02] },
  ]
  return (
    <section id="line" className="track" style={{ '--n': 3.9 } as React.CSSProperties} {...cues(scenes)}>
      <div className="pin">
        <div className="cap low" data-step="0,.27">
          <h2>{t.tangle}</h2>
        </div>
        <div className="cap low" data-step=".27,.52">
          <h2>{t.find}</h2>
          <p>{t.findSub}</p>
        </div>
        <div className="cap high" data-step=".52,1.01">
          <h2>
            {t.draw} <em className="px">{t.build}</em>
          </h2>
        </div>
        <div className="lead-line" data-lead aria-hidden="true">
          <svg>
            <path />
            <path />
          </svg>
          <div className="hit" data-hit>
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <ol className="nodes" data-nodes>
          {t.nodes.map((n) => (
            <li key={n.title}>
              <i />
              <b>{n.title}</b>
              <span>{n.text}</span>
            </li>
          ))}
        </ol>
        <div className="corners" data-corners aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </section>
  )
}

function Job({ lang, project: p }: { lang: Lang; project: Project }) {
  return (
    <section className="job track" id={p.slug} style={{ '--n': 1.9 } as React.CSSProperties} {...cues([{ form: formId(p), pose: p.shape, hold: [0.02, 0.97] }])}>
      <div className="pin">
        <div className="plinth">
          <div className="about">
            <p className="kind">{p.kind}</p>
            <p>{p.line}</p>
            {p.study?.on && (
              <Go className="txt" href={`/${lang}/work/${p.slug}`}>
                {copy[lang].work.open(p.name)}
              </Go>
            )}
          </div>
          <h3 className="nm" style={{ '--len': [...p.name].length } as React.CSSProperties}>
            {p.name}
          </h3>
        </div>
      </div>
    </section>
  )
}
