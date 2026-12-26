'use client'
import { useEffect, useState } from 'react'
import { copy, digits, EMAIL, type Lang, PHONE } from '@/content/copy'
import { home } from '@/content/home'
import { getDirector } from '@/stage/director'
import { Go } from './Go'
import { Device } from './home/Led'

export function Footer({ lang }: { lang: Lang }) {
  const [calm, setCalm] = useState(false)
  useEffect(() => setCalm(getDirector()?.calm ?? false), [])
  const t = home[lang]
  const c = copy[lang]
  return (
    <footer className="end">
      <div className="endtop">
        <Device marks={['hq', ...t.services.rows.map((r) => r.mark)]} names={t.names} label />
        <nav aria-label={t.footer.pages}>
          <div>
            <h2>{t.footer.services}</h2>
            {t.services.rows.map((r) => (
              <Go key={r.mark} href={`/${lang}#services`}>
                {r.title}
              </Go>
            ))}
          </div>
          <div>
            <h2>{t.footer.pages}</h2>
            <Go href={`/${lang}#work`}>{c.nav.work}</Go>
            <Go href={`/${lang}#process`}>{c.nav.process}</Go>
          </div>
          <div>
            <h2>{t.footer.contact}</h2>
            <a href={`mailto:${EMAIL}`}>
              <bdi dir="ltr">{EMAIL}</bdi>
            </a>
            <a href={PHONE.href}>
              <bdi dir="ltr">{digits(lang, PHONE.text)}</bdi>
            </a>
          </div>
        </nav>
      </div>
      <div className="endline">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" width={78} height={35} alt="Syntex" />
        <button
          type="button"
          aria-pressed={calm}
          onClick={() => {
            getDirector()?.setCalm(!calm, true)
            setCalm(!calm)
          }}
        >
          {c.calm}
        </button>
        <span dir="ltr">syntex.group</span>
      </div>
    </footer>
  )
}
