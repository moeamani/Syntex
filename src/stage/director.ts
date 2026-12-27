import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { Engine, type Frame } from './engine'
import * as F from './forms'
import { CAMERA, clamp, lerpMatrix, mix, perspective, smooth, VIEW_H } from './math'
import { Guide } from './guide'
import { type Pose, POSES, type PoseSpec, type View } from './poses'
import { ringAt } from './ring'
import type { SceneCue, ScreenForm } from './scenes'

type Scene = SceneCue & { a: number; b: number; T: number; L: number }
type Shot = { form: string; spec: PoseSpec; pose: Pose }
type Caption = { el: HTMLElement; a: number; b: number }

const FILES = { car: '/stage/car.bin', screen: '/stage/screen.dots', phone: '/stage/phone.dots' }
const PLACE = 'syntex-place'

/** Browsers with storage turned off throw on every access. The site works the same without it. */
function stored(key: string, value?: string) {
  try {
    if (value === undefined) return sessionStorage.getItem(key)
    sessionStorage.setItem(key, value)
  } catch {
    // nothing to remember then
  }
  return null
}

const cache = new Map<string, Promise<ArrayBuffer>>()
let read: (url: string) => Promise<ArrayBuffer> = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  return r.arrayBuffer()
}
/** Lets a static preview supply its own files. */
export const useFiles = (fn: typeof read) => {
  read = fn
}
const load = (url: string) => {
  let p = cache.get(url)
  if (!p) {
    p = read(url)
    cache.set(url, p)
    p.catch(() => cache.delete(url))
  }
  return p
}

/** For components that draw dots themselves. Shares the cache above. */
export const loadFile = (url: string) => load(url)

/**
 * Runs the whole site from one place: the scroll position chooses the scene, the scene chooses
 * the form of the dots and the caption. The canvas lives in the layout, so when the page
 * changes the dots travel from the last scene of one page to the first scene of the next.
 */
export class Director {
  private engine: Engine | null = null
  private lenis: Lenis | null = null
  private main: HTMLElement | null = null
  private scenes: Scene[] = []
  private captions: Caption[] = []
  private clean: (() => void)[] = []
  private context: gsap.Context | null = null
  private hero: HTMLElement | null = null
  private end: { T: number; H: number; h: number } | null = null
  private topDisc = false
  private lead: ReturnType<typeof leadLine> = null
  private ticks: HTMLElement[] = []
  private ticksAt = { T: 0, L: 1 }

