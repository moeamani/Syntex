'use client'
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { dirOf, type Lang, plain } from '@/content/copy'
import type { Details, Site, Text } from '@/content/text'
import { getDirector } from '@/stage/director'
import { pixelChange } from '@/stage/pixeltext'

export type View = 'contact' | 'book'
type Speech = {
  lang: Lang
  t: Text
  details: Details
  /** Changes the language in place. */
  change: () => void
  /** Loads the letters of the other language, so that the change can start at once. */
  warm: () => void
  /** The open window, or null. */
  view: View | null
  open: (view: View | null) => void
  copy: (what: 'email' | 'phone') => void
  /** The small message at the bottom. */
  note: { text: string; id: number } | null
}
const Speaking = createContext<Speech | null>(null)
export const useSpeech = () => useContext(Speaking)!

const FACES: Record<Lang, [string[], string]> = {
  fa: [['400 17px Peyda', '600 17px Peyda', '400 17px "Vazirmatn Variable"', '500 40px "Alexandria Variable"', '400 40px Rooyin'], 'سینتکس گچپژ ۱۲۳'],
  en: [['400 17px "Funnel Sans Variable"', '500 40px "Funnel Display Variable"', '400 40px Rooyin'], 'Syntex 123'],
}
const load = (lang: Lang) => Promise.allSettled(FACES[lang][0].map((face) => document.fonts.load(face, FACES[lang][1])))

async function toClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    // Some browsers keep the clipboard closed inside a frame. The old way still works there, from inside an open window.
    const focus = document.activeElement as HTMLElement | null
    const box = (document.querySelector('dialog[open]') ?? document.body).appendChild(document.createElement('textarea'))
    box.value = value
    box.style.cssText = 'position:fixed;opacity:0'
    box.select()
    const ok = document.execCommand('copy')
    box.remove()
    focus?.focus({ preventScroll: true })
    return ok
  }
}

/** Everything the visitor reads comes from here, in the language of the moment. Both languages arrive with the page. */
export function Speak({ first, site, children }: { first: Lang; site: Site; children: ReactNode }) {
  const [lang, setLang] = useState(first)
  const [view, open] = useState<View | null>(null)
  const [note, setNote] = useState<Speech['note']>(null)
  const busy = useRef(false)
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined)
  const other: Lang = lang === 'fa' ? 'en' : 'fa'

  const change = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    document.cookie = `syntex-lang=${other};path=/;max-age=31536000;samesite=lax`
    await pixelChange(() => {
      const put = () => {
        document.documentElement.lang = other
        document.documentElement.dir = dirOf(other)
        document.title = site.text[other].meta.title
        flushSync(() => setLang(other))
      }
      const director = getDirector()
      if (director) director.turn(put)
      else put()
      try {
        history.replaceState(null, '', location.pathname.replace(/^\/(fa|en)/, `/${other}`) + location.search)
      } catch {
        // A page inside a frame may not own its address. The language still changes.
      }
    }, load(other))
    busy.current = false
  }, [other, site])

  const { details } = site
  const t = site.text[lang]
  const copy = useCallback(
    async (what: 'email' | 'phone') => {
      const value = what === 'email' ? details.email : plain(details.phone)
      if (!(await toClipboard(value))) {
        location.href = `${what === 'email' ? 'mailto' : 'tel'}:${value}`
        return
      }
      setNote({ text: what === 'email' ? t.contact.emailCopied : t.contact.phoneCopied, id: Date.now() })
      clearTimeout(rest.current)
      rest.current = setTimeout(() => setNote(null), 2400)
    },
    [details, t],
  )
  const speech = useMemo<Speech>(() => ({ lang, t, details, change: () => void change(), warm: () => void load(other), view, open, copy, note }), [lang, t, details, change, other, view, copy, note])
  return <Speaking.Provider value={speech}>{children}</Speaking.Provider>
}
