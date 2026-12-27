/** Runs before every build: brings the database up to date, makes the first account and fills in texts that are not there yet. */
import { CMS } from './on'

if (!CMS) {
  console.log('The CMS has no database here, so the site is built with its starting texts.')
  process.exit(0)
}
const [{ getPayload }, { default: config }, { DETAILS, TEXT }, { fill, keysOf }, { LANGS }] = await Promise.all([
  import('payload'),
  import('@payload-config'),
  import('../content/text'),
  import('./fill'),
  import('../content/copy'),
])
const payload = await getPayload({ config })
await payload.db.migrate()

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
if (email && password) {
  const { totalDocs } = await payload.count({ collection: 'users', where: { email: { equals: email.trim().toLowerCase() } } })
  if (!totalDocs) {
    await payload.create({ collection: 'users', data: { email: email.trim(), password } })
    payload.logger.info('Made the first CMS account.')
  }
} else if (!(await payload.count({ collection: 'users' })).totalDocs) payload.logger.warn('Nobody can sign in to the CMS yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then build again.')

// Only what is missing is filled in, so nothing an editor saved is ever replaced.
for (const locale of LANGS) {
  const saved = await payload.findGlobal({ slug: 'site', locale, fallbackLocale: false, depth: 0 })
  const start = { ...TEXT[locale], details: DETAILS }
  const missing = keysOf(start).filter((key) => typeof key.split('.').reduce<unknown>((at, k) => (at as Record<string, unknown> | null)?.[k], saved) !== 'string')
  if (!missing.length) continue
  await payload.updateGlobal({ slug: 'site', locale, data: fill(start, saved), context: { outsideNext: true } })
  payload.logger.info(`Added ${missing.length} starting texts (${locale}).`)
}
process.exit(0)
