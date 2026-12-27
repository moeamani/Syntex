import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import type Lenis from 'lenis'
import type { VirtualScrollData } from 'lenis'
import { Guide } from './guide'

const g = globalThis as unknown as { scrollY: number; innerHeight: number }
let lenis: { targetScroll: number; animatedScroll: number; isStopped: boolean }
let guide: Guide

/** One turn of the wheel, or one move of a finger. */
const turn = (deltaY: number, type = 'wheel') => {
  let prevented = false
  const data = { deltaX: 0, deltaY, event: { type, cancelable: true, preventDefault: () => (prevented = true) } } as unknown as VirtualScrollData
  const goes = guide.steer(data)
  if (goes && type === 'wheel') lenis.targetScroll += data.deltaY
  return { goes, prevented }
}

beforeEach(() => {
  g.scrollY = 0
  g.innerHeight = 1000
  lenis = { targetScroll: 0, animatedScroll: 0, isStopped: false }
  guide = new Guide()
  guide.lenis = lenis as unknown as Lenis
  guide.holds.add(() => Infinity)
})

test('ordinary scrolling passes unchanged, a wild flick is limited', () => {
  for (let i = 0; i < 5; i++) turn(120)
  assert.equal(lenis.targetScroll, 600)
  for (let i = 0; i < 40; i++) turn(400)
  assert.equal(lenis.targetScroll, 1300)
})

test('the page does not leave a scene before its end, but may go back', () => {
  guide.holds.add(() => 700)
  turn(500)
  turn(500)
  assert.equal(lenis.targetScroll, 700)
  assert.deepEqual(turn(500), { goes: false, prevented: true })
  turn(-300)
  assert.equal(lenis.targetScroll, 400)
})

test('a finger moves the page freely and waits only at the end of a scene', () => {
  guide.holds.add(() => 700)
  assert.deepEqual(turn(400, 'touchmove'), { goes: true, prevented: false })
  g.scrollY = 700
  assert.deepEqual(turn(5, 'touchmove'), { goes: false, prevented: true })
  assert.deepEqual(turn(-5, 'touchmove'), { goes: true, prevented: false })
})

test('a scene the page has already passed does not hold it', () => {
  lenis.targetScroll = lenis.animatedScroll = 4000
  guide.holds.add(() => 700)
  turn(100)
  assert.equal(lenis.targetScroll, 4100)
})
