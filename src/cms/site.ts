import { cache } from 'react'
import { LANGS } from '@/content/copy'
import { DETAILS, type Site, TEXT, type Text } from '@/content/text'
import { fill } from './fill'
import { CMS } from './on'

/** Every word on the site in both languages: what the editors saved, and the starting text where nothing is saved. */
export const getSite = cache(async (): Promise<Site> => {
  if (!CMS) return { text: TEXT, details: DETAILS }
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  const payload = await getPayload({ config })
  const [fa, en] = await Promise.all(LANGS.map((locale) => payload.findGlobal({ slug: 'site', locale, fallbackLocale: false, depth: 0 })))
  return { text: { fa: fill(TEXT.fa, fa) as Text, en: fill(TEXT.en, en) as Text }, details: { ...DETAILS, ...fill(DETAILS, fa.details) } }
})
