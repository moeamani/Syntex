import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { en: 'Account', fa: 'حساب' }, plural: { en: 'Accounts', fa: 'حساب‌ها' } },
  auth: true,
  admin: { useAsTitle: 'email', group: { en: 'Settings', fa: 'تنظیمات' } },
  fields: [{ name: 'name', type: 'text', label: { en: 'Name', fa: 'نام' } }],
}
