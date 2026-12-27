import type Lenis from 'lenis'
import type { VirtualScrollData } from 'lenis'

/** The furthest down the page may go now, in pixels. */
export type Hold = () => number

/** How far the page may be behind the hand, in screens. Ordinary scrolling never gets there. It only takes the edge off a wild flick. */
const LEAD = 1.3

/** Looks after the scroll. The page moves freely, but it does not leave a scene that is still on its way to its end. */
export class Guide {
  lenis: Lenis | null = null
  readonly holds = new Set<Hold>()

  /** Every movement of the wheel, a finger or a key comes through here before it moves the page. */
  steer = (data: VirtualScrollData) => {
    const { lenis } = this
    const event = data.event as Event & { ctrlKey?: boolean }
    if (!lenis || lenis.isStopped || event.ctrlKey || !this.holds.size || !data.deltaY) return true
    const touch = event.type.startsWith('touch')
    const from = touch ? scrollY : lenis.targetScroll
    // A scene that already lies behind the page, after a link for example, has no say.
    const end = Math.min(...[...this.holds].map((hold) => hold()).map((y) => (from > y + innerHeight / 2 ? Infinity : y)))
    // A finger moves the page itself, as on any other site. It only waits at the end of a scene.
    if (touch) return data.deltaY < 0 || event.type !== 'touchmove' || from < end - 1 || this.stop(event)
    const lead = LEAD * innerHeight
    const to = from + data.deltaY
    const next = data.deltaY > 0 ? Math.max(from, Math.min(to, lenis.animatedScroll + lead, end)) : Math.min(from, Math.max(to, lenis.animatedScroll - lead))
    data.deltaY = next - from
    return data.deltaY !== 0 || this.stop(event)
  }

  private stop(event: Event) {
    if (event.cancelable) event.preventDefault()
    return false
  }
}
