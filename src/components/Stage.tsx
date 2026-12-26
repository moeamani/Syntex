'use client'
import { useEffect } from 'react'
import { getDirector } from '@/stage/director'

/** The canvas behind every page. It sits in the layout, so it survives navigation. */
export function Stage() {
  return <canvas id="stage" aria-hidden="true" />
}

/** Hands the page it sits in to the director. */
export function Scenes() {
  useEffect(() => {
    const main = document.getElementById('main')
    const director = getDirector()
    if (!main || !director) return
    director.mount(main)
    return () => director.unmount()
  }, [])
  return null
}
