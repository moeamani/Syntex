import '@fontsource-variable/alexandria'
import '@fontsource-variable/funnel-display'
import '@fontsource-variable/funnel-sans'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/vazirmatn'
import '@/styles/site.css'
import '@/styles/home.css'
import { existsSync } from 'node:fs'
import path from 'node:path'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Bar } from '@/components/Bar'
import { Skip } from '@/components/Skip'
import { Speak } from '@/components/Speak'
import { Stage } from '@/components/Stage'
import { Talk } from '@/components/Talk'
import { getSite } from '@/cms/site'
import { dirOf, isLang, LANGS } from '@/content/copy'
import { SITE } from '@/content/site'

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))
export const viewport: Viewport = { themeColor: '#121212', colorScheme: 'dark' }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const { meta } = (await getSite()).text[lang]
  return {
    metadataBase: new URL(SITE),
    icons: { icon: '/icon.svg' },
    openGraph: { siteName: 'Syntex', locale: lang === 'fa' ? 'fa_IR' : 'en_US', type: 'website', images: [{ url: `/og-${lang}.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    title: meta.title,
    description: meta.description,
  }
}

// Peyda needs a licence, so its files are not in the repository. Alexandria and Vazirmatn stand in until they are added.
const PEYDA = [['Peyda-Medium.woff2', 400, 500], ['Peyda-SemiBold.woff2', 600, 700]] as const
const peyda = PEYDA.filter(([file]) => existsSync(path.join(process.cwd(), 'public/fonts/licensed', file)))
  .map(([file, a, b]) => `@font-face{font-family:Peyda;src:url(/fonts/licensed/${file}) format('woff2');font-weight:${a} ${b};font-display:swap}`)
  .join('')

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning>
      <body>
        {peyda && <style>{peyda}</style>}
        <noscript>
          <style>{'.cap,.ln>span,.sub,.cta,.logos{opacity:1!important;visibility:visible!important;translate:none!important}.dots{mask:none!important;-webkit-mask:none!important}.cap{position:relative!important;inset:auto!important;transform:none!important}.track,.pin{height:auto!important;position:relative!important}'}</style>
        </noscript>
        <Speak first={lang} site={await getSite()}>
          <Skip />
          <Stage />
          <Bar />
          {children}
          <Talk />
        </Speak>
      </body>
    </html>
  )
}
