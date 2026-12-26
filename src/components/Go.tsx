'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'
import { getDirector } from '@/stage/director'

/** A link to another page of the site. The words leave first, then the dots travel. */
export function Go({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter()
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        const samePage = href.split('#')[0] === location.pathname
        if (e.defaultPrevented || samePage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        void getDirector()
          ?.leave()
          .then(() => router.push(href))
      }}
    />
  )
}
