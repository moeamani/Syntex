const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Half the height of the logo in the middle of the opening, in CSS pixels. The ring closes to this size. */
export const coreOf = (vw: number, vh: number) => Math.min(vh * 0.155, vw * 0.27)

/**
 * The ring of the first screen. While the page scrolls it closes towards the middle, where the first logo forms.
 * The dots (stage) and the outlines (Opening) both read it from here, so they are always in the same place.
 */
export function ringAt(y: number, vw: number, vh: number, calm = false) {
  const tall = vw / vh < 0.9
  const v = y / vh
  const k = calm ? 0 : smooth(0, 1.05, v)
  const wide = tall ? Math.max(vw * 0.86, vh * 0.47) : Math.min(vw * 0.47, vh * 0.8)
  const from = vh * (tall ? 0.345 : 0.075)
  const core = coreOf(vw, vh)
  return { x: vw / 2, y: from + (vh * middle(vw, vh) - from) * k, r: wide + (core * 1.25 - wide) * k, k, dots: calm ? 1 - smooth(0.2, 0.7, v) : 1 - smooth(0.62, 1, v) }
}

/** Where the logos stand, as a part of the height. The sentence sits below them. */
export const middle = (vw: number, vh: number) => (vw / vh < 0.9 ? 0.4 : 0.41)
