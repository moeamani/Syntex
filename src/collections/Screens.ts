import type { CollectionConfig } from 'payload'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { imageToDots } from '../cms/dots'
import { refreshAfterChange, refreshAfterDelete } from '../cms/refresh'
import { SHOW_PROJECTS } from '../content/site'

const FOLDER = path.resolve(process.cwd(), 'data/screens')

/**
 * Product screenshots. The original stays private in the CMS: visitors only ever get
 * the dots made from it.
 */
export const Screens: CollectionConfig = {
  slug: 'screens',
  labels: { singular: { en: 'Screen', fa: 'صفحهٔ محصول' }, plural: { en: 'Screens', fa: 'صفحه‌های محصول' } },
  access: { read: ({ req }) => Boolean(req.user) },
  admin: {
    hidden: !SHOW_PROJECTS,
    group: { en: 'Work', fa: 'نمونه‌کارها' },
    useAsTitle: 'title',
    defaultColumns: ['filename', 'title', 'updatedAt'],
    description: {
      en: 'Upload a flat screenshot, without a phone or laptop around it. The site turns it into dots. The block under the focal point becomes the gold one.',
      fa: 'اسکرین‌شات تخت و بدون قاب موبایل یا لپ‌تاپ آپلود کنید. سایت آن را به نقطه تبدیل می‌کند. بخشی که نقطهٔ کانونی روی آن باشد طلایی می‌شود.',
    },
  },
  upload: {
    staticDir: FOLDER,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'],
    focalPoint: true,
    crop: true,
    imageSizes: [{ name: 'thumb', width: 480 }],
    adminThumbnail: 'thumb',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: { en: 'What this screen is', fa: 'این صفحه چیست' },
      admin: { description: { en: 'Shown under the screen in the case study and read out by screen readers.', fa: 'زیر تصویر در صفحهٔ پروژه می‌آید و صفحه‌خوان‌ها آن را می‌خوانند.' } },
    },
    { name: 'preview', type: 'ui', admin: { components: { Field: '@/cms/DotsPreview#DotsPreview' } } },
    // Made by the hook below. Two sizes: one for the 3D forms, one for the plates in a case study.
    { name: 'dots', type: 'textarea', maxLength: 400000, admin: { hidden: true } },
    { name: 'plate', type: 'textarea', maxLength: 400000, admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc, operation }) => {
        const moved = operation === 'update' && (data.focalX !== originalDoc?.focalX || data.focalY !== originalDoc?.focalY)
        let image: Buffer | undefined = req.file?.data
        if (!image?.length && (moved || !originalDoc?.dots)) {
          const file = data.filename ?? originalDoc?.filename
          if (file) image = await fs.readFile(path.join(FOLDER, path.basename(file)))
        }
        if (!image?.length) return data
        const focal = { x: data.focalX ?? 50, y: data.focalY ?? 50 }
        const [dots, plate] = await Promise.all([imageToDots(image, focal), imageToDots(image, focal, 52000)])
        data.dots = dots.toString('base64')
        data.plate = plate.toString('base64')
        return data
      },
    ],
    afterRead: [
      ({ doc, context }) => {
        // Tens of kilobytes that only the /dots route needs.
        if (!context.withDots) {
          delete doc.dots
          delete doc.plate
        }
        return doc
      },
    ],
    afterChange: [refreshAfterChange],
    afterDelete: [refreshAfterDelete],
  },
}
