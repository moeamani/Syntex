'use client'
import { type ComponentProps, useEffect, useRef } from 'react'

/** Text that comes into focus word by word. Words stay whole, so Persian letters keep their joins. */
export function Words({ as: Tag = 'h2', text, soft, ...rest }: { as?: 'h2' | 'p' | 'h3'; text: string; soft?: string } & Omit<ComponentProps<'h2'>, 'ref'>) {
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
      {soft && <span>{split(soft)}</span>}
    </Tag>
  )
}
