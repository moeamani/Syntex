import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProjects } from '@/cms/queries'
import { Home } from '@/components/Home'
import { copy, EMAIL, isLang, PHONE } from '@/content/copy'
import { alternates, SITE } from '@/content/site'

type Args = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { lang } = await params
  return { alternates: alternates(lang) }
}

export default async function Page({ params }: Args) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const about = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Syntex',
    url: SITE,
    logo: `${SITE}/logo.svg`,
    description: copy[lang].meta.description,
    contactPoint: { '@type': 'ContactPoint', email: EMAIL, telephone: PHONE.href.slice(4), availableLanguage: ['fa', 'en'] },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
      <Home lang={lang} projects={await getProjects(lang)} />
    </>
  )
}
