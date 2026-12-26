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

type Step = { title: string; text: string }
export type Copy = {
  meta: { title: string; description: string }
  skip: string
  menu: string
  other: string
  nav: { services: string; work: string; process: string }
  book: string
  hero: { lines: string[]; last: string; sub: string; work: string }
  clients: string
  line: { tangle: string; find: string; findSub: string; draw: string; build: string; nodes: Step[] }
  services: { title: string; question: string; list?: string[]; fact?: string }[]
  work: { title: string; last: string; open: (name: string) => string }
  process: { before: string; last: string; after: string; steps: Step[] }
  contact: { before: string; last: string; after: string }
  calm: string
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
    nav: { services: 'Services', work: 'Work', process: 'Process' },
    book: 'Book a consultation',
    hero: {
      lines: ['From rough idea to', 'a platform that'],
      last: 'works',
      sub: 'Syntex designs, builds and markets digital platforms for organizations, universities and businesses.',
      work: 'See the work',
    },
    clients: 'Clients: Saya, Lance, Sharif University, Hamrah-e Aval, Ara, Farda, Penny',
    line: {
      tangle: 'It usually starts as a tangle.',
      find: 'We find the decisions inside it.',
      findSub: 'For Saya, a car damage pricing platform, there were five.',
      draw: 'Then we draw the system and',
      build: 'build it.',
      nodes: [
        { title: 'Part', text: 'Pick it on the car' },
        { title: 'Damage', text: 'Scratch, dent or break' },
        { title: 'Severity', text: 'How bad it is' },
        { title: 'Price', text: 'From parts and labour data' },
        { title: 'Report', text: 'Ready to act on' },
      ],
    },
    services: [
      { title: 'Design', question: 'Will people understand it without training?', list: ['Digital products', 'Websites', 'Design systems', 'Branding', 'Illustration'] },
      { title: 'Development', question: 'Will it hold up when everyone logs in at once?', fact: 'On Greenoly’s Student Day a free course overloaded the servers. We put the requests in a queue.' },
      { title: 'Marketing', question: 'How will the right people find it?', list: ['Search (SEO)', 'Ads', 'Campaigns'] },
    ],
    work: { title: 'Platforms we designed and', last: 'built', open: (n) => `How we built ${n}` },
    process: {
      before: 'You always know what comes',
      last: 'next',
      after: '',
      steps: [
        { title: 'Understand', text: 'We talk to you and the people who will use it, and write down what has to be true.' },
        { title: 'Design', text: 'You see the structure first, then the screens, before anything is coded.' },
        { title: 'Build', text: 'Code is reviewed and tried on a test server before release.' },
        { title: 'Support', text: 'We stay after launch to fix, improve and add.' },
      ],
    },
    contact: { before: 'Tell us what you have', last: 'so far', after: '' },
    calm: 'Reduce motion',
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
    nav: { services: 'خدمات', work: 'نمونه‌کارها', process: 'روند کار' },
    book: 'درخواست مشاوره',
    hero: {
      lines: ['از ایدهٔ خام تا پلتفرمی که'],
      last: 'کار می‌کند',
      sub: 'سینتکس پلتفرم‌های دیجیتال سازمان‌ها، دانشگاه‌ها و کسب‌وکارها را طراحی می‌کند، می‌سازد و به مخاطبشان می‌رساند.',
      work: 'دیدن نمونه‌کارها',
    },
    clients: 'مشتری‌ها: سایا، لنس، دانشگاه شریف، همراه اول، آرا، فردا، پنی',
    line: {
      tangle: 'اولش معمولاً یک کلاف سردرگم است.',
      find: 'تصمیم‌های اصلی را از دلش بیرون می‌کشیم.',
      findSub: 'در سایا، پلتفرم محاسبهٔ خسارت خودرو، پنج تصمیم بود.',
      draw: 'بعد سیستم را دقیق می‌کشیم و',
      build: 'می‌سازیم.',
      nodes: [
        { title: 'قطعه', text: 'روی خود خودرو انتخاب می‌شود' },
        { title: 'نوع خسارت', text: 'خط، فرورفتگی یا شکستگی' },
        { title: 'شدت', text: 'چقدر جدی است' },
        { title: 'قیمت', text: 'از دادهٔ قطعه و دستمزد' },
        { title: 'گزارش', text: 'آمادهٔ استفاده' },
      ],
    },
    services: [
      { title: 'طراحی', question: 'کاربر بدون آموزش از پسش برمی‌آید؟', list: ['محصول دیجیتال', 'وب‌سایت', 'سیستم طراحی', 'برندینگ', 'تصویرسازی'] },
      { title: 'توسعه', question: 'اگر همه با هم وارد شوند، سرپا می‌ماند؟', fact: 'روز دانش‌آموز، دورهٔ رایگان گرینولی سرورها را زیر فشار برد. درخواست‌ها را در صف گذاشتیم.' },
      { title: 'مارکتینگ', question: 'آدم درست چطور پیدایش می‌کند؟', list: ['سئو', 'تبلیغات', 'کمپین'] },
    ],
    work: { title: 'پلتفرم‌هایی که طراحی کرده‌ایم و', last: 'ساخته‌ایم', open: (n) => `${n} را چطور ساختیم` },
    process: {
      before: 'همیشه می‌دانید قدم',
      last: 'بعدی',
      after: 'چیست',
      steps: [
        { title: 'شناخت', text: 'با شما و کاربرها حرف می‌زنیم و می‌نویسیم چه چیزی باید درست از آب دربیاید.' },
        { title: 'طراحی', text: 'اول ساختار را می‌بینید، بعد صفحه‌ها را؛ پیش از آنکه کدی نوشته شود.' },
        { title: 'ساخت', text: 'کد بازبینی می‌شود و پیش از انتشار روی سرور آزمایشی امتحان می‌شود.' },
        { title: 'پشتیبانی', text: 'بعد از انتشار هم می‌مانیم؛ برای رفع ایراد، بهبود و توسعه.' },
      ],
    },
    contact: { before: 'هر چه تا', last: 'اینجا', after: 'دارید، بگویید' },
    calm: 'کم‌کردن حرکت',
    study: { next: 'پروژهٔ بعدی', others: 'بقیهٔ نمونه‌کارها', contents: 'صفحه‌ها' },
    missing: { title: 'این صفحه اینجا نیست.', text: 'شاید جابه‌جا شده یا نشانی اشتباه نوشته شده است.', back: 'برگشت به صفحهٔ اصلی' },
  },
}
