import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fa } from '@payloadcms/translations/languages/fa'
import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { Projects } from './collections/Projects'
import { Screens } from './collections/Screens'
import { Users } from './collections/Users'
import { CMS, DATABASE, DATABASE_KEY } from './cms/on'
import { Site } from './globals/Site'
import { migrations } from './migrations'

const here = path.dirname(fileURLToPath(import.meta.url))
// SQLite creates the file, but not the folder it goes in.
if (CMS && DATABASE.startsWith('file:')) mkdirSync(path.dirname(DATABASE.slice(5)), { recursive: true })

// Sign-in needs a secret. Without one of its own, the CMS makes it from the key of its database, which is just as private.
const secret = process.env.PAYLOAD_SECRET || createHash('sha256').update(`syntex-cms:${DATABASE_KEY}`).digest('hex')

export default buildConfig({
  // Payload refuses to start with an empty secret, so a closed CMS cannot be opened by accident.
  secret: CMS ? secret : '',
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
    // An empty English text stays empty. With a fallback, a save would copy the Persian one into it.
    fallback: false,
    locales: [
      { code: 'fa', label: { en: 'Persian', fa: 'فارسی' }, rtl: true },
      { code: 'en', label: { en: 'English', fa: 'انگلیسی' } },
    ],
  },
  globals: [Site],
  collections: [Projects, Screens, Users],
  editor: lexicalEditor(),
  db: sqliteAdapter({
    client: { url: DATABASE, authToken: DATABASE_KEY },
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
