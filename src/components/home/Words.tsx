'use client'
import { type ComponentProps, useEffect, useRef } from 'react'

/** Text that comes into focus word by word, with one part in pixel letters. Words stay whole, so Persian letters keep their joins. */
export function Words({ as: Tag = 'h2', text, last, after, ...rest }: { as?: 'h2' | 'p' | 'h3'; text: string; last?: string; after?: string } & Omit<ComponentProps<'h2'>, 'ref'>) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current!
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      el.classList.add('on')
      seen.disconnect()
    }, { rootMargin: '0px 0px -14% 0px' })
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  let i = 0
  const split = (v: string) =>
    v.split(' ').map((w, k) => (
      <i key={k} style={{ '--i': i++ } as React.CSSProperties}>
        {w}{' '}
      </i>
    ))
  return (
    <Tag ref={ref} {...rest} className={`words ${rest.className ?? ''}`}>
      {split(text)}
      {last && (
        <i style={{ '--i': i++ } as React.CSSProperties}>
          <em className="px dots">{last}</em>{' '}
        </i>
      )}
      {after && split(after)}
    </Tag>
  )
}
