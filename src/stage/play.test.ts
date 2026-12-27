import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Playhead, stopAt } from './play'

const run = (p: Playhead, goal: number, rate: number, seconds: number, fps = 60) => {
  const seen: number[] = []
  for (let i = 0; i < seconds * fps; i++) seen.push(p.go(goal, rate, 1 / fps))
  return seen
}

test('a playhead takes its own time, arrives, and never passes the goal', () => {
  for (const fps of [30, 60, 120]) {
    const p = new Playhead()
    p.jump(0)
    const seen = run(p, 2, 1, 4, fps)
    assert.ok(seen[fps] < 1.1, 'not there after a second')
    assert.equal(seen.at(-1), 2)
    assert.ok(seen.every((v, i) => v <= 2 && (i === 0 || v >= seen[i - 1])))
  }
})

test('a playhead turns around when the visitor scrolls back', () => {
  const p = new Playhead()
  p.jump(0)
  run(p, 3, 1, 1)
  assert.equal(run(p, 0, 1, 3).at(-1), 0)
})

test('the scroll picks the moment', () => {
  const stops = [{ from: 0, a: 0, b: 0, rate: 1 }, { from: 0.5, a: 2, b: 3, rate: 1 }]
  assert.deepEqual(stopAt(stops, 0.49, 1), { i: 0, goal: 0 })
  assert.deepEqual(stopAt(stops, 0.5, 1), { i: 1, goal: 2 })
  assert.deepEqual(stopAt(stops, 0.75, 1), { i: 1, goal: 2.5 })
  assert.deepEqual(stopAt(stops, 9, 1), { i: 1, goal: 3 })
})