  private vw = 1
  private vh = 1
  private y = 0
  /** The scroll position as drawn: slightly behind the page, so that everything moves softly together. */
  get at() {
    return this.y
  }
  readonly guide = new Guide()
  /** Counts the jumps along a link. The scenes the visitor did not pass on the way start from their beginning. */
  cuts = 0
  /** The opening plays by its own clock. It turns the scroll (in pixels) into its place in the story (in screens). */
  story: ((y: number, dt: number) => number) | null = null
  /** Where that story is now, in the pixels it would take if it followed the scroll one to one. */
  private told = 0
  get scene() {
    return this.told / Math.max(1, this.vh)
  }
  private born = performance.now()
  private last = 0
  private slow = 0
  private count = 0
  private quality = 1
  private dirty = true
  private rtl = false
  private shown: Shot | null = null
  private carry: { shot: Shot; at: number } | null = null
  private pointer = { x: -999, y: -999, fx: -999, fy: -999, p: 0, tp: 0, sx: 0, sy: 0, tx: 0, ty: 0, at: 0 }
  private seenWidth = 0
  private readonly coarse = matchMedia('(pointer: coarse)').matches
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)')
  private readonly probe: HTMLElement
  calm: boolean

  constructor(private canvas: HTMLCanvasElement) {
    gsap.registerPlugin(ScrollTrigger, SplitText)
    this.calm = this.motion.matches
    try {
      this.engine = new Engine(canvas, matchMedia('(max-width: 820px)').matches)
      const e = this.engine
      e.define('rim', F.rim)
      e.define('tangle', F.tangle)
      e.define('loosened', F.loosened)
      e.define('queue', F.queue)
      e.define('beacon', F.beacon)
      e.define('halo', F.halo)
      e.define('notes', F.notes)
      e.define('dust', F.dust)
      e.define('answers', F.answers)
      e.define('panel', F.panel)
    } catch (error) {
      console.warn('The dot stage is off:', error)
      document.documentElement.classList.add('no-stage')
    }
    this.probe = document.body.appendChild(document.createElement('div'))
    this.probe.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden'
    addEventListener('pointermove', this.onPointer, { passive: true })
    addEventListener('resize', this.onResize)
    this.motion.addEventListener('change', (e) => this.setCalm(e.matches))
    gsap.ticker.lagSmoothing(0)
    gsap.ticker.add(this.frame)
    this.setCalm(this.calm)
  }

  /* ---------------------------------------------------------------- pages */

  mount(main: HTMLElement) {
    this.unmount()
    const forms = JSON.parse(main.dataset.forms ?? '[]') as ScreenForm[]
    this.main = main
    this.rtl = document.documentElement.dir === 'rtl'
    document.documentElement.classList.remove('leaving', 'go')
    this.hero = main.querySelector('[data-hero]')
    this.lead = leadLine(main)
    this.ticks = [...main.querySelectorAll<HTMLElement>('[data-ticks] i')]
    if (this.shown && !this.calm) this.carry = { shot: this.shown, at: performance.now() }
    this.y = scrollY

    void this.prepare(main, forms)
    this.measure()
    this.returnToPlace(main)

    const observer = new ResizeObserver(() => {
      this.measure()
      ScrollTrigger.refresh()
    })
    observer.observe(main)
    this.clean.push(() => observer.disconnect())
    document.fonts.ready.then(() => {
      if (this.main !== main) return
      this.measure()
      this.reveals(main)
      // The browser puts a linked section at the top of the window. Some of ours have a better place.
      const target = location.hash && document.getElementById(location.hash.slice(1))
      if (target && Math.abs(this.top(target) - scrollY) < 4) this.jump(this.place(target))
    })

    const go = setTimeout(() => document.documentElement.classList.add('go'), this.calm ? 0 : 250)
    this.clean.push(() => clearTimeout(go))
    const onClick = (e: MouseEvent) => this.onAnchor(e)
    document.addEventListener('click', onClick)
    this.clean.push(() => document.removeEventListener('click', onClick))
    this.dirty = true
  }

  unmount() {
    this.clean.splice(0).forEach((f) => f())
    this.context?.revert()
    this.context = null
    this.scenes = []
    this.captions = []
    this.main = null
    this.hero = null
    this.end = null
    this.lead = null
  }

  /** Let the words go before the page changes. */
  leave() {
    if (this.calm) return Promise.resolve()
    document.documentElement.classList.add('leaving')
    return new Promise<void>((done) => setTimeout(done, 380))
  }

  /** Switching the language keeps the visitor where they were on the page. */
  rememberPlace(lang: string) {
    document.cookie = `syntex-lang=${lang};path=/;max-age=31536000;samesite=lax`
    const parts = [...(this.main?.children ?? [])] as HTMLElement[]
    const i = parts.findLastIndex((p) => this.top(p) <= scrollY + 1)
    if (i >= 0) stored(PLACE, JSON.stringify([i, (scrollY - this.top(parts[i])) / parts[i].offsetHeight]))
  }
  /** Changes the language without leaving the page: the visitor stays at the same spot, and the stage reads the new direction. */
  turn(change: () => void) {
    const { main } = this
    const parts = [...(main?.children ?? [])] as HTMLElement[]
    const i = parts.findLastIndex((p) => this.top(p) <= scrollY + 1)
    const from = i < 0 ? 0 : (scrollY - this.top(parts[i])) / Math.max(1, parts[i].offsetHeight)
    change()
    if (!main) return
    this.rtl = document.documentElement.dir === 'rtl'
    this.measure()
    ScrollTrigger.refresh()
    if (i >= 0) this.jump(this.top(parts[i]) + from * parts[i].offsetHeight)
  }

  /** Keeps the page still while a window is open over it. */
  still(on: boolean) {
    const root = document.documentElement
    // The space of the scrollbar stays, so nothing jumps to the side.
    root.style.paddingInlineEnd = on ? `${innerWidth - root.clientWidth}px` : ''
    root.classList.toggle('still', on)
    if (on) this.lenis?.stop()
    else this.lenis?.start()
  }

  private returnToPlace(main: HTMLElement) {
    const saved = stored(PLACE)
    stored(PLACE, '')
    const target = location.hash && document.getElementById(location.hash.slice(1))
    let y: number | null = null
    if (saved) {
      const [i, f] = JSON.parse(saved) as [number, number]
      const el = main.children[i] as HTMLElement | undefined
      if (el) y = this.top(el) + f * el.offsetHeight
    } else if (target) y = this.place(target)
    if (y !== null) this.jump(y)
  }
  private jump(y: number) {
    if (this.lenis) this.lenis.scrollTo(y, { immediate: true, force: true })
    else scrollTo(0, y)
    this.guide.clear()
    this.y = y
  }

  /** Fetch what this page needs, then build its forms one per idle moment, in scroll order. */
  private async prepare(main: HTMLElement, forms: ScreenForm[]) {
    const e = this.engine
    if (!e) return
    const wanted = new Set<string>()
    main.querySelectorAll<HTMLElement>('[data-scenes]').forEach((s) => (JSON.parse(s.dataset.scenes!) as SceneCue[]).forEach((c) => wanted.add(c.form)))
    const dots = async (url: string) => F.parseDots(await load(url))
    const jobs: Promise<void>[] = []
    const need = (id: string, make: () => Promise<F.FormSpec>) => {
      if (!wanted.has(id) || e.has(id)) return
      jobs.push(make().then((spec) => e.define(id, spec)).catch((error) => console.warn(`Form "${id}" is missing:`, error)))
    }
    need('car', async () => F.car(F.parseCar(await load(FILES.car))))
    need('planes', async () => F.planes(await dots(FILES.screen)))
    need('wire', async () => F.wirePhone(await dots(FILES.phone)))
    need('phone', async () => F.phone(await dots(FILES.phone)))
    need('phones', async () => F.phones(await dots(FILES.phone)))
    for (const f of forms) {
      need(f.id, async () => {
        const maps = await Promise.all(f.screens.map(dots))
        return f.shape === 'ring' ? F.ring(maps) : f.shape === 'skyline' ? F.skyline(maps[0]) : F.layers(maps)
      })
    }
    const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 900 }) : setTimeout(fn, 60))
    const next = () => {
      if (this.main !== main) return
      const id = [...wanted].find((w) => e.has(w) && !e.built(w))
      if (!id) return
      e.build(id)
      this.dirty = true
      idle(next)
    }
    idle(next)
    await Promise.all(jobs)
    this.dirty = true
    idle(next)
  }

  /* ---------------------------------------------------------------- layout */

  private top = (e: Element) => e.getBoundingClientRect().top + scrollY

  private measure = () => {
    const { main } = this
    if (!main) return
    this.vw = document.documentElement.clientWidth
    this.vh = this.coarse ? this.probe.offsetHeight : innerHeight
    this.canvas.style.height = `${this.vh}px`
    const { vh } = this
    this.scenes = []
    this.captions = []
    main.querySelectorAll<HTMLElement>('[data-scenes]').forEach((el) => {
      const cross = el.dataset.span === 'cross'
      const T = this.top(el) - (cross ? vh : 0)
      const L = Math.max(1, cross ? el.offsetHeight + vh : el.offsetHeight - vh)
      for (const c of JSON.parse(el.dataset.scenes!) as SceneCue[]) this.scenes.push({ ...c, T, L, a: T + c.hold[0] * L, b: T + c.hold[1] * L })
      el.querySelectorAll<HTMLElement>('[data-step]').forEach((c) => {
        const [a, b] = c.dataset.step!.split(',').map(Number)
        this.captions.push({ el: c, a: T + (a ? a * L : -0.12 * vh), b: T + (b > 1 ? L + 0.35 * vh : b * L) })
      })
      if (el.contains(this.ticks[0] ?? null)) this.ticksAt = { T, L }
    })
    this.scenes.sort((p, q) => p.a - q.a)
    this.topDisc = !!main.querySelector('[data-disc="top"]')
    const c = main.querySelector('[data-disc="end"]') as HTMLElement | null
    const foot = document.documentElement.scrollHeight - vh
    this.end = c ? { T: this.top(c), H: c.offsetHeight, h: this.top(c.querySelector('h2')!) - foot } : null
    // Pinned sections, and the ways between them. The contact has no pin: its way starts where the gold circle rises.
    const pins = [...main.querySelectorAll<HTMLElement>('[data-pin]')]
    const rise = main.querySelector('[data-end]')
    const screen = pins[0]?.querySelector<HTMLElement>('.hold')?.offsetHeight ?? vh
    this.guide.screen = screen
    this.guide.gaps = pins.slice(1).map((p, i): [number, number] => [this.top(pins[i]) + pins[i].offsetHeight - screen, this.top(p) + screen * 0.02])
    if (rise) this.guide.gaps.push([this.top(rise), document.documentElement.scrollHeight - innerHeight])
    this.lead?.measure(this.top)
    this.engine?.size(this.vw, vh, this.ratio)
    this.dirty = true
  }

  private get tall() {
    return this.vw / this.vh < 0.9
  }
  private get ratio() {
    return Math.min(devicePixelRatio || 1, this.tall ? 2 : 1.75) * this.quality
  }

  private onResize = () => {
    // On phones the browser bar changes the height while scrolling. Only a new width counts.
    if (this.coarse && innerWidth === this.seenWidth) return
    this.seenWidth = innerWidth
    this.measure()
  }

  /** Large headings outside the pinned scenes rise line by line. */
  private reveals(main: HTMLElement) {
    if (this.calm) return
    this.context = gsap.context(() => {
      main.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          linesClass: 'rise',
          onSplit: (self) => gsap.from(self.lines, { yPercent: 112, duration: 1.25, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 84%', once: true } }),
        })
      })
      main.querySelectorAll<HTMLElement>('[data-row]').forEach((el) =>
        gsap.from(el, { '--row': 0, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      )
    }, main)
  }

  /* ---------------------------------------------------------------- input */

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const m = this.pointer
    if (m.fx < -900) {
      m.x = e.clientX
      m.y = e.clientY
    }
    m.fx = e.clientX
    m.fy = e.clientY
    m.tp = 1
    m.at = performance.now()
    m.tx = (e.clientX / this.vw) * 2 - 1
    m.ty = (e.clientY / this.vh) * 2 - 1
    this.dirty = true
  }

  private onAnchor(e: MouseEvent) {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]')
    if (!a || e.defaultPrevented || a.pathname !== location.pathname || e.metaKey || e.ctrlKey) return
    const target = document.getElementById(a.hash.slice(1))
    if (!target) return
    e.preventDefault()
    if (target === this.main) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    this.scrollTo(target)
  }

  private place(target: Element) {
    if (target.matches('[data-disc="end"]')) return document.documentElement.scrollHeight - innerHeight
    return this.top(target) + (target.classList.contains('track') ? this.vh * 0.12 : target.matches('.flight, .steps') ? this.vh * 0.04 : 0)
  }

  scrollTo(target: Element | number) {
    const y = typeof target === 'number' ? target : this.place(target)
    if (this.lenis && this.main?.hasAttribute('data-flat')) return this.leap(y)
    if (this.lenis) this.lenis.scrollTo(y, { duration: 1.6, easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2) })
    else scrollTo(0, y)
  }

  /** A link on the home page: the picture goes dark for a moment and comes back at the right place, so no scene has to race past. */
  private leap(y: number) {
    const root = document.documentElement
    root.classList.add('leap')
    setTimeout(() => {
      this.cuts++
      this.jump(y)
      setTimeout(() => root.classList.remove('leap'), 90)
    }, 320)
  }

  setCalm(v: boolean) {
    this.calm = v
    document.documentElement.classList.toggle('calm', v)
    this.lenis?.destroy()
    this.lenis = null
    if (!v) {
      this.lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, syncTouch: true, smoothKeyboard: true, virtualScroll: this.guide.steer })
      this.lenis.on('scroll', ScrollTrigger.update)
    }
    this.guide.lenis = this.lenis
    this.guide.clear()
    this.dirty = true
  }

  /* ---------------------------------------------------------------- frame */

  private get clock() {
    return this.calm ? 8 : (performance.now() - this.born) / 1000
  }

  private frame = () => {
    const now = performance.now()
    const dt = Math.min(0.1, (now - this.last) / 1000 || 0.016)
    this.last = now
    this.lenis?.raf(now)
    this.guide.step(dt)
    const m = this.pointer
    const ease = (k: number) => 1 - Math.exp(-dt * k)
    if (now - m.at > 1400) m.tp = 0
    m.x += (m.fx - m.x) * ease(9)
    m.y += (m.fy - m.y) * ease(9)
    m.p += (m.tp - m.p) * ease(4)
    m.sx += (m.tx - m.sx) * ease(2.5)
    m.sy += (m.ty - m.sy) * ease(2.5)
    const before = this.y
    const y = scrollY
    this.y = this.calm ? y : this.y + (y - this.y) * ease(14)
    if (Math.abs(y - this.y) < 0.4) this.y = y
    if (document.hidden || (this.calm && !this.dirty && before === this.y)) return
    this.dirty = false
    this.told = this.story ? this.story(this.y, dt) * this.vh : this.y
    this.page(this.y)
    this.paint(this.told)
    // On slower machines the resolution drops, never the picture.
    if (!this.calm) {
      this.slow = this.slow * 0.94 + dt * 0.06
      if (++this.count > 70 && this.slow > 0.024 && this.quality > 0.56) {
        this.quality *= 0.82
        this.count = 0
        this.engine?.size(this.vw, this.vh, this.ratio)
      }
    }
  }

  private page(y: number) {
    this.hero?.style.setProperty('--hs', clamp(this.told / this.vh).toFixed(3))
    for (const c of this.captions) c.el.classList.toggle('on', y >= c.a && y < c.b)
    const q = (y - this.ticksAt.T) / this.ticksAt.L
    this.ticks.forEach((i, n) => i.style.setProperty('--w', clamp(q * this.ticks.length - n).toFixed(3)))
    this.main?.querySelectorAll<HTMLElement>('.dots:not(.on)').forEach((d) => {
      if (d.getBoundingClientRect().top < this.vh * 0.84) d.classList.add('on')
    })
    this.lead?.update(y, this.vh, this.tall, (p) => {
      const s = this.scenes.find((c) => c.form === 'car')
      return s ? this.project(this.pose(s, y).M, p) : null
    })
  }

  /** The disc of the first screen, and the horizon at the end. */
  private disc(y: number) {
    const { vw, vh, tall, end } = this
    const c = end ? smooth(end.T - 0.25 * vh, end.T + end.H - vh * 1.02, y) : 0
    if (c > 0 && end) {
      const r = tall ? vw * 1.05 : vw * 0.6
      const rim = clamp(end.h - vh * (tall ? 0.13 : 0.15), vh * 0.06, vh * 0.34)
      return { x: vw / 2, y: mix(vh * 1.35, rim, c) + r, r, amt: smooth(0, 0.5, c), side: -1 }
    }
    const ring = ringAt(y, vw, vh, this.calm)
    return { x: ring.x, y: ring.y, r: ring.r, amt: this.topDisc ? ring.dots : 0, side: 1 }
  }

  private pose(s: Scene, y: number): Pose {
    const q = (y - s.T) / s.L
    const own = (y - s.a) / Math.max(1, s.b - s.a)
    const { calm, pointer, vw, vh } = this
    const view: View = { q, s: own, t: calm ? 0 : this.clock, d: this.rtl ? -1 : 1, tall: this.tall, vw, vh, VW: (VIEW_H * vw) / vh, px: calm ? 0 : pointer.sx, py: calm ? 0 : pointer.sy, disc: this.disc(y) }
    const p = (POSES[s.pose] as PoseSpec).at(view)
    return s.open ? { M: p.M, open: mix(s.open[0], s.open[1], p.open) } : p
  }

  private project(M: Float32Array, p: [number, number, number]): [number, number] {
    const at = (i: number) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]
    const k = (CAMERA / (CAMERA - at(2)) / VIEW_H) * this.vh
    return [this.vw / 2 + at(0) * k, this.vh / 2 - at(1) * k]
  }

  private shot(s: Scene, y: number): Shot {
    const ready = this.engine!.has(s.form)
    return { form: ready ? s.form : 'halo', spec: POSES[ready ? s.pose : 'halo'] as PoseSpec, pose: ready ? this.pose(s, y) : this.pose({ ...s, pose: 'halo', open: undefined }, y) }
  }

  private paint(y: number) {
    const { engine: e, scenes, vw, vh, tall, calm, pointer } = this
    // On the home page only the first screen uses the stage. The rest covers it.
    const flat = this.main?.hasAttribute('data-flat')
    if (!e || e.lost || (flat && y > vh * 1.6)) return
    let from: Shot
    let to: Shot
    let m = 0
    if (scenes.length) {
      let i = 0
      while (i < scenes.length - 1 && y >= scenes[i + 1].a) i++
      from = to = this.shot(scenes[i], y)
      if (i < scenes.length - 1 && y > scenes[i].b) {
        to = this.shot(scenes[i + 1], y)
        m = clamp((y - scenes[i].b) / Math.max(1, scenes[i + 1].a - scenes[i].b))
      }
    } else if (this.shown) from = to = this.shown
    else return

    // The same form in two scenes in a row: move the camera, keep the dots together.
    if (m > 0 && from.form === to.form) {
      const k = smooth(0, 1, m)
      from = to = { form: from.form, spec: from.spec, pose: { M: lerpMatrix(from.pose.M, to.pose.M, k), open: mix(from.pose.open, to.pose.open, k) } }
      m = 0
    }
    // Arriving from another page.
    let arrive = 1
    if (this.carry) {
      arrive = calm ? 1 : smooth(0, 1, (performance.now() - this.carry.at) / 1500)
      if (arrive >= 1) this.carry = null
      else {
        to = m > 0.5 ? to : from
        from = this.carry.shot
        m = arrive
      }
    }
    if (!this.carry) this.shown = m > 0.5 ? to : from

    const t = this.clock
    const d = this.disc(y)
    const ending = d.side < 0
    let gain = mix(from.spec.gain, to.spec.gain, m)
    if (from.form === 'rim' && to.form === 'tangle') gain = mix(0, 0.62, smooth(0, 0.35, m))
    if (from.form === 'dust' && m === 0) gain = 0.55 * smooth(0.1, 0.6, d.amt)
    const intro = calm || !this.topDisc ? 1 : smooth(0.1, 2.2, t)
    const angle = ending
      ? -Math.PI / 2 + (calm ? 0 : Math.sin(t * 0.22) * 0.5 + pointer.sx * 0.35)
      : Math.PI * 0.5 + (calm ? 0.75 : mix(1.5, 0.72 * Math.cos(Math.max(0, t - 2.2) * 0.26), smooth(0, 4.5, t)) - pointer.sx * 0.4)
    const frame: Frame = {
      t,
      from: from.form,
      to: to.form,
      m,
      M0: from.pose.M,
      M1: to.pose.M,
      open0: from.pose.open,
      open1: to.pose.open,
      P: perspective(vw / vh),
      size: mix(from.spec.size, to.spec.size, m) * (tall ? 0.86 : 1) * clamp(vh / 860, 0.72, 1.35),
      gain: gain * (tall ? 1.05 : 1),
      still: calm,
      sweep: calm ? 0.55 : (t * 0.11) % 1.25,
      pointer: [pointer.x, pointer.y, calm ? 0 : pointer.p],
      pitch: tall ? 5.2 : 6,
      eclipse: [d.x, d.y, d.r, d.amt * intro * (this.carry && !ending ? arrive : 1)],
      light: [angle, ending ? 5.5 : 3.1, ending ? -1 : 1, Math.min(vw * 0.075, vh * 0.08) * (ending || !this.topDisc ? 1 : 1 - 0.55 * ringAt(y, vw, vh, calm).k)],
      sun: [vw * 0.5, vh * 0.5, Math.max(vw * (tall ? 0.95 : 0.5), vh * 0.62), mix(from.spec.sun ?? 0, to.spec.sun ?? 0, m)],
    }
    e.draw(frame)
  }

  /** For screenshots and tests: go to a position and a moment in time. */
  seek(y: number, t?: number) {
    if (t != null) this.born = performance.now() - t * 1000
    this.carry = null
    this.jump(y)
    this.page(y)
    this.paint(y)
  }
}

