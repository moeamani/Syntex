export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export const FOV = (35 * Math.PI) / 180
export const CAMERA = 7
/** Height of the visible plane at z = 0, in world units. */
export const VIEW_H = 2 * CAMERA * Math.tan(FOV / 2)

export function perspective(aspect: number, n = 0.1, f = 60) {
  const t = 1 / Math.tan(FOV / 2)
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0])
}

/** Move, scale, turn. Rotation order: y, then x, then z. flip mirrors x for right-to-left pages. */
export function place(x: number, y: number, z: number, s: number, ry = 0, rx = 0, rz = 0, flip = 1) {
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const cz = Math.cos(rz)
  const sz = Math.sin(rz)
  const r = [
    [cy, 0, sy],
    [sx * sy, cx, -sx * cy],
    [-cx * sy, sx, cx * cy],
  ]
  const m = [
    [cz * r[0][0] - sz * r[1][0], cz * r[0][1] - sz * r[1][1], cz * r[0][2] - sz * r[1][2]],
    [sz * r[0][0] + cz * r[1][0], sz * r[0][1] + cz * r[1][1], sz * r[0][2] + cz * r[1][2]],
    r[2],
  ]
  return new Float32Array([
    m[0][0] * s * flip, m[1][0] * s * flip, m[2][0] * s * flip, 0,
    m[0][1] * s, m[1][1] * s, m[2][1] * s, 0,
    m[0][2] * s, m[1][2] * s, m[2][2] * s, 0,
    x, y, z, 1,
  ])
}

export function lerpMatrix(a: Float32Array, b: Float32Array, t: number) {
  const o = new Float32Array(16)
  for (let i = 0; i < 16; i++) o[i] = mix(a[i], b[i], t)
  return o
}
