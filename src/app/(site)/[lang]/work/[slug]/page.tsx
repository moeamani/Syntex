import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProject, getProjects } from '@/cms/queries'
import { Study } from '@/components/Study'
import { isLang, LANGS } from '@/content/copy'
import { alternates, SHOW_PROJECTS } from '@/content/site'

type Args = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  if (!SHOW_PROJECTS) return []
  const all = await getProjects('fa')
  return LANGS.flatMap((lang) => all.filter((p) => p.study?.on).map((p) => ({ lang, slug: p.slug })))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { lang, slug } = await params
  const p = SHOW_PROJECTS && isLang(lang) ? await getProject(lang, slug) : null
  if (!p) return {}
  return { title: `${p.name} | ${lang === 'fa' ? 'سینتکس' : 'Syntex'}`, description: p.study?.lead ?? p.line, alternates: alternates(lang, `/work/${slug}`) }
}

export default async function Page({ params }: Args) {
  const { lang, slug } = await params
  if (!SHOW_PROJECTS || !isLang(lang)) notFound()
  const project = await getProject(lang, slug)
  if (!project) notFound()
  const studies = (await getProjects(lang)).filter((p) => p.study?.on)
  const next = studies.length > 1 ? studies[(studies.findIndex((p) => p.id === project.id) + 1) % studies.length] : null
  return <Study lang={lang} project={project} next={next} />
}
