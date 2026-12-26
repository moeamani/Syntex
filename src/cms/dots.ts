import sharp from 'sharp'

/**
 * Turns a product screenshot into the material the site is made of.
 *
 * Every cell keeps two things: how much is drawn there (ink), and which block of the
 * interface it belongs to (lift). The stage uses the lift to pull the screen apart in depth.
 * The block under the image's focal point is marked, and becomes the gold one.
 *
 * Layout: "SXD1", width u16, height u16, ink[w*h], lift[w*h] (bit 7 = gold).
 */
export async function imageToDots(input: Buffer, focal: { x: number; y: number } = { x: 50, y: 50 }, cells = 19000): Promise<Buffer> {
  const SS = 3
  const base = sharp(input, { failOn: 'none' }).rotate()
  const meta = await base.metadata()
  const turned = (meta.orientation ?? 1) >= 5
  const iw = (turned ? meta.height : meta.width) ?? 1
  const ih = (turned ? meta.width : meta.height) ?? 1
  const w = Math.max(24, Math.min(420, Math.round(Math.sqrt((cells * iw) / ih))))
  const h = Math.max(24, Math.min(420, Math.round((w * ih) / iw)))
  const W = w * SS
  const H = h * SS

  const read = (blur?: number) => {
    let img = base.clone().flatten({ background: '#121212' }).resize(W, H, { fit: 'fill' })
    if (blur) img = img.blur(blur)
    return img.greyscale().raw().toBuffer()
  }
  const [fine, wide] = await Promise.all([read(), read(W / 14)])

  // Ink: what stands out from its surroundings, whether the interface is light or dark.
  const raw = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0
      let peak = 0
      for (let j = 0; j < SS; j++)
        for (let i = 0; i < SS; i++) {
          const X = x * SS + i
          const Y = y * SS + j
          const p = Y * W + X
          const l = fine[p]
          const gx = l - fine[Y * W + Math.min(W - 1, X + 1)]
          const gy = l - fine[Math.min(H - 1, Y + 1) * W + X]
          const v = 0.55 * Math.abs(l - wide[p]) + 0.9 * Math.hypot(gx, gy)
          sum += v
          if (v > peak) peak = v
        }
      raw[y * w + x] = 0.6 * (sum / (SS * SS)) + 0.4 * peak
    }
  const sorted = Float32Array.from(raw).sort()
  const top = Math.max(12, sorted[Math.floor(sorted.length * 0.975)])
  const ink = new Uint8Array(w * h)
  for (let i = 0; i < ink.length; i++) ink[i] = Math.round(255 * Math.min(1, Math.max(0, raw[i] / top - 0.05)) ** 0.8)

  // Blocks: grow the ink until letters join into lines, then label what touches.
  const reachX = Math.max(1, Math.round(w / 62))
  const reachY = Math.max(1, Math.round(w / 110))
  const on = new Uint8Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (ink[y * w + x] > 88)
        for (let j = -reachY; j <= reachY; j++)
          for (let i = -reachX; i <= reachX; i++) {
            const X = x + i
            const Y = y + j
            if (X >= 0 && Y >= 0 && X < w && Y < h) on[Y * w + X] = 1
          }
  const label = new Int32Array(w * h)
  const blocks: { n: number; cx: number; cy: number }[] = [{ n: 0, cx: 0, cy: 0 }]
  const stack: number[] = []
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || label[s]) continue
    const id = blocks.length
    const b = { n: 0, cx: 0, cy: 0 }
    label[s] = id
    stack.push(s)
    while (stack.length) {
      const p = stack.pop()!
      const x = p % w
      const y = (p / w) | 0
      b.n++
      b.cx += x
      b.cy += y
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1])
        if (q >= 0 && on[q] && !label[q]) {
          label[q] = id
          stack.push(q)
        }
    }
    b.cx /= b.n
    b.cy /= b.n
    blocks.push(b)
  }

  const fx = (focal.x / 100) * w
  const fy = (focal.y / 100) * h
  let gold = label[Math.min(h - 1, fy | 0) * w + Math.min(w - 1, fx | 0)]
  if (!gold) {
    let best = Infinity
    blocks.forEach((b, i) => {
      const d = i ? Math.hypot(b.cx - fx, b.cy - fy) : Infinity
      if (d < best) {
        best = d
        gold = i
      }
    })
  }
  // Large blocks stay near the sheet, small ones float further out. The gold one goes furthest.
  const lift = blocks.map((b, i) => {
    if (!i) return 0
    if (i === gold) return 127
    const size = Math.min(1, Math.sqrt(b.n / (w * h)) * 2.2)
    const spread = Math.abs(Math.sin(i * 12.9898 + b.cx * 0.7) * 43758.5453) % 1
    return Math.round(127 * (0.1 + 0.62 * (1 - size) * (0.35 + 0.65 * spread)))
  })

  const out = Buffer.alloc(8 + w * h * 2)
  out.write('SXD1', 0, 'latin1')
  out.writeUInt16LE(w, 4)
  out.writeUInt16LE(h, 6)
  for (let i = 0; i < w * h; i++) {
    out[8 + i] = ink[i]
    out[8 + w * h + i] = lift[label[i]] | (label[i] === gold && gold ? 128 : 0)
  }
  return out
}
