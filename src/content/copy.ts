export const LANGS = ['fa', 'en'] as const
export type Lang = (typeof LANGS)[number]
/** What a first-time visitor gets at syntex.group. The language button remembers their own choice. */
export const DEFAULT_LANG: Lang = 'fa'
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v)
export const dirOf = (lang: Lang) => (lang === 'fa' ? 'rtl' : 'ltr')
/** Numbers in the visitor's own digits. */
export const digits = (lang: Lang, v: string | number) => (lang === 'fa' ? String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v))
/** A phone number as people type it, whatever digits and spaces it was written with. */
export const plain = (phone: string) => phone.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^\d+]/g, '')

/** Labels of the project pages. They are off the site for now, so these are not in the CMS. */
export const STUDY: Record<Lang, { next: string; others: string; contents: string }> = {
  en: { next: 'Next project', others: 'More of our work', contents: 'The screens' },
  fa: { next: 'پروژهٔ بعدی', others: 'بقیهٔ نمونه‌کارها', contents: 'صفحه‌ها' },
}
