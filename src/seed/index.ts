import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'
import { projects, screens } from './content'

const here = path.dirname(fileURLToPath(import.meta.url))
const context = { outsideNext: true }
type Lang = 'fa' | 'en'

/** The original screenshot if this machine has it, otherwise a print of its dots. */
async function picture(name: string) {
  const original = path.join(here, 'originals', `${name}.png`)
  if (existsSync(original)) return readFileSync(original)
  const d = readFileSync(path.join(here, 'dots', `${name}.dots`))
  const w = d.readUInt16LE(4)
  const h = d.readUInt16LE(6)
  const px = Buffer.alloc(w * h * 3)
  for (let i = 0; i < w * h; i++) {
    const v = d[8 + i] / 255
    const [r, g, b] = d[8 + w * h + i] & 128 ? [221, 177, 42] : [236, 235, 230]
    px.set([18 + (r - 18) * v, 18 + (g - 18) * v, 18 + (b - 18) * v], i * 3)
  }
  return sharp(px, { raw: { width: w, height: h, channels: 3 } }).resize(w * 4, h * 4, { kernel: 'cubic' }).png().toBuffer()
}

const payload = await getPayload({ config })
if ((await payload.count({ collection: 'projects' })).totalDocs) {
  payload.logger.info('The CMS already has projects, so nothing was added.')
  process.exit(0)
}

const { SEED_EMAIL: email, SEED_PASSWORD: password } = process.env
if (email && password && !(await payload.count({ collection: 'users' })).totalDocs) await payload.create({ collection: 'users', data: { email, password } })

const ids: Record<string, string> = {}
for (const s of screens) {
  const data = await picture(s.file)
  const doc = await payload.create({
    collection: 'screens',
    locale: 'fa',
    context,
    data: { title: s.title.fa, focalX: s.focal[0], focalY: s.focal[1] },
    file: { data, mimetype: 'image/png', name: `${s.file}.png`, size: data.length },
  })
  await payload.update({ collection: 'screens', id: doc.id, locale: 'en', context, data: { title: s.title.en } })
  ids[s.file] = doc.id
}

for (const p of projects) {
  // Rows keep their ids between the two languages, so each translation lands on the same row.
  const shape = (lang: Lang, rows?: { facts?: { id?: string | null }[] | null; steps?: { id?: string | null }[] | null; built?: { id?: string | null }[] | null }) => ({
    slug: p.slug,
    shape: p.shape,
    screens: p.screens.map((s) => ids[s]),
    name: p.name[lang],
    kind: p.kind[lang],
    line: p.line[lang],
    quote: p.quote && { text: p.quote.text[lang], by: p.quote.by[lang], home: p.quote.home },
    study: p.study && {
      on: true,
      lead: p.study.lead[lang],
      facts: p.study.facts.map((f, i) => ({ id: rows?.facts?.[i].id, label: f.label[lang], value: f.value[lang] })),
      before: p.study.before[lang],
      beforeText: p.study.beforeText[lang],
      after: p.study.after[lang],
      afterText: p.study.afterText[lang],
      steps: p.study.steps.map((s, i) => ({ id: rows?.steps?.[i].id, title: s.title[lang], text: s.text[lang], tags: s.tags?.[lang], view: s.view, screen: s.screen && ids[s.screen] })),
      builtTitle: p.study.builtTitle[lang],
      built: p.study.built.map((b, i) => ({ id: rows?.built?.[i].id, title: b.title[lang], text: b.text[lang] })),
    },
    _status: 'published' as const,
  })
  const doc = await payload.create({ collection: 'projects', locale: 'fa', context, data: shape('fa') })
  await payload.update({ collection: 'projects', id: doc.id, locale: 'en', context, data: shape('en', doc.study ?? undefined) })
}
payload.logger.info(`Added ${projects.length} projects and ${screens.length} screens.`)
process.exit(0)
