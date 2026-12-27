import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import type Lenis from 'lenis'
import type { VirtualScrollData } from 'lenis'
import { Guide } from './guide'

const g = globalThis as unknown as { scrollY: number }
let lenis: { targetScroll: number; animatedScroll: number; velocity: number; isStopped: boolean; isScrolling: boolean | string; scrollTo: (to: number) => void }
let guide: Guide

/** One turn of the wheel, and what is left of it. */
const turn = (deltaY: number, type = 'wheel') => {
  let prevented = false
  const data = { deltaX: 0, deltaY, event: { type, cancelable: true, preventDefault: () => (prevented = true) } } as unknown as VirtualScrollData
  const goes = guide.steer(data)
  if (goes) lenis.targetScroll += data.deltaY
  return { moved: goes ? data.deltaY : 0, prevented }
}
const frames = (seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) guide.step(1 / 60)
}

beforeEach(() => {
  g.scrollY = 0
  lenis = { targetScroll: 0, animatedScroll: 0, velocity: 0, isStopped: false, isScrolling: false, scrollTo: (to) => (g.scrollY = lenis.targetScroll = lenis.animatedScroll = to) }
  guide = new Guide()
  guide.lenis = lenis as unknown as Lenis
  guide.screen = 1000
  guide.gaps = [[2000, 3500]]
})

test('a wild flick moves the page no further ahead than the limit', () => {
  for (let i = 0; i < 40; i++) turn(400)
  assert.equal(lenis.targetScroll, 300)
  assert.equal(turn(400).prevented, true)
})

test('a scene that is still playing holds the page in both directions', () => {
  lenis.scrollTo(1000)
  guide.holds.add(() => [900, 1100])
  turn(250)
  assert.equal(lenis.targetScroll, 1100)
  turn(-250)
  assert.equal(lenis.targetScroll, 900)
})

test('a scene the page has already passed does not hold it', () => {
  lenis.scrollTo(4000)
  guide.holds.add(() => [-Infinity, 1100])
  assert.equal(turn(100).moved, 100)
})

test('between two sections the page arrives by itself, and can turn around', () => {
  lenis.scrollTo(1990)
  frames(0.1)
  assert.equal(g.scrollY, 1990)
  lenis.scrollTo(2060)
  frames(0.5)
  assert.ok(g.scrollY > 2060 && g.scrollY < 3500)
  assert.equal(turn(300).moved, 0)
  frames(4)
  assert.ok(Math.abs(g.scrollY - 3500) < 1)
  // What is left of the same movement does not run on.
  assert.equal(turn(300).moved, 0)

  guide.clear()
  lenis.scrollTo(2600)
  guide.step(1 / 60)
  turn(-300)
  frames(4)
  assert.ok(Math.abs(g.scrollY - 2000) < 1)
})

test('other pages scroll as always', () => {
  guide.gaps = []
  assert.equal(turn(5000).moved, 5000)
})
