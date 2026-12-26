'use client'
import { useParams } from 'next/navigation'
import { Go } from '@/components/Go'
import { Scenes } from '@/components/Stage'
import { copy, DEFAULT_LANG, isLang } from '@/content/copy'
import { cues } from '@/stage/scenes'

export default function NotFound() {
  const param = String(useParams().lang ?? '')
  const lang = isLang(param) ? param : DEFAULT_LANG
  const t = copy[lang].missing
  return (
    <main id="main">
      <section className="intro" {...cues([{ form: 'tangle', pose: 'tangle', hold: [0, 9] }], 'cross')}>
        <div>
          <h1 className="lost">{t.title}</h1>
          <p className="soft">{t.text}</p>
          <p className="cta shown">
            <Go className="pill" href={`/${lang}`}>
              {t.back}
            </Go>
          </p>
        </div>
      </section>
      <Scenes />
    </main>
  )
}
