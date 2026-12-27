import type { CollectionConfig, Field } from 'payload'
import { refreshAfterChange, refreshAfterDelete } from '../cms/refresh'
import { SHOW_PROJECTS } from '../content/site'

const text = (name: string, en: string, fa: string, more: object = {}): Field => ({ name, type: 'text', localized: true, label: { en, fa }, ...more }) as Field
const area = (name: string, en: string, fa: string, more: object = {}): Field => ({ name, type: 'textarea', localized: true, label: { en, fa }, ...more }) as Field
const study = (data: { study?: { on?: boolean } }) => Boolean(data?.study?.on)

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: { en: 'Project', fa: 'پروژه' }, plural: { en: 'Projects', fa: 'پروژه‌ها' } },
  orderable: true,
  access: { read: ({ req }) => Boolean(req.user) || (SHOW_PROJECTS && { _status: { equals: 'published' } }) },
  versions: { drafts: true, maxPerDoc: 20 },
  admin: {
    hidden: !SHOW_PROJECTS,
    group: { en: 'Work', fa: 'نمونه‌کارها' },
    useAsTitle: 'name',
    defaultColumns: ['name', 'shape', '_status', 'updatedAt'],
    description: { en: 'The order of this list is the order on the home page. Drag a row to move it.', fa: 'ترتیب این فهرست همان ترتیب صفحهٔ اصلی است. برای جابه‌جایی، ردیف را بکشید.' },
  },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { en: 'Home page', fa: 'صفحهٔ اصلی' },
          fields: [
            text('name', 'Name', 'نام', { required: true }),
            text('kind', 'What it is, in a few words', 'در چند کلمه چیست', { required: true }),
            area('line', 'What people do with it, in one sentence', 'کاربر با آن چه می‌کند، در یک جمله', { required: true, maxLength: 160 }),
            {
              name: 'screens',
              type: 'upload',
              relationTo: 'screens',
              hasMany: true,
              required: true,
              minRows: 1,
              maxRows: 5,
              label: { en: 'Screens', fa: 'صفحه‌ها' },
            },
            {
              name: 'shape',
              type: 'radio',
              required: true,
              defaultValue: 'layers',
              label: { en: 'What the screens turn into', fa: 'صفحه‌ها به چه شکلی دربیایند' },
              options: [
                { value: 'layers', label: { en: 'Layers: the first screen comes apart in depth', fa: 'لایه‌ها: صفحهٔ اول در عمق از هم باز می‌شود' } },
                { value: 'skyline', label: { en: 'Skyline: the first screen lies down and its blocks rise like buildings', fa: 'شهر: صفحهٔ اول می‌خوابد و بخش‌هایش مثل ساختمان بالا می‌آیند' } },
                { value: 'ring', label: { en: 'Ring: all screens stand in a turning circle', fa: 'حلقه: همهٔ صفحه‌ها در یک دایرهٔ چرخان می‌ایستند' } },
              ],
            },
          ],
        },
        {
          label: { en: 'Client quote', fa: 'نظر کارفرما' },
          fields: [
            {
              name: 'quote',
              type: 'group',
              label: false,
              fields: [
                area('text', 'Quote', 'متن', { admin: { description: { en: 'Only words the client has approved.', fa: 'فقط متنی که کارفرما تأیید کرده است.' } } }),
                text('by', 'Name and role', 'نام و سمت'),
                { name: 'home', type: 'checkbox', label: { en: 'Show it on the home page', fa: 'در صفحهٔ اصلی هم نشان داده شود' } },
              ],
            },
          ],
        },
        {
          label: { en: 'Case study', fa: 'صفحهٔ پروژه' },
          fields: [
            {
              name: 'study',
              type: 'group',
              label: false,
              fields: [
                { name: 'on', type: 'checkbox', label: { en: 'This project has its own page', fa: 'این پروژه صفحهٔ خودش را دارد' } },
                {
                  type: 'collapsible',
                  label: { en: 'Opening', fa: 'شروع' },
                  admin: { condition: study },
                  fields: [
                    area('lead', 'The project in two sentences', 'پروژه در دو جمله'),
                    {
                      name: 'facts',
                      type: 'array',
                      maxRows: 5,
                      label: { en: 'Facts', fa: 'مشخصات' },
                      labels: { singular: { en: 'Fact', fa: 'مورد' }, plural: { en: 'Facts', fa: 'موارد' } },
                      fields: [{ type: 'row', fields: [text('label', 'Label', 'عنوان', { required: true }), text('value', 'Value', 'مقدار', { required: true })] }],
                    },
                  ],
                },
                {
                  type: 'collapsible',
                  label: { en: 'The problem, then the idea', fa: 'مسئله، بعد ایده' },
                  admin: { condition: study },
                  fields: [
                    text('before', 'The problem: heading', 'مسئله: تیتر'),
                    area('beforeText', 'The problem: text', 'مسئله: متن'),
                    text('after', 'The idea: heading', 'ایده: تیتر'),
                    area('afterText', 'The idea: text', 'ایده: متن'),
                  ],
                },
                {
                  name: 'steps',
                  type: 'array',
                  maxRows: 7,
                  admin: { condition: study },
                  label: { en: 'How it works, step by step', fa: 'چطور کار می‌کند، قدم به قدم' },
                  labels: { singular: { en: 'Step', fa: 'قدم' }, plural: { en: 'Steps', fa: 'قدم‌ها' } },
                  fields: [
                    text('title', 'Title', 'تیتر', { required: true }),
                    area('text', 'Text', 'متن', { required: true }),
                    text('tags', 'Choices, separated by commas', 'گزینه‌ها، با ویرگول جدا کنید'),
                    {
                      name: 'view',
                      type: 'select',
                      required: true,
                      defaultValue: 'sheet',
                      label: { en: 'What the dots show', fa: 'نقطه‌ها چه چیزی نشان بدهند' },
                      options: [
                        { value: 'turntable', label: { en: 'A car on a turntable', fa: 'خودرو روی سکوی چرخان' } },
                        { value: 'dent', label: { en: 'A body panel, the damage appears', fa: 'یک قطعهٔ بدنه، آسیب پیدا می‌شود' } },
                        { value: 'deeper', label: { en: 'The same panel, the damage gets worse', fa: 'همان قطعه، آسیب شدیدتر می‌شود' } },
                        { value: 'towers', label: { en: 'A screen as a skyline', fa: 'یک صفحه به شکل شهر' } },
                        { value: 'sheet', label: { en: 'A screen in layers', fa: 'یک صفحه به شکل لایه‌ها' } },
                      ],
                    },
                    {
                      name: 'screen',
                      type: 'upload',
                      relationTo: 'screens',
                      label: { en: 'Which screen', fa: 'کدام صفحه' },
                      admin: { condition: (_, row) => row?.view === 'towers' || row?.view === 'sheet' },
                    },
                  ],
                },
                {
                  type: 'collapsible',
                  label: { en: 'How it was built', fa: 'چطور ساخته شد' },
                  admin: { condition: study },
                  fields: [
                    text('builtTitle', 'Heading', 'تیتر'),
                    {
                      name: 'built',
                      type: 'array',
                      label: { en: 'Points', fa: 'موارد' },
                      labels: { singular: { en: 'Point', fa: 'مورد' }, plural: { en: 'Points', fa: 'موارد' } },
                      fields: [text('title', 'Title', 'عنوان', { required: true }), area('text', 'Text', 'متن', { required: true })],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { en: 'Address', fa: 'نشانی' },
      admin: { position: 'sidebar', description: { en: 'Latin letters. The page will be at /work/address.', fa: 'با حروف لاتین. صفحه در ‎/work/address قرار می‌گیرد.' } },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v)) || 'a-z, 0-9, -',
    },
  ],
}
