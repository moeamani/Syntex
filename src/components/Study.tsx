import { copy, digits, type Lang } from '@/content/copy'
import { dotsUrl, screensOf } from '@/cms/screens'
import type { Project, Screen } from '@/payload-types'
import { cues, formsOf, type SceneCue, type ScreenForm } from '@/stage/scenes'
import { Contact } from './Contact'
import { Go } from './Go'
import { Ticks } from './Ticks'
import { Plate } from './Plate'
import { Quote } from './Quote'
import { Scenes } from './Stage'

type Step = NonNullable<NonNullable<Project['study']>['steps']>[number]

/** Which form, camera and amount of opening a step asks for. */
function stepScene(step: Step, forms: ScreenForm[], fallback?: Screen): Omit<SceneCue, 'hold'> {
  if (step.view === 'turntable') return { form: 'car', pose: 'turntable' }
  if (step.view === 'dent') return { form: 'panel', pose: 'panel', open: [0.04, 0.5] }
  if (step.view === 'deeper') return { form: 'panel', pose: 'panel', open: [0.5, 1] }
  const screen = typeof step.screen === 'object' && step.screen ? step.screen : fallback
  if (!screen) return { form: 'halo', pose: 'quiet' }
  const shape = step.view === 'towers' ? 'skyline' : 'layers'
  const id = `${shape}-${screen.id}`
  if (!forms.some((f) => f.id === id)) forms.push({ id, shape, screens: [dotsUrl(screen)] })
  return { form: id, pose: step.view === 'towers' ? 'towers' : 'sheet' }
}

export function Study({ lang, project: p, next }: { lang: Lang; project: Project; next: Project | null }) {
  const t = copy[lang]
  const s = p.study!
  const screens = screensOf(p.screens)
  const opening = `project-${p.slug}`
  const forms: ScreenForm[] = [{ id: opening, shape: p.shape, screens: screens.map((x) => dotsUrl(x)) }]
  const steps = s.steps ?? []
  const facts = s.facts ?? []
  const built = s.built ?? []
  const w = 1 / Math.max(1, steps.length)
  const stepScenes = steps.map((step, i): SceneCue => ({
    ...stepScene(step, forms, screens[0]),
    hold: [i ? (i + 0.2) * w : 0.02, i === steps.length - 1 ? 1.02 : (i + 0.8) * w],
  }))

  return (
    <main id="main" {...formsOf(forms)}>
      <section className="track" style={{ '--n': 1.5 } as React.CSSProperties} {...cues([{ form: opening, pose: p.shape === 'layers' ? 'opening' : p.shape, hold: [0, 0.94] }])}>
        <div className="pin">
          <div className="cap plinth open" data-step="0,.46">
            <div className="about">
              <p className="kind">{p.kind}</p>
              <p>{s.lead}</p>
            </div>
            <h1 className="nm" style={{ '--len': [...p.name].length } as React.CSSProperties}>
              {p.name}
            </h1>
          </div>
          {facts.length > 0 && (
            <dl className="cap facts" data-step=".46,1.01">
              {facts.map((f) => (
                <div key={f.id}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {s.before && (
        <section className="track" style={{ '--n': 2.3 } as React.CSSProperties} {...cues([{ form: 'answers', pose: 'answers', hold: [0.04, 0.98] }])}>
          <div className="pin">
            <div className="cap low" data-step="0,.52">
              <h2>{s.before}</h2>
              <p>{s.beforeText}</p>
            </div>
            {s.after && (
              <div className="cap low" data-step=".52,1.01">
                <h2>{s.after}</h2>
                <p>{s.afterText}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {steps.length > 0 && (
        <section className="track shade" style={{ '--n': steps.length * 1.05 } as React.CSSProperties} {...cues(stepScenes)}>
          <div className="pin">
            {steps.map((step, i) => (
              <div className="cap side step" key={step.id} data-step={`${i * w},${i === steps.length - 1 ? 1.01 : (i + 1) * w}`}>
                <h2>
                  <b>{digits(lang, i + 1)}</b>
                  <span>{step.title}</span>
                </h2>
                <p className="q">{step.text}</p>
                {step.tags && (
                  <ul className="tags">
                    {step.tags.split(/[,،]/).map((x) => (
                      <li key={x}>{x.trim()}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <Ticks n={steps.length} />
          </div>
        </section>
      )}

      {screens.length > 0 && (
        <section className="plates" aria-label={t.study.contents} {...cues([{ form: 'halo', pose: 'hush', hold: [0.22, 1.2] }], 'cross')}>
          {screens.map((x) => {
            const tall = (x.height ?? 1) > (x.width ?? 1)
            return (
              <figure key={x.id} className={tall ? 'tall' : ''}>
                <div className="print">
                  <Plate src={dotsUrl(x, true)} label={x.title} tall={tall} />
                  <span className="corners on" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <figcaption>{x.title}</figcaption>
              </figure>
            )
          })}
        </section>
      )}

      {built.length > 0 && (
        <section className="built">
          <h2 data-rise>{s.builtTitle}</h2>
          <ul>
            {built.map((b) => (
              <li key={b.id} data-row>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.quote?.text && <Quote lang={lang} text={p.quote.text} by={p.quote.by} />}

      <p className="onward">
        <Go href={next ? `/${lang}/work/${next.slug}` : `/${lang}#work`}>
          {next && <span>{t.study.next}</span>}
          <b>{next ? next.name : t.study.others}</b>
        </Go>
      </p>

      <Contact lang={lang} />
      <Scenes />
    </main>
  )
}
