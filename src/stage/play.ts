const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/**
 * Where a scene is in its own story. The scroll only says which moment comes next. The way there takes its own time,
 * starts and arrives softly, and can turn around halfway.
 */
export class Playhead {
  at: number | null = null
  private speed = 0

  /** One frame on the way to `goal`, at no more than `rate` per second. */
  go(goal: number, rate: number, dt: number) {
    if (this.at === null) this.at = goal
    const left = goal - this.at
    const push = rate * 2.6
    // As fast as allowed, but never faster than it can still brake.
    const want = Math.sign(left) * Math.min(rate, Math.sqrt(2 * push * Math.abs(left)))
    // Faster than allowed happens after a hurry. Then it brakes harder.
    const change = push * dt * (Math.abs(this.speed) > rate ? 3 : 1)
    this.speed += clamp(want - this.speed, -change, change)
    const next = this.at + this.speed * dt
    if (Math.abs(left) < 0.0015 || (goal - next) * left < 0) this.jump(goal)
    else this.at = next
    return this.at!
  }

  jump(to: number, speed = 0) {
    this.at = to
    this.speed = speed
  }
}

/** A moment of a scene: the scroll it starts at, in screens, and the two places in the story it moves between while the scroll stays here. */
export type Stop = { from: number; a: number; b: number; rate: number }

/** Which moment the scroll asks for, and where exactly in it. */
export function stopAt(stops: Stop[], screens: number, end: number) {
  const i = Math.max(0, stops.findLastIndex((s) => screens >= s.from))
  const { from, a, b } = stops[i]
  const next = stops[i + 1]?.from ?? end
  return { i, goal: a + (b - a) * clamp((screens - from) / Math.max(0.001, next - from)) }
}
