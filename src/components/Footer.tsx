'use client'
import { useEffect, useState } from 'react'
import { copy, type Lang } from '@/content/copy'
import { getDirector } from '@/stage/director'

export function Footer({ lang }: { lang: Lang }) {
  const [calm, setCalm] = useState(false)
  useEffect(() => setCalm(getDirector()?.calm ?? false), [])
  return (
    <footer className="end">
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
        {copy[lang].calm}
      </button>
      <span dir="ltr">syntex.group</span>
    </footer>
  )
}
