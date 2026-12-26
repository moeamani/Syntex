import { DEFAULT_LANG, LANGS } from './copy'

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://syntex.group'

/** Canonical and language links for a page that exists in every language. */
export const alternates = (lang: string, path = '') => ({
  canonical: `/${lang}${path}`,
  languages: { ...Object.fromEntries(LANGS.map((l) => [l, `/${l}${path}`])), 'x-default': `/${DEFAULT_LANG}${path}` },
})

/** Client projects stay in the CMS and off the public site until this is true. */
export const SHOW_PROJECTS: boolean = false
