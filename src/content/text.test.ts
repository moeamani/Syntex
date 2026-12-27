import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Field } from 'payload'
import { fill, keysOf } from '../cms/fill.ts'
import { embedOf, linkIn, longLink } from './booking.ts'
import { DETAILS, TEXT } from './text.ts'

type Named = Field & { name?: string; fields?: Field[]; tabs?: { name?: string; fields: Field[] }[] }
const names = (fields: Field[], at = ''): string[] =>
  (fields as Named[]).flatMap((f) => {
    if (f.tabs) return f.tabs.flatMap((t) => names(t.fields, t.name ? `${at}${t.name}.` : at))
    if (f.fields) return names(f.fields, f.name ? `${at}${f.name}.` : at)
    return [at + f.name]
  })

test('every text of the site has a field in the CMS, and the other way round', async () => {
  const { Site } = await import('../globals/Site.ts')
  assert.deepEqual(names(Site.fields).sort(), keysOf({ ...TEXT.en, details: DETAILS }).sort())
})

test('both languages have the same texts, and none of them is empty by accident', () => {
  assert.deepEqual(keysOf(TEXT.fa), keysOf(TEXT.en))
  const empty = (lang: 'fa' | 'en') => keysOf(TEXT[lang]).filter((k) => !k.split('.').reduce<any>((o, p) => o[p], TEXT[lang]))
  assert.deepEqual([empty('fa'), empty('en')], [[], ['contact.after']])
})

test('saved texts win, missing ones keep the starting text, emptied ones stay empty', () => {
  assert.deepEqual(fill({ a: 'one', b: { c: 'two', d: 'three' }, e: 'four' }, { a: 'new', b: { d: '' }, e: null, x: 1 }), { a: 'new', b: { c: 'two', d: '' }, e: 'four' })
})

test('booking links', async () => {
  const long = 'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZ123'
  assert.equal(embedOf(long), `${long}?gv=true`)
  assert.equal(embedOf('https://example.com/appointments/1'), null)
  assert.equal(embedOf('https://calendar.google.com.evil.test/appointments/1'), null)
  assert.equal(embedOf('javascript:alert(1)'), null)
  assert.equal(linkIn(`<!-- Google --><iframe src="${long}?gv=true&amp;x=1" style="border: 0" width="100%"></iframe>`), `${long}?gv=true&x=1`)
  const google = (async () => new Response(null, { status: 302, headers: { location: long } })) as typeof fetch
  assert.equal(await longLink('https://calendar.app.google/abc', google), long)
  const down = (async () => { throw new Error('down') }) as typeof fetch
  assert.equal(await longLink('https://calendar.app.google/abc', down), 'https://calendar.app.google/abc')
  assert.equal(await longLink('https://cal.com/someone', google), 'https://cal.com/someone')
})
