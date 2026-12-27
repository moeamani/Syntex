'use client'
import { digits } from '@/content/copy'
import { useSpeech } from './Speak'

/** The email or the number. A press copies it. */
export function Copy({ what }: { what: 'email' | 'phone' }) {
  const { lang, details, copy } = useSpeech()
  return (
    <button type="button" className="copy" onClick={() => copy(what)}>
      <span dir="ltr">{what === 'email' ? details.email : digits(lang, details.phone)}</span>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M7 7h10v10H7zM13 7V3H3v10h4" />
      </svg>
    </button>
  )
}

/** Says what was just copied. It stands inside the open window, or at the bottom of the page. */
export function Note() {
  const { note } = useSpeech()
  return (
    <div className="note" role="status">
      {note && <span key={note.id}>{note.text}</span>}
    </div>
  )
}
