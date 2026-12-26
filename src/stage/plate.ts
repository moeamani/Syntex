import type { DotMap } from './forms'

/**
 * A screen printed flat in ink and gold. Dot size follows the drawing. Near the lens the dots
 * tighten, so the detail reads where the visitor is looking.
 */
export function drawPlate(ctx: CanvasRenderingContext2D, map: DotMap, W: number, H: number, reveal = 1, lens?: { x: number; y: number; r: number; k: number }) {
  const { w, h, ink, lift } = map
  const c = W / w
  const ch = H / h
  ctx.clearRect(0, 0, W, H)
  const paint = (gold: boolean) => {
    ctx.beginPath()
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        if (lift[i] > 127 !== gold) continue
        let v = ink[i] / 255
        if (v < 0.05) continue
        const px = (x + 0.5) * c
        const py = (y + 0.5) * ch
        let size = Math.sqrt(v) * 0.44
        if (reveal < 1) {
          const edge = Math.min(1, Math.max(0, reveal * 2.2 - (x / w) * 0.6 - (y / h) * 0.6))
          size *= edge
          if (size < 0.03) continue
        }
        if (lens && lens.k > 0.01) {
          const d = Math.hypot(px - lens.x, py - lens.y) / lens.r
          const k = lens.k * Math.max(0, 1 - d * d)
          v = Math.min(1, v * (1 + k * 0.7))
          size = size * (1 - k) + k * Math.sqrt(v) * 0.62
        }
        const r = size * c
        ctx.moveTo(px + r, py)
        ctx.arc(px, py, r, 0, 6.2832)
      }
    ctx.fillStyle = gold ? '#DDB12A' : '#ECEBE6'
    ctx.fill()
  }
  paint(false)
  paint(true)
}
