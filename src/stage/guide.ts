import type Lenis from 'lenis'
import type { VirtualScrollData } from 'lenis'
import { Playhead } from './play'

/** The furthest up and the furthest down the page may go now, in pixels. */
export type Hold = () => [up: number, down: number]

/** How far the page may be behind the hand, in screens. This is the speed limit: a wild flick moves the page no faster than a calm one. */
const LEAD = 0.3
const LEAD_KEYS = 0.7
/** Screens per second between two sections. */
const GLIDE = 0.8
/** Milliseconds without input after which the next input counts as a new movement of the hand. */
const PAUSE = 180
/** After a section has arrived, the rest of the same movement is ignored for this long at most, so a flick never runs through it. */
const REST = 900

/**
 * Looks after the scroll. It limits the speed, lets a scene that is still playing hold the page,
 * and carries the page from one section to the next, so it never stops halfway.
 */
export class Guide {
  lenis: Lenis | null = null
  readonly holds = new Set<Hold>()
  /** The ways between two sections, from the last still moment of one to the first of the next, in pixels. */
  gaps: [number, number][] = []
  /** The height of a pinned section. */
  screen = 1
  /** When the hand last began to move the page down. */
  push = 0
  private began = 0
  private heard = 0
  private last = 0
  private glide: { play: Playhead; gap: [number, number]; way: number } | null = null
  private rest = { way: 0, until: 0 }

  clear() {
    this.glide = null
    this.rest.until = 0
    this.last = scrollY
  }

  /** Every movement of the wheel, a finger or a key comes through here before it moves the page. */
  steer = (data: VirtualScrollData) => {
    const { lenis, screen } = this
    const event = data.event as Event & { ctrlKey?: boolean }
    if (!lenis || lenis.isStopped || event.ctrlKey || !this.gaps.length) return true
    const now = performance.now()
    const touch = event.type.startsWith('touch')
    if (touch ? event.type === 'touchstart' : now - this.heard > PAUSE) {
      this.began = now
      this.rest.until = 0
    }
    this.heard = now
    const way = Math.sign(data.deltaY)
    if (event.type === 'touchstart' || !way) return true
    if (way > 0) this.push = this.began
    if (this.glide) {
      this.glide.way = way
      return this.stop(event)
    }
    if (way === this.rest.way && now < this.rest.until) return this.stop(event)

    const ends = event.type === 'touchend'
    const from = lenis.targetScroll
    const to = from + (ends ? way * Math.abs(lenis.velocity) ** 1.6 : data.deltaY)
    const lead = screen * (event.type === 'keydown' ? LEAD_KEYS : LEAD)
    // A scene that already lies behind the page, after a link for example, has no say.
    const near = screen / 2
    const holds = [...this.holds].map((hold) => hold()).map(([up, down]) => [from < up - near ? -Infinity : up, from > down + near ? Infinity : down])
    const next =
      way > 0
        ? Math.max(from, Math.min(to, lenis.animatedScroll + lead, ...holds.map((h) => h[1])))
        : Math.min(from, Math.max(to, lenis.animatedScroll - lead, ...holds.map((h) => h[0])))
    if (ends) {
      if (next !== from) lenis.scrollTo(next, { programmatic: false, lerp: 0.075 })
      return false
    }
    // Pulling down at the very top still refreshes the page on a phone.
    if (touch && way < 0 && from <= 0) return false
    data.deltaY = next - from
    return data.deltaY !== 0 || this.stop(event)
  }

  private stop(event: Event) {
    if (event.cancelable) event.preventDefault()
    return false
  }

  /** Once per frame. */
  step(dt: number) {
    const { lenis, screen } = this
    if (!lenis || lenis.isStopped) return
    const y = scrollY
    const moved = y - this.last
    this.last = y
    if (!this.glide) {
      // Someone who drags the scrollbar decides for themselves, until they let go.
      if (lenis.isScrolling === 'native') return
      const gap = this.gaps.find(([a, b]) => y > a + screen * 0.02 && y < b - screen * 0.01)
      if (!gap) return
      const play = new Playhead()
      play.jump(y / screen, Math.max(-1.5, Math.min(1.5, moved / Math.max(dt, 0.004) / screen)))
      this.glide = { play, gap, way: Math.sign(moved) || (y - gap[0] > gap[1] - y ? 1 : -1) }
    }
    const { play, gap, way } = this.glide
    const goal = gap[way > 0 ? 1 : 0]
    const to = play.go(goal / screen, GLIDE, dt) * screen
    lenis.scrollTo(to, { immediate: true, force: true })
    this.last = scrollY
    if (Math.abs(to - goal) > 0.5) return
    this.glide = null
    this.rest = { way, until: performance.now() + REST }
  }
}
