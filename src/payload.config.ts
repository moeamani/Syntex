import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fa } from '@payloadcms/translations/languages/fa'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { Projects } from './collections/Projects'
import { Screens } from './collections/Screens'
import { Users } from './collections/Users'
import { migrations } from './migrations'

const here = path.dirname(fileURLToPath(import.meta.url))
if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is not set. Copy .env.example to .env and fill it in.')

const database = process.env.DATABASE_URL ?? 'file:./data/syntex.db'
// SQLite creates the file, but not the folder it goes in.
if (database.startsWith('file:')) mkdirSync(path.dirname(database.slice(5)), { recursive: true })

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET,
  admin: {
    user: Users.slug,
    theme: 'dark',
    avatar: 'default',
    importMap: { baseDir: path.resolve(here, '..') },
    meta: { titleSuffix: ' · Syntex', icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }] },
    components: { graphics: { Logo: '@/cms/Brand#Logo', Icon: '@/cms/Brand#Icon' } },
  },
  i18n: { supportedLanguages: { en, fa }, fallbackLanguage: 'en' },
  localization: {
    defaultLocale: 'fa',
    fallback: true,
    locales: [
      { code: 'fa', label: { en: 'Persian', fa: 'فارسی' }, rtl: true },
      { code: 'en', label: { en: 'English', fa: 'انگلیسی' } },
    ],
  },
  collections: [Projects, Screens, Users],
  editor: lexicalEditor(),
  db: sqliteAdapter({
    client: { url: database },
    idType: 'uuid',
    push: false,
    migrationDir: path.resolve(here, 'migrations'),
    prodMigrations: migrations,
  }),
  graphQL: { disable: true },
  telemetry: false,
  sharp,
  typescript: { outputFile: path.resolve(here, 'payload-types.ts') },
})
