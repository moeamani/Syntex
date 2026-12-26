'use client'
import { type ReactNode, useRef } from 'react'
import { Slabs } from './Slabs'

/** The last screen: both halves of the logo close in on the invitation. */
export function Finish({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  return (
    <section id="contact" className="finish" data-mark="hq">
      <Slabs mark="hq" around={inner} />
      <div className="inner" ref={inner}>
        {children}
      </div>
    </section>
  )
}
