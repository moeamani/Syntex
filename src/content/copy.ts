export const LANGS = ['fa', 'en'] as const
export type Lang = (typeof LANGS)[number]
/** What a first-time visitor gets at syntex.group. The switch in the bar remembers their own choice. */
export const DEFAULT_LANG: Lang = 'fa'
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v)
export const dirOf = (lang: Lang) => (lang === 'fa' ? 'rtl' : 'ltr')
/** Numbers in the visitor's own digits. */
export const digits = (lang: Lang, v: string | number) => (lang === 'fa' ? String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v))

export const EMAIL = 'contact@syntex.group'
export const PHONE = { href: 'tel:+989123858118', text: '0912 385 8118' }

export type Copy = {
  meta: { title: string; description: string }
  skip: string
  menu: string
  other: string
  book: string
  contact: { before: string; last: string; after: string; hint: string }
  copyMail: string
  copied: string
  study: { next: string; others: string; contents: string }
  missing: { title: string; text: string; back: string }
}

export const copy: Record<Lang, Copy> = {
  en: {
    meta: {
      title: 'Syntex | Digital products with AI built in',
      description: 'Syntex designs, builds and markets digital products with AI features for organizations, universities and businesses.',
    },
    skip: 'Skip to content',
    menu: 'Menu',
    other: 'فارسی',
    book: 'Book a consultation',
    contact: { before: 'Tell us what you have', last: 'so far', after: '', hint: 'An idea, a brief, or a product people already use.' },
    copyMail: 'Copy email',
    copied: 'Copied',
    study: { next: 'Next project', others: 'More of our work', contents: 'The screens' },
    missing: { title: 'This page is not here.', text: 'It may have moved, or the address has a typo.', back: 'Back to the home page' },
  },
  fa: {
    meta: {
      title: 'سینتکس | محصول دیجیتال با هوش مصنوعی',
      description: 'سینتکس برای سازمان‌ها، دانشگاه‌ها و کسب‌وکارها محصول دیجیتال با قابلیت هوش مصنوعی طراحی می‌کند، می‌سازد و به مخاطبشان می‌رساند.',
    },
    skip: 'رفتن به محتوا',
    menu: 'منو',
    other: 'English',
    book: 'درخواست مشاوره',
    contact: { before: 'هر چه تا', last: 'اینجا', after: 'دارید، بگویید', hint: 'یک ایده، یک بریف، یا محصولی که همین حالا کاربر دارد.' },
    copyMail: 'کپی ایمیل',
    copied: 'کپی شد',
    study: { next: 'پروژهٔ بعدی', others: 'بقیهٔ نمونه‌کارها', contents: 'صفحه‌ها' },
    missing: { title: 'این صفحه اینجا نیست.', text: 'شاید جابه‌جا شده یا نشانی اشتباه نوشته شده است.', back: 'برگشت به صفحهٔ اصلی' },
  },
}
