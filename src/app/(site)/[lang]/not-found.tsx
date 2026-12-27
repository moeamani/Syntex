'use client'
import { Go } from '@/components/Go'
import { useSpeech } from '@/components/Speak'
import { Scenes } from '@/components/Stage'
import { cues } from '@/stage/scenes'

export default function NotFound() {
  const { lang, t: all } = useSpeech()
  const t = all.missing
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
