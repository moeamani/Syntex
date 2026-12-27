import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Lang } from '@/content/copy'

/** Published projects, in the order the editors set. */
export const getProjects = cache(async (lang: Lang) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'projects', locale: lang, fallbackLocale: 'fa', depth: 1, limit: 50, sort: '_order', where: { _status: { equals: 'published' } } })
  return docs
})
export const getProject = cache(async (lang: Lang, slug: string) => {
  const all = await getProjects(lang)
  return all.find((p) => p.slug === slug && p.study?.on) ?? null
})
