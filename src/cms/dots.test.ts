import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { imageToDots } from './dots.ts'

const screen = (bg: string, ink: string) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="${bg}"/><g fill="${ink}"><rect x="100" y="80" width="400" height="60"/><rect x="700" y="600" width="300" height="90"/></g></svg>`,
    ),
  )
    .png()
    .toBuffer()

function read(d: Buffer) {
  const w = d.readUInt16LE(4)
  const h = d.readUInt16LE(6)
  const at = (x: number, y: number) => Math.floor(y * h) * w + Math.floor(x * w)
  return { magic: d.toString('latin1', 0, 4), w, h, size: d.length, ink: (x: number, y: number) => d[8 + at(x, y)], lift: (x: number, y: number) => d[8 + w * h + at(x, y)] }
}

test('keeps the proportions and the size promised in the header', async () => {
  const d = read(await imageToDots(await screen('#fff', '#123')))
  assert.equal(d.magic, 'SXD1')
  assert.ok(Math.abs(d.w / d.h - 1.5) < 0.03)
  assert.equal(d.size, 8 + d.w * d.h * 2)
})

test('the block under the focal point is the gold one, on light and dark screens', async () => {
  for (const [bg, ink] of [['#fff', '#123'], ['#101010', '#eee']]) {
    const d = read(await imageToDots(await screen(bg, ink), { x: 71, y: 80 }))
    // look at the edges of the blocks, where the ink is
    assert.ok(d.lift(0.72, 0.752) & 128, 'chosen block is gold')
    assert.ok(!(d.lift(0.25, 0.102) & 128), 'the other block is not')
    assert.ok(d.lift(0.25, 0.102) > 0, 'the other block still lifts')
    assert.equal(d.lift(0.5, 0.45), 0, 'empty space stays on the sheet')
  }
})

test('without a block under the focal point, the nearest one is chosen', async () => {
  const d = read(await imageToDots(await screen('#fff', '#123'), { x: 5, y: 5 }))
  assert.ok(d.lift(0.25, 0.102) & 128)
})
