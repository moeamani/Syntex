'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { copy, type Lang } from '@/content/copy'
import { home } from '@/content/home'
import type { MarkName } from '@/content/marks'
import { getDirector } from '@/stage/director'
import { Go } from './Go'
import { Mark } from './home/Mark'

/** The logo and language on top, and a dock at the bottom whose logo follows the section on screen. */
export function Bar({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [small, setSmall] = useState(false)
  const [mark, setMark] = useState<MarkName>('hq')
  const [light, setLight] = useState(false)
  const [gone, setGone] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const other: Lang = lang === 'fa' ? 'en' : 'fa'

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
      const at = (h: number) => [...document.querySelectorAll<HTMLElement>('main > section')].find((s) => { const b = s.getBoundingClientRect(); return b.top <= h && b.bottom > h })
      const now = at(innerHeight * 0.5)?.dataset.mark
      if (now) setMark(now as MarkName)
      const top = at(30)
      setLight(!!top && (top.classList.contains('light') || top.dataset.lit === '1'))
      setGone(!!document.getElementById('contact') && document.getElementById('contact')!.getBoundingClientRect().top < innerHeight * 0.45)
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
    setMark('hq')
    look()
    // Pinned sections change their logo a moment after the scroll.
    const watch = new MutationObserver(ask)
    watch.observe(document.querySelector('main')!, { subtree: true, attributeFilter: ['data-mark', 'data-lit'] })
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
  }, [path])

  const links = [
    { href: `/${lang}#services`, text: home[lang].nav.services },
    { href: `/${lang}#process`, text: home[lang].nav.process },
    { href: `/${lang}#rules`, text: home[lang].nav.rules },
  ]
  return (
    <header>
      <div className={`strip${light ? ' onlight' : ''}`}>
        <Go className="logo" href={`/${lang}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" width={78} height={35} alt="Syntex" />
        </Go>
        {/* A full page load on purpose: the direction, the fonts and every word change. */}
        <a className="lang" href={path.replace(/^\/(fa|en)/, `/${other}`)} lang={other} hrefLang={other} onClick={() => getDirector()?.rememberPlace(other)}>
          {t.other}
        </a>
      </div>
      <div ref={dock} className={`dock${small && !open ? ' small' : ''}${open ? ' open' : ''}${gone ? ' gone' : ''}`}>
        <button ref={button} type="button" aria-expanded={open || !small} aria-controls="menu" onClick={() => (small ? (setSmall(false), setOpen(true)) : setOpen(!open))}>
          <Mark key={mark} name={mark} />
          <span className="sr-only">{t.menu}</span>
        </button>
        <nav id="menu" aria-label={t.menu}>
          {links.map((l) => (
            <Go key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.text}
            </Go>
          ))}
        </nav>
        <a className="gold" href="#contact">
          {home[lang].talk}
        </a>
      </div>
    </header>
  )
}
