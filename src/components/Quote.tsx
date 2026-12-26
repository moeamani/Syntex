import type { Lang } from '@/content/copy'
import { cues } from '@/stage/scenes'

export function Quote({ lang, text, by }: { lang: Lang; text: string; by?: string | null }) {
  return (
    <section className="quote" {...cues([{ form: 'halo', pose: 'quiet', hold: [0.3, 0.72] }], 'cross')}>
      <blockquote>
        <p data-rise>{lang === 'fa' ? `«${text}»` : `“${text}”`}</p>
        {by && <footer>{by}</footer>}
      </blockquote>
    </section>
  )
}
