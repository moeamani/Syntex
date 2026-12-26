import { mix, place, smooth, VIEW_H } from './math'

/** What a pose can react to. */
export type View = {
  /** progress through the whole section, 0 to 1 */
  q: number
  /** progress through this scene's own hold, below 0 while arriving and above 1 while leaving */
  s: number
  t: number
  /** 1 for left-to-right pages, -1 for right-to-left */
  d: number
  tall: boolean
  vw: number
  vh: number
  /** width of the visible plane in world units */
  VW: number
  px: number
  py: number
  disc: { x: number; y: number; r: number }
}
export type Pose = { M: Float32Array; open: number }
export type PoseSpec = { size: number; gain: number; sun?: number; at: (v: View) => Pose }

const pose = (size: number, gain: number, at: (v: View) => Float32Array, open: (v: View) => number = () => 1, sun = 0): PoseSpec => ({
  size,
  gain,
  sun,
  at: (v) => ({ M: at(v), open: open(v) }),
})
const onDisc = ({ disc: e, vw, vh }: View, turn: number) => {
  const u = VIEW_H / vh
  return place((e.x - vw / 2) * u, -(e.y - vh / 2) * u, 0, e.r * u, turn)
}
const part = (q: number, a: number, b: number) => Math.min(1, Math.max(0, (q - a) / (b - a)))

