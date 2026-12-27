'use client'
import { useSpeech } from './Speak'

export function Skip() {
  return (
    <a className="skip" href="#main">
      {useSpeech().t.menu.skip}
    </a>
  )
}
