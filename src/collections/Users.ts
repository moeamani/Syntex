import { APIError, type CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { en: 'Account', fa: 'حساب' }, plural: { en: 'Accounts', fa: 'حساب‌ها' } },
  auth: { cookies: { secure: Boolean(process.env.VERCEL), sameSite: 'Lax' } },
  admin: { useAsTitle: 'email', group: { en: 'Settings', fa: 'تنظیمات' } },
  hooks: {
    // While there is no account, Payload lets any visitor make the first one. Here it only comes from the settings of the server.
    beforeOperation: [
      ({ operation, req }) => {
        if (operation === 'create' && !req.user && req.payloadAPI !== 'local') throw new APIError('The first account comes from ADMIN_EMAIL and ADMIN_PASSWORD in the settings of the server. Add them and deploy again.', 403, undefined, true)
      },
    ],
  },
  fields: [{ name: 'name', type: 'text', label: { en: 'Name', fa: 'نام' } }],
}
