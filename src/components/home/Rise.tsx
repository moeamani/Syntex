'use client'
import { type ReactNode, useRef } from 'react'
import { useFrame } from './draw'

/** Moves its content against the scroll by `by` times the distance from the middle of the window. */
export function Rise({ by, className, children }: { by: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useFrame(ref, (el, _, calm) => {
    const box = el.parentElement!.getBoundingClientRect()
    el.style.translate = calm ? '' : `0 ${((box.top + box.height / 2 - innerHeight / 2) * by).toFixed(1)}px`
  })
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