/** The gold line that leaves the damaged panel and runs through the decisions. */
function leadLine(main: HTMLElement) {
  const box = main.querySelector<HTMLElement>('[data-lead]')
  if (!box) return null
  const section = box.closest<HTMLElement>('[data-scenes]')!
  const [line, base] = box.querySelectorAll('path')
  const hit = box.querySelector<HTMLElement>('[data-hit]')!
  const frame = section.querySelector<HTMLElement>('[data-corners]')
  const nodes = [...section.querySelectorAll<HTMLElement>('[data-nodes] li')]
  const list = nodes[0]?.parentElement
  let T = 0
  let L = 1
  let drawn = ''
  let length = 1
  return {
    measure(top: (e: Element) => number) {
      T = top(section)
      L = section.offsetHeight - innerHeight
      drawn = ''
    },
    update(y: number, vh: number, tall: boolean, project: (p: [number, number, number]) => [number, number] | null) {
      const q = (y - T) / L
      const on = q > 0.6 && q < 1.12
      box.classList.toggle('on', on)
      list?.classList.toggle('on', on)
      frame?.classList.toggle('on', q > 0.56 && q < 1.12)
      if (!on || !nodes.length) return
      const a = project([F.DENT[0], F.DENT[1], F.DENT[2]])
      if (!a) return
      const p = clamp((q - 0.62) / 0.3)
      const seen = clamp(p / 0.12)
      hit.style.transform = `translate(${a[0]}px,${a[1]}px) scale(${mix(1.9, tall ? 0.62 : 1, seen)})`
      hit.style.opacity = String(seen)
      const o = section.firstElementChild!.getBoundingClientRect()
      const at = (li: HTMLElement) => {
        const r = li.firstElementChild!.getBoundingClientRect()
        return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]
      }
      const s = at(nodes[0])
      const e = at(nodes[nodes.length - 1])
      const d = tall ? `M${a[0]} ${a[1] + 18}V${s[1] - 26}H${s[0]}V${e[1]}` : `M${a[0]} ${a[1] + 34}V${s[1] - 44}H${s[0]}V${s[1]}H${e[0]}`
      if (d !== drawn) {
        line.setAttribute('d', d)
        base.setAttribute('d', tall ? `M${s[0]} ${s[1]}V${e[1]}` : `M${s[0]} ${s[1]}H${e[0]}`)
        drawn = d
        length = line.getTotalLength()
        line.style.strokeDasharray = String(length)
      }
      const run = tall ? Math.abs(e[1] - s[1]) : Math.abs(e[0] - s[0])
      const before = (length - run) / length
      const g = clamp((p - 0.1) / 0.9)
      const done = g < 0.25 ? (g / 0.25) * before : before + ((g - 0.25) / 0.75) * (1 - before)
      line.style.strokeDashoffset = String(length * (1 - done))
      nodes.forEach((li, i) => li.classList.toggle('lit', done >= before + ((1 - before) * i) / (nodes.length - 1) - 0.004))
    },
  }
}

let director: Director | null = null
/** The one director of the site, created with the first page that needs it. */
export function getDirector() {
  const canvas = document.getElementById('stage') as HTMLCanvasElement | null
  if (!canvas) return null
  if (!director) {
    director = new Director(canvas)
    // Lets tests jump to a scroll position and a moment in time.
    ;(window as unknown as { syntex: Director }).syntex = director
  }
  return director
}
