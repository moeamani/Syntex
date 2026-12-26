'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { copy, type Lang } from '@/content/copy'
import { getDirector } from '@/stage/director'
import { Go } from './Go'

export function Bar({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const plus = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const other: Lang = lang === 'fa' ? 'en' : 'fa'

  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      if (Math.abs(y - last) < 6) return
      setUp(y > last && y > innerHeight * 0.5)
      if (y > last) setOpen(false)
      last = y
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen((v) => {
        if (v) plus.current?.focus()
        return false
      })
    }
    const onDown = (e: PointerEvent) => !header.current?.contains(e.target as Node) && setOpen(false)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
    }
  }, [])

  const links = [
    { href: `/${lang}#services`, text: t.nav.services },
    { href: `/${lang}#work`, text: t.nav.work },
    { href: `/${lang}#process`, text: t.nav.process },
    { href: '#contact', text: t.book },
  ]
  return (
    <header id="bar" ref={header} className={up && !open ? 'up' : ''}>
      <div className="dock">
        <Go className="logo" href={`/${lang}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" width={78} height={35} alt="Syntex" />
        </Go>
        {/* A full page load on purpose: the direction, the fonts and every word change. */}
        <a className="lang" href={path.replace(/^\/(fa|en)/, `/${other}`)} lang={other} hrefLang={other} onClick={() => getDirector()?.rememberPlace(other)}>
          {t.other}
        </a>
        <button ref={plus} className="plus" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <i />
          <span className="sr-only">{t.menu}</span>
        </button>
      </div>
      <nav id="menu" hidden={!open} aria-label={t.menu}>
        {links.map((l) => (
          <Go key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.text}
          </Go>
        ))}
      </nav>
    </header>
  )
}
