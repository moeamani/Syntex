'use client'
import { useEffect, useRef } from 'react'
import { type DotMap, parseDots } from '@/stage/forms'
import { loadFile } from '@/stage/director'
import { drawPlate } from '@/stage/plate'

/** One product screen, printed in ink and gold dots. The pointer is a lens. */
export function Plate({ src, label, tall }: { src: string; label: string; tall: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const still = document.documentElement.classList.contains('calm')
    const lens = { x: 0, y: 0, tx: 0, ty: 0, k: 0, tk: 0 }
    let map: DotMap | null = null
    let reveal = still ? 1 : 0
    let seen = false
    let frame = 0
    let last = 0
    const paint = (now: number) => {
      frame = 0
      if (!map) return
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      const e = 1 - Math.exp(-dt * 9)
      if (seen) reveal = Math.min(1, reveal + dt / 1.5)
      lens.x += (lens.tx - lens.x) * e
      lens.y += (lens.ty - lens.y) * e
      lens.k += (lens.tk - lens.k) * e
      const d = canvas.width / canvas.clientWidth
      drawPlate(ctx, map, canvas.width, canvas.height, reveal, { x: lens.x * d, y: lens.y * d, r: canvas.width * (tall ? 0.34 : 0.17), k: lens.k })
      if ((seen && reveal < 1) || Math.abs(lens.tk - lens.k) > 0.01 || Math.hypot(lens.tx - lens.x, lens.ty - lens.y) > 0.4) ask()
    }
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const size = () => {
      if (!map) return
      canvas.width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1))
      canvas.height = Math.round((canvas.width * map.h) / map.w)
      ask()
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        loadFile(src)
          .then((b) => {
            map = parseDots(b)
            size()
          })
          .catch((error) => console.warn('Plate is missing:', error))
      },
      { rootMargin: '100%' },
    )
    const inView = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        seen = true
        inView.disconnect()
        ask()
      }
    }, { threshold: 0.25 })
    const onMove = (e: PointerEvent) => {
      if (still) return
      const r = canvas.getBoundingClientRect()
      lens.tx = e.clientX - r.left
      lens.ty = e.clientY - r.top
      if (lens.k < 0.02) {
        lens.x = lens.tx
        lens.y = lens.ty
      }
      lens.tk = 1
      ask()
    }
    const onLeave = () => {
      lens.tk = 0
      ask()
    }
    const resize = new ResizeObserver(size)
    near.observe(canvas)
    inView.observe(canvas)
    resize.observe(canvas)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      near.disconnect()
      inView.disconnect()
      resize.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [src, tall])
  return <canvas ref={ref} role="img" aria-label={label} className="block w-full" />
}
