import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Home } from '@/components/Home'
import { getSite } from '@/cms/site'
import { isLang, plain } from '@/content/copy'
import { alternates, SITE } from '@/content/site'

type Args = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { lang } = await params
  return { alternates: alternates(lang) }
}

export default async function Page({ params }: Args) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const { text, details } = await getSite()
  const about = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Syntex',
    url: SITE,
    logo: `${SITE}/logo.svg`,
    description: text[lang].meta.description,
    contactPoint: { '@type': 'ContactPoint', email: details.email, telephone: plain(details.phone).replace(/^0/, '+98'), availableLanguage: ['fa', 'en'] },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
      <Home />
    </>
  )
}
