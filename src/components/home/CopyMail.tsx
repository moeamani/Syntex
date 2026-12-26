'use client'
import { useRef, useState } from 'react'

/** Copies the address, for people whose mail is not set up on this device. */
export function CopyMail({ mail, label, done }: { mail: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false)
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mail)
    } catch {
      // Some browsers keep the clipboard closed inside a frame. The old way still works there.
      const box = document.body.appendChild(document.createElement('textarea'))
      box.value = mail
      box.style.cssText = 'position:fixed;opacity:0'
      box.select()
      const ok = document.execCommand('copy')
      box.remove()
      if (!ok) return
    }
    setCopied(true)
    clearTimeout(rest.current)
    rest.current = setTimeout(() => setCopied(false), 2200)
  }
  return (
    <button type="button" className="copymail" onClick={copy}>
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  )
}
