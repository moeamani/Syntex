/**
 * The forms the dots can take. A form fills one particle at a time:
 * o = [x, y, z, brightness, nx, ny, nz, gold]
 */
export type Fill = (i: number, o: Float64Array, u: number) => void
export type FormSpec = { kind: number; build: (k: Kit) => Fill }

export type DotMap = { w: number; h: number; ink: Uint8Array; lift: Uint8Array }
export type Car = { n: number; p: Int16Array; b: Uint8Array; q: Int8Array }

export function parseDots(buf: ArrayBuffer): DotMap {
  const v = new DataView(buf)
  const w = v.getUint16(4, true)
  const h = v.getUint16(6, true)
  return { w, h, ink: new Uint8Array(buf, 8, w * h), lift: new Uint8Array(buf, 8 + w * h, w * h) }
}
export function parseCar(buf: ArrayBuffer): Car {
  const n = new DataView(buf).getUint32(4, true)
  return { n, p: new Int16Array(buf, 8, n * 3), b: new Uint8Array(buf, 8 + n * 6, n), q: new Int8Array(buf, 8 + n * 7, n * 3) }
}

const { sin, cos, PI, exp, abs, floor, sqrt, min, max, pow } = Math

/** Seeded random helpers, so a form is the same on every visit. */
export class Kit {
  private s: number
  constructor(
    public N: number,
    seed: string,
  ) {
    let h = 2166136261
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    this.s = h | 0
  }
  R = () => {
    this.s = (this.s + 0x6d2b79f5) | 0
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  gs = () => (this.R() + this.R() + this.R() + this.R() - 2) * 0.86
  /** Pick cells of an image, weighted. */
  picker(m: DotMap, weight: (ink: number, lift: number) => number) {
    const c = new Float32Array(m.w * m.h)
    let s = 0
    for (let i = 0; i < c.length; i++) {
      s += weight(m.ink[i] / 255, m.lift[i])
      c[i] = s
    }
    return () => {
      const r = this.R() * s
      let a = 0
      let b = c.length - 1
      while (a < b) {
        const q = (a + b) >> 1
        if (c[q] < r) a = q + 1
        else b = q
      }
      return a
    }
  }
}

/** A point on a rounded rectangle, u from 0 to 1. */
function rrect(w: number, h: number, r: number, u: number): [number, number] {
  const a = w - 2 * r
  const b = h - 2 * r
  const q = (PI * r) / 2
  let s = u * (2 * a + 2 * b + 4 * q)
  if (s <= a) return [-a / 2 + s, h / 2]
  s -= a
  if (s <= q) return [a / 2 + r * sin(s / r), b / 2 + r * cos(s / r)]
  s -= q
  if (s <= b) return [w / 2, b / 2 - s]
  s -= b
  if (s <= q) return [a / 2 + r * cos(s / r), -b / 2 - r * sin(s / r)]
  s -= q
  if (s <= a) return [a / 2 - s, -h / 2]
  s -= a
  if (s <= q) return [-a / 2 - r * sin(s / r), -b / 2 - r * cos(s / r)]
  s -= q
  if (s <= b) return [-w / 2, -b / 2 + s]
  s -= b
  return [-a / 2 - r * cos(s / r), b / 2 + r * sin(s / r)]
}

/* ------------------------------------------------------------------ hero and the line */

export const rim: FormSpec = {
  kind: 0,
  build: ({ R, gs }) => (i, o, u) => {
    const a = u * 2 * PI + PI * 0.5
    const r = 1 + gs() * 0.02 * (R() < 0.2 ? 4 : 1)
    o[0] = cos(a) * r
    o[1] = sin(a) * r
    o[2] = gs() * 0.05
    o[3] = 0.35 + 0.5 * R()
    o[4] = u * 2 - 1
    o[7] = 1
  },
}

const curve = (u: number, k: number): [number, number, number] => {
  const w = exp(-pow((u - 0.5) / 0.145, 2))
  const f = u * 2 * PI
  const h = f * 29 + 0.6 * sin(f * 12.4)
  const q = h * 0.217
  return [
    (u - 0.5) * 13 + k * w * (cos(q) * 1.75 * sin(h) - sin(q) * 1.05 * cos(h)),
    0.16 * sin(f * 2.07 + 1) * (1 + 2 * (1 - k)) + k * w * (sin(q) * 1.55 * sin(h) + cos(q) * 1.12 * cos(h)),
    k * w * 1.35 * sin(h * 0.61 + 1),
  ]
}

export const tangle: FormSpec = {
  kind: 1,
  build: ({ R, gs }) => (i, o, u) => {
    const s = ((i % 7) - 3) * 0.011
    const c = curve(u, 1)
    const loose = R() < 0.07 ? 0.08 : 0.006
    o[0] = c[0] + gs() * loose
    o[1] = c[1] + s * cos(u * 40) + gs() * loose
    o[2] = c[2] + s * sin(u * 40) + gs() * loose
    o[3] = loose > 0.05 ? 0.3 : 0.62
    o[4] = u * 2 - 1
    o[7] = 1
  },
}

const NODE = [0.254, 0.377, 0.5, 0.623, 0.746]
export const loosened: FormSpec = {
  kind: 2,
  build: ({ R, gs }) => (i, o, u) => {
    if (i % 10 < 6) {
      const s = ((i % 7) - 3) * 0.006
      const c = curve(u, 0.012)
      o[0] = c[0] + gs() * 0.008
      o[1] = c[1] + s + gs() * 0.006
      o[2] = c[2] + gs() * 0.02
      o[3] = 0.6
      o[4] = u * 2 - 1
      o[7] = 1
      return
    }
    const k = floor(R() * 5)
    const c = curve(NODE[k], 0.012)
    const z = 2 * R() - 1
    const a = 2 * PI * R()
    const q = sqrt(1 - z * z)
    const full = k === 2
    const r = (full ? 0.3 : 0.24) * (R() < 0.25 ? 1.35 : 1)
    if (R() < 0.35) {
      const rr = full ? 0.52 : 0.4
      o[0] = c[0] + cos(a) * rr
      o[1] = c[1] + sin(a) * rr
      o[2] = gs() * 0.01
      o[3] = 0.55
    } else {
      o[0] = c[0] + q * cos(a) * r
      o[1] = c[1] + q * sin(a) * r
      o[2] = c[2] + z * r
      o[3] = full ? 0.85 : 0.5
    }
    o[4] = NODE[k] * 2 - 1
    o[7] = full ? 1 : 0.02
  },
}

/** Where the damage sits on the car, in the car's own space. */
export const DENT: [number, number, number] = [-0.256, 0.637 - 0.72, 0.84]

export const car = (c: Car): FormSpec => ({
  kind: 3,
  build: ({ R, N }) => {
    const on = floor(N * 0.76)
    return (i, o) => {
      if (i < on) {
        const j = i % c.n
        const v = (c.b[j] & 127) / 127
        const hurt = c.b[j] > 127
        o[0] = c.p[j * 3] / 8000
        o[1] = c.p[j * 3 + 1] / 8000 - 0.72
        o[2] = c.p[j * 3 + 2] / 8000
        o[3] = hurt ? 2.4 : v
        o[4] = c.q[j * 3] / 127
        o[5] = c.q[j * 3 + 1] / 127
        o[6] = c.q[j * 3 + 2] / 127
        o[7] = hurt ? 1 : 0.01
        return
      }
      const k = R()
      const a = 2 * PI * R()
      const r = k < 0.4 ? 2.86 : k < 0.62 ? 2.95 + 0.09 * R() : sqrt(R()) * 4.2
      const aa = k >= 0.4 && k < 0.62 ? Math.round(a / (PI / 60)) * (PI / 60) : a
      o[0] = cos(aa) * r
      o[2] = sin(aa) * r
      o[1] = -0.735
      o[3] = k < 0.62 ? 0.4 : 0.13 * (1 - r / 5)
      o[7] = 0.01
    }
  },
})

/* ------------------------------------------------------------------ services */

export const planes = (ui: DotMap): FormSpec => ({
  kind: 4,
  build: (kit) => {
    const { R, N } = kit
    const pick = kit.picker(ui, (v) => v + 0.004)
    const W = 3.5
    const H = (W * ui.h) / ui.w
    const at = (o: Float64Array, c: number) => {
      o[0] = (((c % ui.w) + 0.5) / ui.w - 0.5) * W
      o[1] = (0.5 - (((c / ui.w) | 0) + 0.5) / ui.h) * H
    }
    const frame = (o: Float64Array, b: number) => {
      const q = rrect(W, H, 0.12, R())
      o[0] = q[0]
      o[1] = q[1]
      o[3] = b
      o[7] = 0.01
    }
    return (i, o) => {
      const k = i / N
      o[7] = 0.01
      if (k < 0.6) {
        const c = pick()
        at(o, c)
        o[2] = 1.05
        o[3] = 0.12 + (0.78 * ui.ink[c]) / 255
        if (ui.lift[c] & 128) o[7] = 1
        if (R() < 0.07) frame(o, 0.6)
      } else if (k < 0.82) {
        const c = pick()
        at(o, c)
        o[2] = 0
        o[3] = 0.3
        if (R() < 0.2) frame(o, 0.5)
      } else {
        const v = R() < 0.5
        o[0] = (v ? floor(R() * 13) / 12 - 0.5 : R() - 0.5) * W
        o[1] = (v ? R() - 0.5 : floor(R() * 9) / 8 - 0.5) * H
        o[2] = -1.05
        o[3] = 0.3
      }
    }
  },
})

const SLABS = [-1.12, -0.56, 0, 0.56, 1.12]
export const queue: FormSpec = {
  kind: 5,
  build: ({ R, gs, N }) => (i, o) => {
    const k = i / N
    if (k < 0.5) {
      const s = SLABS[floor(R() * 5)]
      const w = 1.5
      const h = 0.36
      const d = 1.2
      const X = 1.75
      const f = R()
      if (f < 0.42) {
        const e = floor(R() * 12)
        const t = R() - 0.5
        const a = e & 1 ? 0.5 : -0.5
        const b = e & 2 ? 0.5 : -0.5
        const m = floor(e / 4)
        const p = m === 0 ? [t, a, b] : m === 1 ? [a, t, b] : [a, b, t]
        o[0] = X + p[0] * w
        o[1] = s + p[1] * h
        o[2] = p[2] * d
        o[3] = 0.7
      } else if (f < 0.74) {
        const gx = floor(R() * 34) / 34 - 0.5
        const gy = floor(R() * 5) / 5 - 0.4
        o[0] = X + gx * w * 0.92
        o[1] = s + gy * h * 0.8
        o[2] = d * 0.5
        o[3] = gx < -0.18 || R() < 0.2 ? 0.62 : 0.2
        o[6] = 0.8
      } else {
        o[0] = X + (floor(R() * 22) / 22 - 0.5) * w
        o[1] = s + h * 0.5
        o[2] = (floor(R() * 18) / 18 - 0.5) * d
        o[3] = 0.2
        o[5] = 0.8
      }
      o[7] = 0.01
    } else if (k < 0.57) {
      const a = 2 * PI * R()
      const r = 1.5 * (R() < 0.5 ? 1 : 0.965)
      o[0] = -0.62 + gs() * 0.01
      o[1] = cos(a) * r
      o[2] = sin(a) * r * 0.8
      o[3] = 0.7
      o[7] = 0.01
    } else {
      o[3] = 0.75
      o[7] = -1
    }
  },
}

const hills = (x: number, z: number) =>
  1.75 * exp(-(x * x + z * z) * 1.15) +
  0.16 * sin(x * 2.1 + 1) * cos(z * 2.6) +
  0.12 * sin(x * 3.7 - z * 2.2) +
  0.3 * exp(-((x - 2) * (x - 2) + (z + 0.8) * (z + 0.8)) * 1.4) +
  0.34 * exp(-((x + 2.1) * (x + 2.1) + (z - 0.5) * (z - 0.5)) * 1.2)

export const beacon: FormSpec = {
  kind: 6,
  build: ({ R, N }) => (i, o) => {
    const k = i / N
    if (k < 0.74) {
      const q = sqrt(N * 0.74 * 0.62)
      const x = (floor(R() * q) / q - 0.5) * 7.4
      const z = (floor(R() * q * 0.62) / (q * 0.62) - 0.5) * 4.8
      const h = hills(x, z)
      const c = abs((((h * 6.5) % 1) + 1) % 1 - 0.5) * 2
      o[0] = x
      o[2] = z
      o[1] = h - 0.95
      o[3] = (0.14 + 0.6 * pow(c, 7) + 0.2 * max(0, h)) * (1 - 0.6 * pow(abs(x) / 3.7, 3))
      o[7] = 0.01
    } else if (k < 0.86) {
      const t = pow(R(), 1.7)
      const a = 2 * PI * R()
      const r = 0.018 + 0.05 * t * R()
      o[0] = cos(a) * r
      o[2] = sin(a) * r
      o[1] = hills(0, 0) - 0.95 + t * 2.6
      o[3] = 0.95 * (1 - t * 0.85)
      o[7] = 1
    } else {
      o[3] = 0.8
      o[7] = -1
    }
  },
}

export const halo: FormSpec = {
  kind: 7,
  build: ({ R, gs }) => (i, o) => {
    const a = 2 * PI * R()
    const b = floor(R() * 9)
    const r = 2.1 + b * 0.16 + gs() * 0.02
    o[0] = cos(a) * r
    o[1] = gs() * 0.02
    o[2] = sin(a) * r
    o[3] = (0.16 + 0.34 * R()) * (b === 3 || b === 4 ? 1.5 : 0.8)
    o[7] = 1
  },
}

/* ------------------------------------------------------------------ process */

export const notes: FormSpec = {
  kind: 8,
  build: ({ R, gs }) => {
    const cards = Array.from({ length: 34 }, () => {
      const z = 2 * R() - 1
      const a = 2 * PI * R()
      const q = sqrt(1 - z * z)
      const r = 0.75 + 1.05 * R()
      return { p: [q * cos(a) * r * 1.35, z * r * 0.95, q * sin(a) * r], a: (R() - 0.5) * 1.9, b: gs() * 0.8, w: 0.5 + 0.3 * R(), h: 0.34 + 0.2 * R(), l: 2 + floor(R() * 3) }
    })
    return (i, o) => {
      const n = i % cards.length
      const c = cards[n]
      let x: number
      let y: number
      if (R() < 0.55) {
        ;[x, y] = rrect(c.w, c.h, 0.03, R())
        o[3] = 0.62
      } else {
        const l = floor(R() * c.l)
        x = -c.w * 0.38 + R() * c.w * (0.76 - (0.3 * ((l * 7 + n) % 3)) / 2)
        y = c.h * 0.24 - l * 0.095
        o[3] = 0.42
      }
      const x1 = x * cos(c.b) - y * sin(c.b)
      const y1 = x * sin(c.b) + y * cos(c.b)
      o[0] = c.p[0] + x1 * cos(c.a)
      o[1] = c.p[1] + y1
      o[2] = c.p[2] + x1 * sin(c.a)
      o[7] = n === 3 ? 1 : 0.01
      if (n === 3) o[3] *= 1.5
    }
  },
}

const FW = 1.62
const phoneAt = (o: Float64Array, m: DotMap, c: number, jx = 0.5, jy = 0.5) => {
  const FH = (FW * m.h) / m.w
  o[0] = (((c % m.w) + jx) / m.w - 0.5) * FW
  o[1] = (0.5 - (((c / m.w) | 0) + jy) / m.h) * FH
}
const phoneBody = (o: Float64Array, m: DotMap, R: () => number, b: number) => {
  const FH = (FW * m.h) / m.w
  const s = R() < 0.5 ? 1 : -1
  const k = R()
  const q = rrect(FW + 0.12, FH + 0.12, 0.26, R())
  o[0] = q[0]
  o[1] = q[1]
  o[2] = k < 0.75 ? s * 0.085 : (R() - 0.5) * 0.17
  o[3] = b * (s > 0 ? 1 : 0.55)
}

export const wirePhone = (m: DotMap): FormSpec => ({
  kind: 9,
  build: (kit) => {
    const { R, N } = kit
    const FH = (FW * m.h) / m.w
    const pick = kit.picker(m, (v) => (v > 0.35 ? 1 : 0.001))
    return (i, o) => {
      const k = i / N
      o[7] = 0.01
      if (k < 0.3) phoneBody(o, m, R, 0.75)
      else if (k < 0.78) {
        const c = pick()
        phoneAt(o, m, c)
        o[2] = 0.085
        o[3] = 0.42
        if (m.lift[c] & 128) o[7] = 1
      } else {
        const v = R() < 0.5
        o[0] = (v ? floor(R() * 9) / 8 - 0.5 : R() - 0.5) * FW * 1.9
        o[1] = (v ? R() - 0.5 : floor(R() * 17) / 16 - 0.5) * FH * 1.12
        o[2] = -0.35
        o[3] = 0.17
      }
    }
  },
})

export const phone = (m: DotMap): FormSpec => ({
  kind: 10,
  build: (kit) => {
    const { R, N } = kit
    const pick = kit.picker(m, (v) => v + 0.012)
    return (i, o) => {
      o[7] = 0.01
      if (i / N < 0.16) return phoneBody(o, m, R, 0.85)
      const c = pick()
      phoneAt(o, m, c)
      o[2] = 0.085
      o[3] = 0.1 + (0.8 * m.ink[c]) / 255
      if (m.lift[c] & 128) o[7] = 1
    }
  },
})

export const phones = (m: DotMap): FormSpec => ({
  kind: 11,
  build: (kit) => {
    const { R } = kit
    const FH = (FW * m.h) / m.w
    const pick = kit.picker(m, (v) => v + 0.004)
    return (i, o) => {
      const n = i % 15
      const cx = (n % 5) - 2
      const cy = floor(n / 5) - 1
      const s = 0.34
      const X = cx * 0.92 + (cy & 1 ? 0.46 : 0)
      const Y = -cy * 1.45
      const k = R()
      let b: number
      if (k < 0.3) {
        const q = rrect(FW + 0.1, FH + 0.1, 0.24, R())
        o[0] = q[0]
        o[1] = q[1]
        b = 0.7
      } else if (k < 0.93) {
        const c = pick()
        phoneAt(o, m, c, R(), R())
        b = 0.2 + (0.6 * m.ink[c]) / 255
      } else {
        o[0] = X
        o[1] = Y
        o[2] = -abs(cx) * 0.35
        o[3] = 0.8
        o[7] = -1
        return
      }
      o[0] = X + o[0] * s
      o[1] = Y + o[1] * s
      o[2] = -abs(cx) * 0.35
      o[3] = b
      o[7] = n === 7 ? 1 : 0.01
    }
  },
})

export const dust: FormSpec = {
  kind: 13,
  build: ({ R, gs }) => (i, o, u) => {
    const a = u * 2 * PI
    if (R() < 0.5) {
      o[0] = cos(a) * (1 + gs() * 0.01)
      o[1] = sin(a) * (1 + gs() * 0.01)
      o[2] = gs() * 0.02
      o[3] = 0.3
    } else {
      const q = PI * (0.18 + 0.64 * R())
      const r = 1 + pow(R(), 2.4) * 0.42
      o[0] = cos(q) * r
      o[1] = sin(q) * r
      o[2] = gs() * 0.3
      o[3] = 0.5 * (1 - (r - 1) * 2)
    }
    o[7] = 1
  },
}

/* ------------------------------------------------------------------ project screens */

/** One screen in layers. Further screens stand behind it as fainter sheets. */
export const layers = (maps: DotMap[]): FormSpec => ({
  kind: 14,
  build: (kit) => {
    const { R, N } = kit
    const [main, ...rest] = maps
    const wide = main.w >= main.h
    const W = wide ? 4.4 : 2.05
    const H = (W * main.h) / main.w
    const picks = maps.map((m) => kit.picker(m, (v, l) => (v + 0.003) * (l & 128 ? 1.25 : 1)))
    const share = rest.length ? 0.8 : 1
    return (i, o) => {
      const k = i / N
      o[7] = 0.01
      if (k < share) {
        if (R() < 0.055) {
          const q = rrect(W, H, wide ? 0.13 : 0.2, R())
          o[0] = q[0]
          o[1] = q[1]
          o[3] = 0.5
          return
        }
        if (R() < 0.05) {
          // the empty sheet itself, as a faint grid
          o[0] = (floor(R() * 60) / 59 - 0.5) * W * 0.98
          o[1] = (floor(R() * 38) / 37 - 0.5) * H * 0.98
          o[3] = 0.12
          return
        }
        const c = picks[0]()
        const v = main.ink[c] / 255
        o[0] = (((c % main.w) + 0.5) / main.w - 0.5) * W
        o[1] = (0.5 - (((c / main.w) | 0) + 0.5) / main.h) * H
        o[3] = 0.12 + 0.82 * v
        o[6] = (main.lift[c] & 127) / 127
        if (main.lift[c] & 128) o[7] = 1
        return
      }
      const n = i % rest.length
      const m = rest[n]
      const h = m.w >= m.h ? (W * 0.8 * m.h) / m.w : H * 1.04
      const w = (h * m.w) / m.h
      const side = n % 2 ? -1 : 1
      const c = picks[n + 1]()
      const x = (((c % m.w) + 0.5) / m.w - 0.5) * w
      const a = -side * 0.34
      o[0] = side * (W * 0.5 + w * 0.22) + x * cos(a)
      o[1] = (0.5 - (((c / m.w) | 0) + 0.5) / m.h) * h
      o[2] = -1.15 + x * sin(a)
      o[3] = 0.06 + (0.3 * m.ink[c]) / 255
      if (R() < 0.08) {
        const q = rrect(w, h, 0.12, R())
        o[0] = side * (W * 0.5 + w * 0.22) + q[0] * cos(a)
        o[1] = q[1]
        o[2] = -1.15 + q[0] * sin(a)
        o[3] = 0.24
      }
    }
  },
})

/** The separate parts of an interface, as boxes in cells. */
function blocksOf(m: DotMap) {
  const seen = new Uint8Array(m.w * m.h)
  const out: { x0: number; x1: number; y0: number; y1: number; lift: number; gold: boolean }[] = []
  const stack: number[] = []
  for (let s = 0; s < seen.length; s++) {
    const v = m.lift[s]
    if (seen[s] || !v) continue
    const b = { x0: m.w, x1: 0, y0: m.h, y1: 0, lift: (v & 127) / 127, gold: v > 127 }
    let n = 0
    seen[s] = 1
    stack.push(s)
    while (stack.length) {
      const p = stack.pop()!
      const x = p % m.w
      const y = (p / m.w) | 0
      if (m.ink[p] > 60) {
        n++
        b.x0 = min(b.x0, x)
        b.x1 = max(b.x1, x + 1)
        b.y0 = min(b.y0, y)
        b.y1 = max(b.y1, y + 1)
      }
      for (const q of [x ? p - 1 : -1, x < m.w - 1 ? p + 1 : -1, y ? p - m.w : -1, y < m.h - 1 ? p + m.w : -1])
        if (q >= 0 && !seen[q] && m.lift[q] === v) {
          seen[q] = 1
          stack.push(q)
        }
    }
    if (n > 5) out.push(b)
  }
  return out
}

/** A screen laid flat. Each block of the interface becomes a building of its own height. */
export const skyline = (m: DotMap): FormSpec => ({
  kind: 15,
  build: (kit) => {
    const { R, N } = kit
    const wide = m.w >= m.h
    const W = wide ? 5.6 : 3.3
    const D = (W * m.h) / m.w
    const pick = kit.picker(m, (v) => (v > 0.12 ? v : 0))
    const X = (x: number) => (x / m.w - 0.5) * W
    const Z = (y: number) => (y / m.h - 0.5) * D
    const blocks = blocksOf(m)
    const gold = blocks.find((b) => b.gold)
    // Longer edges get more dots, so every edge is drawn with the same weight.
    const size = blocks.map((b) => X(b.x1) - X(b.x0) + Z(b.y1) - Z(b.y0) + b.lift * 2.4)
    const total = size.reduce((p, q) => p + q, 0)
    const any = () => {
      let r = R() * total
      let i = 0
      while (i < size.length - 1 && r > size[i]) r -= size[i++]
      return blocks[i]
    }
    return (i, o) => {
      const k = i / N
      o[1] = -0.7
      o[7] = 0.01
      if (k < 0.15 || !blocks.length) {
        const v = R() < 0.5
        o[0] = (v ? floor(R() * 29) / 28 - 0.5 : R() - 0.5) * W * 1.25
        o[2] = (v ? R() - 0.5 : floor(R() * 19) / 18 - 0.5) * D * 1.25
        o[3] = 0.2 * (1 - pow(max(abs(o[0]) / (W * 0.63), abs(o[2]) / (D * 0.63)), 4))
        return
      }
      if (k < 0.185 && gold) {
        o[0] = X((gold.x0 + gold.x1) / 2)
        o[2] = Z((gold.y0 + gold.y1) / 2)
        o[3] = 0.9
        o[7] = -1
        return
      }
      if (k < 0.62) {
        // the roof: the interface itself
        const c = pick()
        o[0] = X((c % m.w) + 0.5)
        o[2] = Z(((c / m.w) | 0) + 0.5)
        o[5] = (m.lift[c] & 127) / 127
        o[3] = 0.35 + (0.75 * m.ink[c]) / 255
        if (m.lift[c] & 128) o[7] = 1
        return
      }
      const b = any()
      const w = X(b.x1) - X(b.x0)
      const d = Z(b.y1) - Z(b.y0)
      const up = b.lift * 1.6
      const e = R() * (w + d + up)
      const side = R() < 0.5
      const sx = R() < 0.5
      if (e < up) {
        // corners
        o[0] = X(sx ? b.x0 : b.x1)
        o[2] = Z(side ? b.y0 : b.y1)
        o[5] = b.lift * R()
        o[3] = 0.7
      } else {
        // floors, the top one brightest
        const long = e - up < w
        const f = R() < 0.4 ? 1 : floor(R() * max(1, b.lift * 9)) / max(1, b.lift * 9)
        o[0] = long ? X(b.x0) + R() * w : X(sx ? b.x0 : b.x1)
        o[2] = long ? Z(side ? b.y0 : b.y1) : Z(b.y0) + R() * d
        o[5] = b.lift * f
        o[3] = f === 1 ? 0.8 : 0.16 + 0.3 * f
      }
      if (b.gold) o[7] = 1
    }
  },
})

/** Screens standing in a ring, all facing out. */
export const ring = (maps: DotMap[]): FormSpec => ({
  kind: 16,
  build: (kit) => {
    const { R } = kit
    const count = max(6, Math.ceil(10 / maps.length) * maps.length)
    const tall = maps[0].h > maps[0].w
    const h = tall ? 2.05 : 1.2
    const w = (h * maps[0].w) / maps[0].h
    const rad = max(1.9, ((w + 0.34) * count) / (2 * PI))
    const picks = maps.map((m) => kit.picker(m, (v) => v + 0.004))
    return (i, o) => {
      const n = i % count
      const m = maps[n % maps.length]
      const a = (n / count) * 2 * PI
      let x: number
      let l = 0.09
      o[7] = 0.01
      if (R() < 0.12) {
        const q = rrect(w, h, 0.1, R())
        x = q[0]
        o[1] = q[1]
        o[3] = 0.55
      } else {
        const c = picks[n % maps.length]()
        x = (((c % m.w) + R()) / m.w - 0.5) * w
        o[1] = (0.5 - (((c / m.w) | 0) + R()) / m.h) * h
        o[3] = 0.14 + (0.85 * m.ink[c]) / 255
        l = 0.09 + (0.9 * (m.lift[c] & 127)) / 127
        if (m.lift[c] & 128) o[7] = 1
      }
      o[0] = sin(a) * rad + cos(a) * x
      o[2] = cos(a) * rad - sin(a) * x
      o[4] = sin(a) * l
      o[6] = cos(a) * l
    }
  },
})

/* ------------------------------------------------------------------ case study */

/** One question, many answers. Closed, they agree and become the gold line. */
export const answers: FormSpec = {
  kind: 17,
  build: ({ R, gs }) => {
    const n = 38
    const s = Array.from({ length: n }, (_, k) => ({ y: ((k + 0.5) / n) * 2 - 1 + gs() * 0.05, z: gs() * 0.8 }))
    return (i, o) => {
      const k = i % n
      const u = R()
      const ends = R() < 0.1
      o[0] = (u - 0.5) * 7.6 + gs() * 0.006
      o[1] = gs() * 0.012
      o[2] = gs() * 0.012
      o[3] = 0.34 + 0.2 * u
      o[4] = u * 2 - 1
      if (ends) {
        const a = 2 * PI * R()
        const r = 0.055 * sqrt(R())
        o[0] = 3.8 + cos(a) * r
        o[1] = sin(a) * r
        o[3] = 0.9
        o[4] = 1
      }
      o[5] = max(-1, min(1, s[k].y))
      o[6] = max(-1, min(1, s[k].z))
      o[7] = 0.01
    }
  },
}

/** A body panel seen close. How far it is opened is how bad the damage is. */
export const panel: FormSpec = {
  kind: 18,
  build: ({ N, R }) => {
    const W = 5.2
    const H = 3.1
    const cols = floor(sqrt((N * W) / H))
    const rows = floor(N / cols)
    return (i, o) => {
      const x = (i % cols) / (cols - 1) - 0.5
      const y = (((i / cols) | 0) % rows) / (rows - 1) - 0.5
      const e = max(abs(x) * 2, abs(y) * 2)
      o[0] = x * W + (R() - 0.5) * 0.004
      o[1] = y * H
      o[2] = -0.16 * pow(y * 2, 2) - 0.1 * pow(x * 2, 2)
      o[3] = 0.34 * (1 - pow(e, 8)) + 0.03
      // the seams of the door
      if (abs(abs(x * W) - 2.1) < 0.02 || abs(y * H - 1.12) < 0.02) o[3] = 1.1
    }
  },
}
