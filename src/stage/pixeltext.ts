import { glow, type MarkName, MARKS } from '@/content/marks'

/*
 * The change of language. All text on screen is copied onto a canvas, falls apart into squares, turns into the squares
 * of the other language and comes back into focus. The real text underneath changes while it is covered.
 */
const SIZES = [2, 3, 5, 7, 9]
const TINTS = (Object.keys(MARKS) as MarkName[]).filter((m) => m !== 'backend').map((m) => [1, 3, 5].map((i) => parseInt(glow(m).slice(i, i + 2), 16)))
const OUT = 340
const MIX = 420
const IN = 340
const GLIDE = 700

type Box = [left: number, top: number, right: number, bottom: number]
type Tiny = { size: number; w: number; h: number; data: ImageData; canvas: HTMLCanvasElement }

const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}
const meet = (a: Box, b: Box): Box => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]
const boxOf = (r: DOMRect, grow = 0): Box => [r.left - grow, r.top - grow, r.right + grow, r.bottom + grow]

/** All text that can be seen right now, word by word, where it stands. */
function snapshot(w: number, h: number) {
  const canvas = sheet(w, h)
  const ctx = canvas.getContext('2d')!
  const known = new Map<Element, { see: number; clip: Box }>()
  const stateOf = (el: Element): { see: number; clip: Box } => {
    const had = known.get(el)
    if (had) return had
    const up = el.parentElement ? stateOf(el.parentElement) : { see: 1, clip: [0, 0, w, h] as Box }
    const style = getComputedStyle(el)
    const cuts = el !== document.documentElement && el !== document.body && style.overflow !== 'visible'
    const state = { see: up.see * Number(style.opacity), clip: cuts ? meet(up.clip, boxOf(el.getBoundingClientRect(), 10)) : up.clip }
    known.set(el, state)
    return state
  }
  const range = document.createRange()
  const write = (root: Element | null) => {
    if (!root) return
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      const el = node.parentElement!
      if (!node.nodeValue?.trim() || el.closest('noscript, style, script, dialog')) continue
      const { see, clip } = stateOf(el)
      const style = getComputedStyle(el)
      if (see < 0.05 || style.visibility === 'hidden' || clip[2] <= clip[0] || clip[3] <= clip[1]) continue
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      ctx.direction = style.direction as CanvasDirection
      ctx.textAlign = 'left'
      ctx.fillStyle = style.color
      ctx.globalAlpha = see
      for (const word of node.nodeValue.matchAll(/\S+/g)) {
        range.setStart(node, word.index)
        range.setEnd(node, word.index + word[0].length)
        const r = range.getClientRects()[0]
        if (!r || r.width < 1 || r.left > clip[2] || r.right < clip[0] || r.top > clip[3] || r.bottom < clip[1]) continue
        const m = ctx.measureText(word[0])
        const tall = r.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)
        ctx.save()
        ctx.beginPath()
        ctx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1])
        ctx.clip()
        ctx.setTransform(r.width / (m.width || r.width), 0, 0, tall, r.left, r.top + m.fontBoundingBoxAscent * tall)
        ctx.fillText(word[0], 0, 0)
        ctx.restore()
      }
    }
  }
  write(document.querySelector('main'))
  // The dock lies over the page, so the text behind it goes.
  const dock = document.querySelector('.dock')
  if (dock) {
    const [l, t, r, b] = boxOf(dock.getBoundingClientRect())
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(l, t, r - l, b - t)
    write(dock)
  }
  return canvas
}

/** The same picture in squares of one size. Thin letters would fade, so their squares are made stronger. */
function squares(from: HTMLCanvasElement, size: number): Tiny {
  const canvas = sheet(from.width / size, from.height / size)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(from, 0, 0, from.width / size, from.height / size)
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const gain = 1.15 + size * 0.12
  for (let i = 3; i < data.data.length; i += 4) {
    const a = data.data[i] / 255
    data.data[i] = a < 0.14 ? 0 : Math.min(255, a * gain * 255)
  }
  ctx.putImageData(data, 0, 0)
  return { size, w: canvas.width, h: canvas.height, data, canvas }
}

