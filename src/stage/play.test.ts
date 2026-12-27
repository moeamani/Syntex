import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Playhead } from './play'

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
