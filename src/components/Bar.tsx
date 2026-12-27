'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/content/copy'
import type { MarkName } from '@/content/marks'
import { getDirector } from '@/stage/director'
import { Note } from './Copy'
import { Go } from './Go'
import { Mark } from './home/Mark'
import { useSpeech } from './Speak'

/** The logo on top, and a dock at the bottom whose logo follows the section on screen. */
export function Bar() {
  const { lang, t, change, warm, view, open: talk } = useSpeech()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [small, setSmall] = useState(false)
  const [mark, setMark] = useState<MarkName>('hq')
  const [end, setEnd] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const other: Lang = lang === 'fa' ? 'en' : 'fa'
  const page = path.replace(/^\/(fa|en)/, '')

  useEffect(() => {
    let last = scrollY
    let id = 0
    let rest: ReturnType<typeof setTimeout>
    const look = () => {
      id = 0
      const y = scrollY
      if (Math.abs(y - last) > 6) {
        setSmall(y > innerHeight * 0.3 && y > last)
        if (y > last) setOpen(false)
        last = y
      }
      const now = [...document.querySelectorAll<HTMLElement>('main section[data-mark]')].find((s) => { const b = s.getBoundingClientRect(); return s.dataset.open !== '1' && b.top <= innerHeight * 0.5 && b.bottom > innerHeight * 0.5 })?.dataset.mark
      if (now) setMark(now as MarkName)
      const contact = document.querySelector('main #contact')
      setEnd(!!contact && contact.getBoundingClientRect().top < innerHeight * 0.45)
    }
    const ask = () => {
      if (!id) id = requestAnimationFrame(look)
      // Once more after the page has settled, when pinned sections have updated themselves.
      clearTimeout(rest)
      rest = setTimeout(look, 140)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen((v) => {
        if (v) button.current?.focus()
        return false
      })
    }
    const onDown = (e: PointerEvent) => !dock.current?.contains(e.target as Node) && setOpen(false)
    if (!document.querySelector('main section[data-mark]')) setMark('hq')
    look()
    // Pinned sections change their logo a moment after the scroll.
    const watch = new MutationObserver(ask)
    watch.observe(document.querySelector('main')!, { subtree: true, attributeFilter: ['data-mark', 'data-open'] })
    addEventListener('scroll', ask, { passive: true })
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(rest)
      watch.disconnect()
      removeEventListener('scroll', ask)
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
    }
  }, [page])

  const links = [
    { href: `/${lang}#services`, text: t.menu.services },
    { href: `/${lang}#process`, text: t.menu.process },
  ]
  return (
    <header>
      <div className="strip">
        <Go className="logo" href={`/${lang}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" width={78} height={35} alt="Syntex" />
        </Go>
      </div>
      <div ref={dock} className={`dock${small && !open ? ' small' : ''}${open ? ' open' : ''}${end ? ' end' : ''}`}>
        <button ref={button} type="button" className="menu" aria-expanded={open || !small} aria-controls="menu" onClick={() => (small ? (setSmall(false), setOpen(true)) : setOpen(!open))}>
          <Mark key={mark} name={mark} />
          <span className="sr-only">{t.menu.open}</span>
        </button>
        <nav id="menu" aria-label={t.menu.open}>
          {links.map((l) => (
            <Go key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.text}
            </Go>
          ))}
        </nav>
        <a
          className="lang"
          href={`/${other}${page}`}
          hrefLang={other}
          aria-label={t.menu.language}
          onPointerEnter={warm}
          onFocus={warm}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return
            // A project page has its text from the CMS, so it loads again and only keeps the place.
            if (page.startsWith('/work/')) return getDirector()?.rememberPlace(other)
            e.preventDefault()
            setOpen(false)
            change()
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="4" ry="9" />
            <path d="M3 12h18" />
          </svg>
        </a>
        <button type="button" className="gold" aria-haspopup="dialog" onClick={() => talk('contact')}>
          {t.menu.contact}
        </button>
      </div>
      {!view && <Note />}
    </header>
  )
}