/** Camera and light for every scene on the site, by name. */
export const POSES = {
  /* landing page */
  rim: pose(1.5, 0, (v) => onDisc(v, 0)),
  tangle: pose(1.7, 0.62, ({ q, t, d, tall, VW, px, py }) =>
    place(0, tall ? 0.35 : 0.42, 0, tall ? 0.62 : Math.min(1.12, VW / 7), (-0.5 + part(q, 0, 0.27) * 1.1 + t * 0.04) * d + px * 0.12, 0.12 + py * 0.1, 0, d)),
  loosened: pose(1.6, 0.6, ({ d, tall, VW, px, py }) => place(0, tall ? 0.35 : 0.3, 0, tall ? VW / 7.2 : VW / 8.6, px * 0.06, py * 0.05, 0, d)),
  car: pose(1.9, 1, ({ q, d, tall, VW, px, py }) => {
    const p = part(q, 0.5, 1)
    const ry = tall ? mix(-1.3, -0.8, p) : mix(-1.15, -0.34, smooth(0, 1, p))
    return place(0, tall ? 0.42 : 0.1, 0, tall ? Math.min(0.62, VW / 4.7) : Math.min(1, VW / 7.1), (ry + px * 0.1) * d, 0.17 - 0.06 * p + py * 0.05, 0, d)
  }),
  design: pose(2, 0.8, ({ q, d, tall, VW, px, py }) =>
    place(tall ? 0 : VW * 0.205 * d, tall ? 0.72 : 0, 0, tall ? VW / 4.5 : Math.min(1.02, VW / 7.6), (-0.72 + part(q, 0, 0.333) * 0.34 + px * 0.12) * d, 0.3 - py * 0.08)),
  development: pose(1.75, 0.72, ({ q, d, tall, VW, px, py }) =>
    place(tall ? 0.1 * d : VW * 0.164 * d, tall ? 0.72 : 0, 0, tall ? VW / 5.2 : Math.min(0.84, VW / 9), (-0.42 + part(q, 0.333, 0.666) * 0.34 + px * 0.1) * d, 0.2 - py * 0.05, 0, d)),
  marketing: pose(1.65, 0.9, ({ q, t, d, tall, VW, px, py }) =>
    place(tall ? 0 : VW * 0.176 * d, tall ? 0.55 : -0.25, 0, tall ? VW / 5.4 : Math.min(1.02, VW / 8.4), (-0.5 + part(q, 0.666, 1) * 0.7 + t * 0.02 + px * 0.1) * d, 0.42 - py * 0.06)),
  halo: pose(1.5, 0.5, ({ t, d, tall, py }) => place(0, -0.1, -1.2, tall ? 0.72 : 1.08, t * 0.05, 0.34 + py * 0.08, -0.14 * d), undefined, 0.42),
  quiet: pose(1.5, 0.42, ({ t, d, tall, py }) => place(0, -0.1, -1.2, tall ? 0.72 : 1.08, t * 0.05, 0.34 + py * 0.08, -0.14 * d), undefined, 0.2),
  hush: pose(1.4, 0.17, ({ t, d, tall, py }) => place(0, -0.1, -1.2, tall ? 0.72 : 1.08, t * 0.05, 0.34 + py * 0.08, -0.14 * d), undefined, 0.07),
  notes: pose(1.75, 0.6, ({ t, d, tall, px, py }) => place(tall ? 0 : 0.12 * d, tall ? 0.32 : 0.12, 0, tall ? 0.46 : 0.84, t * 0.06 + px * 0.2, 0.1 + py * 0.1)),
  wire: pose(1.7, 0.78, ({ q, d, tall, px, py }) => place(tall ? 0 : -0.12 * d, tall ? 0.18 : 0.02, 0, tall ? 0.5 : 0.78, (-0.62 + part(q, 0.25, 0.5) * 0.4 + px * 0.15) * d, 0.1 - py * 0.08)),
  finished: pose(2, 0.9, ({ q, d, tall, px, py }) => place(tall ? 0 : -0.12 * d, tall ? 0.18 : 0.02, 0, tall ? 0.5 : 0.82, (-0.35 + part(q, 0.5, 0.75) * 0.62 + px * 0.15) * d, 0.06 - py * 0.08)),
  phones: pose(1.6, 0.85, ({ q, d, tall, px, py }) => place(tall ? 0 : -0.1 * d, tall ? 0.2 : 0.12, tall ? 0 : -0.6, tall ? 0.37 : 0.86, (-0.2 + part(q, 0.75, 1) * 0.3 + px * 0.12) * d, -0.12 - py * 0.06)),
  horizon: pose(1.5, 0.55, (v) => onDisc(v, 0)),

  /* projects: the screen arrives flat, then opens as the page moves */
  layers: pose(2.05, 0.92,
    ({ s, d, tall, VW, px, py }) => {
      const p = smooth(-0.1, 1.1, s)
      return place(tall ? 0 : 0.03 * VW * d, tall ? 0.55 : 0.42, tall ? 0 : -0.35, tall ? VW / 4.9 : Math.min(1.06, VW / 6.9), (mix(-0.1, -0.86, p) + px * 0.14) * d, mix(0.03, 0.3, p) - py * 0.1)
    },
    ({ s }) => smooth(0.02, 0.72, s), 0.16),
  skyline: pose(1.95, 0.95,
    ({ s, d, tall, VW, px, py }) => {
      const p = smooth(-0.1, 1.1, s)
      return place(tall ? 0 : 0.04 * VW * d, tall ? 0.6 : 0.5, tall ? -0.3 : -0.5, tall ? VW / 4.7 : Math.min(1.02, VW / 7.4), (mix(-0.62, 0.42, p) + px * 0.12) * d, mix(1.05, 0.5, smooth(-0.1, 0.55, s)) - py * 0.07)
    },
    ({ s }) => smooth(-0.05, 0.55, s), 0.16),
  ring: pose(1.8, 0.95,
    ({ s, t, d, tall, px, py }) => place(0, tall ? 0.66 : 0.5, tall ? -2 : -0.9, tall ? 0.56 : 0.94, (s * 1.7 + t * 0.05 + px * 0.16) * d, 0.17 - py * 0.08, -0.05 * d),
    ({ s }) => smooth(0.05, 0.8, s), 0.16),

  /* case study */
  opening: pose(2.1, 0.95,
    ({ s, d, tall, VW, px, py }) => {
      const p = smooth(0, 1, s)
      return place(tall ? 0 : 0.02 * VW * d, tall ? 0.7 : 0.52, 0, tall ? VW / 4.7 : Math.min(1.12, VW / 6.6), (mix(-0.34, -0.95, p) + px * 0.14) * d, mix(0.16, 0.34, p) - py * 0.1)
    },
    ({ s }) => mix(0.42, 1, smooth(0, 1, s)), 0.2),
  answers: pose(1.7, 0.8, ({ s, d, tall, VW, px, py }) => place(tall ? 0 : 0.02 * VW * d, tall ? 0.5 : 0.34, 0, tall ? VW / 7.9 : VW / 9.4, (mix(-0.42, 0, smooth(0.1, 0.8, s)) + px * 0.08) * d, 0.08 + py * 0.05, 0, d), ({ s }) => 1 - smooth(0.42, 0.86, s)),
  turntable: pose(1.9, 1, ({ s, d, tall, VW, px, py }) => place(tall ? 0 : VW * 0.15 * d, tall ? 0.62 : 0.05, 0, tall ? VW / 5.6 : Math.min(0.86, VW / 8.4), (mix(-2.5, -0.42, smooth(-0.3, 0.85, s)) + px * 0.1) * d, 0.16 + py * 0.05, 0, d)),
  panel: pose(1.75, 0.95, ({ s, d, tall, VW, px, py }) => place(tall ? 0 : VW * 0.16 * d, tall ? 0.7 : 0.02, 0, tall ? VW / 5.4 : Math.min(0.94, VW / 8), (mix(-0.72, -0.34, smooth(-0.2, 1.2, s)) + px * 0.14) * d, 0.24 - py * 0.1), ({ s }) => smooth(-0.1, 0.8, s)),
  towers: pose(1.95, 0.95, ({ s, d, tall, VW, px, py }) => place(tall ? 0 : VW * 0.16 * d, tall ? 0.72 : 0.1, tall ? -0.4 : -0.5, tall ? VW / 4.4 : Math.min(0.94, VW / 8), (mix(-0.9, -0.2, smooth(-0.1, 1.1, s)) + px * 0.12) * d, 0.62 - py * 0.07), ({ s }) => smooth(-0.15, 0.7, s)),
  sheet: pose(2, 0.95, ({ s, d, tall, VW, px, py }) => place(tall ? 0 : VW * 0.17 * d, tall ? 0.7 : 0.02, 0, tall ? VW / 3.9 : Math.min(1.12, VW / 6.6), (mix(-0.7, -0.3, smooth(-0.1, 1, s)) + px * 0.14) * d, 0.14 - py * 0.08), ({ s }) => 0.62 * smooth(-0.1, 0.8, s)),
} satisfies Record<string, PoseSpec>

export type PoseName = keyof typeof POSES
