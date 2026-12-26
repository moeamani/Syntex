import type { MetadataRoute } from 'next'
import { getProjects } from '@/cms/queries'
import { LANGS } from '@/content/copy'
import { SHOW_PROJECTS, SITE } from '@/content/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const studies = !SHOW_PROJECTS ? [] : (await getProjects('fa')).filter((p) => p.study?.on)
  const pages = ['', ...studies.map((p) => `/work/${p.slug}`)]
  return pages.flatMap((path) =>
    LANGS.map((lang) => ({ url: `${SITE}/${lang}${path}`, alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE}/${l}${path}`])) } })),
  )
}
