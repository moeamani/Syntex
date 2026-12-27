'use client'
import { useEffect, useRef, useState } from 'react'
import { embedOf } from '@/content/booking'
import { getDirector } from '@/stage/director'
import { Copy, Note } from './Copy'
import { useSpeech, type View } from './Speak'

/** The window over the page: how to reach Syntex, or the calendar for a consultation. */
export function Talk() {
  const { t, lang, details, view, open } = useSpeech()
  const box = useRef<HTMLDialogElement>(null)
  // The words stay in place while the window closes.
  const [seen, setSeen] = useState<View>('contact')
  const [ready, setReady] = useState(false)
  const [on, setOn] = useState(false)
  const frame = embedOf(details.booking)
  const book = seen === 'book'
  const wide = book && !!frame

  useEffect(() => {
    const el = box.current!
    if (view) {
      setSeen(view)
      setReady(false)
      if (!el.open) {
        el.showModal()
        getDirector()?.still(true)
      }
      const id = requestAnimationFrame(() => setOn(true))
      return () => cancelAnimationFrame(id)
    }
    if (!el.open) return
    setOn(false)
    const id = setTimeout(() => {
      el.close()
      getDirector()?.still(false)
    }, document.documentElement.classList.contains('calm') ? 0 : 320)
    return () => clearTimeout(id)
  }, [view])

  return (
    <dialog
      ref={box}
      className={`talk${wide ? ' wide' : ''}${on ? ' on' : ''}`}
      aria-labelledby="talk-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        open(null)
      }}
      onPointerDown={(e) => e.target === e.currentTarget && open(null)}
    >
      <div className="sheet">
        <div className="tell">
          <h2 id="talk-title">{book ? t.talk.bookTitle : t.talk.title}</h2>
          <p className="why">{!book ? t.talk.text : details.booking ? t.talk.bookText : t.talk.bookByMail}</p>
          <dl>
            <div>
              <dt>{t.talk.email}</dt>
              <dd>
                <Copy what="email" />
              </dd>
            </div>
            <div>
              <dt>{t.talk.phone}</dt>
              <dd>
                <Copy what="phone" />
              </dd>
            </div>
          </dl>
          {!book && details.booking && (
            <button type="button" className="gold" onClick={() => open('book')}>
              {t.menu.book}
            </button>
          )}
          {book && details.booking && (
            <a className={wide ? 'apart' : 'gold'} href={details.booking} target="_blank" rel="noopener">
              {wide ? t.talk.newTab : t.talk.choose}
            </a>
          )}
        </div>
        {wide && view && (
          <div className={`dates${ready ? ' ready' : ''}`}>
            <span className="wait" aria-hidden="true" />
            <iframe src={`${frame}&hl=${lang}`} title={t.talk.bookTitle} onLoad={() => setReady(true)} />
          </div>
        )}
        <button type="button" className="shut" aria-label={t.talk.close} onClick={() => open(null)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" />
          </svg>
        </button>
      </div>
      {view && <Note />}
    </dialog>
  )
}