const frames = (ms: number, draw: (k: number) => void) =>
  new Promise<void>((done) => {
    const from = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - from) / ms))
      draw(k)
      if (k < 1) requestAnimationFrame(step)
      else done()
    }
    requestAnimationFrame(step)
  })

/** `change` puts the other language on the page. `ready` is there for fonts that still have to load. */
export async function pixelChange(change: () => void, ready: Promise<unknown>) {
  const root = document.documentElement
  if (root.classList.contains('calm') || document.hidden) return change()
  const w = root.clientWidth
  const h = innerHeight
  const cover = sheet(w, h)
  const ctx = cover.getContext('2d')
  if (!ctx) return change()
  cover.className = 'pixelchange'
  cover.setAttribute('aria-hidden', 'true')
  const show = (t: Tiny) => {
    ctx.clearRect(0, 0, cover.width, cover.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(t.canvas, 0, 0, t.w * t.size, t.h * t.size)
  }
  let changed = false
  try {
    const before = snapshot(w, h)
    const old = SIZES.map((s) => squares(before, s))
    const last = old[old.length - 1]
    const dice = Float32Array.from({ length: last.w * last.h }, Math.random)
    const mixed = sheet(last.w, last.h)
    const pen = mixed.getContext('2d')!
    const paper = pen.createImageData(last.w, last.h)
    /** Squares of one picture give way to the other in no order. On the way, each lights up in a department colour. */
    const between = (a: Tiny, b: Tiny, k: number, seed: number) => {
      const out = paper.data
      for (let i = 0; i < dice.length; i++) {
        const at = k * 1.35 - dice[i]
        const from = at > 0.35 ? b : a
        const j = i * 4
        out.set(from.data.data.subarray(j, j + 4), j)
        if (at <= 0 || at > 0.35) continue
        const alpha = Math.max(a.data.data[j + 3], b.data.data[j + 3])
        const [r, g, bl] = TINTS[Math.floor(dice[i] * 997 + seed) % TINTS.length]
        out[j] = r
        out[j + 1] = g
        out[j + 2] = bl
        out[j + 3] = alpha
      }
      pen.putImageData(paper, 0, 0)
      show({ ...last, canvas: mixed })
    }

    show(old[0])
    document.body.append(cover)
    root.classList.add('changing')
    await frames(OUT, (k) => show(old[Math.min(SIZES.length - 1, Math.floor(k * SIZES.length))]))
    // A font that is slow to arrive holds the squares for a moment, but not for long.
    await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))])
    const boxes = [...document.querySelectorAll('.dock > *, .hero .gold')].map((el) => ({ el, from: el.getBoundingClientRect() }))
    changed = true
    change()
    // Reading the other way mirrors the buttons. They glide to their new places.
    const moves = boxes.flatMap(({ el, from }) => {
      const to = el.getBoundingClientRect()
      const x = from.left + from.width / 2 - to.left - to.width / 2
      return from.width && to.width && Math.abs(x) > 1 ? [el.animate([{ translate: `${x}px 0` }, { translate: '0 0' }], { duration: GLIDE, easing: 'cubic-bezier(0.6, 0, 0.1, 1)' })] : []
    })
    // The scenes place their own text, once per frame.
    await frames(40, () => {})
    // The new text is read where it will stand, not where its button is on the way.
    const times = moves.map((m) => m.currentTime)
    moves.forEach((m) => m.finish())
    const after = snapshot(w, h)
    moves.forEach((m, i) => {
      m.currentTime = times[i]
      m.play()
    })
    const fresh = SIZES.map((s) => squares(after, s))
    await frames(MIX, (k) => between(last, fresh[fresh.length - 1], k, Math.floor(k * 9)))
    await frames(IN, (k) => show(fresh[Math.max(0, SIZES.length - 1 - Math.floor(k * SIZES.length))]))
  } catch (error) {
    console.warn('The language changed without its pixels:', error)
    if (!changed) change()
  } finally {
    root.classList.remove('changing')
    cover.remove()
  }
}
