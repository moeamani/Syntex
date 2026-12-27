'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'
import { getDirector } from '@/stage/director'

/** A link to another page of the site. The words leave first, then the dots travel. A link to a part of this page only scrolls. */
export function Go({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter()
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const [page, part] = href.split('#')
        e.preventDefault()
        if (page === location.pathname) {
          // Not through the router: after a change of language it still holds the page of the first one.
          getDirector()?.scrollTo((part && document.getElementById(part)) || 0)
          return
        }
        void getDirector()
          ?.leave()
          .then(() => router.push(href))
      }}
    />
  )
}
