import type { Lang } from './copy'

/** The five services and the four steps, in the order they appear. */
export const SERVICES = ['design', 'frontend', 'backend', 'seo', 'marketing'] as const
export const STEPS = [
  { key: 'idea', mark: 'hq' },
  { key: 'plan', mark: 'backend' },
  { key: 'design', mark: 'design' },
  { key: 'build', mark: 'frontend' },
] as const

/**
 * Every word on the site. These are the starting texts: the CMS is filled with them once, and from then on what is
 * saved there wins (src/cms/site.ts). The fields in src/globals/Site.ts have the same names as the keys here.
 */
const en = {
  meta: {
    title: 'Syntex | Digital products with AI built in',
    description: 'Syntex designs, builds and markets digital products with AI features for organizations, universities and businesses.',
  },
  menu: {
    services: 'Services',
    process: 'Process',
    contact: 'Contact us',
    book: 'Book a consultation',
    open: 'Menu',
    language: 'Change language to Persian',
    skip: 'Skip to content',
  },
  hero: {
    line1: 'We design digital products',
    line2: 'with AI',
    last: 'built in',
    sub: 'For organizations, universities and businesses, from the first idea to launch and marketing.',
    more: 'See what we do',
  },
  story: {
    one: 'Adding AI to a product is the easy part.',
    two: 'People still have to understand it, trust it and finish what they came to do.',
    three: 'That part is design.',
  },
  process: {
    idea: { title: 'Idea', question: 'What takes too much of your time?', answer: 'Tell us in your own words.' },
    plan: { title: 'Plan', question: 'Which part should AI do?', answer: 'We map the work and mark what a person still decides.' },
    design: { title: 'Design', question: 'Why would anyone trust the answer?', answer: 'Because it shows where it came from.' },
    build: { title: 'Build', question: 'Does it work with real questions?', answer: 'You try a working version before launch.' },
    pause: 'Pause',
    play: 'Play',
  },
  demo: {
    to: 'To',
    team: 'Syntex team',
    message: 'Our student office answers the same questions every week. Could AI take some of that?',
    sent: 'Message sent',
    product: 'Student office',
    inbox: 'Questions',
    question1: 'Can I drop a course after week six?',
    question2: 'Where do I get my transcript?',
    question3: 'When does dorm registration open?',
    draft: 'Suggested answer',
    answer: 'Yes, until the end of week eight, if your adviser approves the request.',
    send: 'Send',
    edit: 'Edit',
    sources: 'Where this came from',
    source1: 'Study regulations, article 14',
    source2: 'Academic calendar, autumn',
    person: 'A person reviews every answer',
    ready: 'Ready to try',
  },
  services: {
    title: 'What we do',
    design: { first: 'ideas', second: 'take', third: 'shape', text: 'Product design, with AI where it saves someone work. Also websites, design systems and branding.' },
    frontend: { first: 'made', second: 'to', third: 'touch', text: 'Front-end development for phones and desktops, true to the design.' },
    backend: { first: 'built', second: 'to', third: 'hold', text: 'Back-end development that stays up when everyone logs in at once.' },
    seo: { first: 'easy', second: 'to', third: 'find', text: 'SEO: structure, speed and content that search engines can read.' },
    marketing: { first: 'word', second: 'gets', third: 'out', text: 'Ads and campaigns, run by the team that built the product.' },
  },
  team: { skills: 'Design, code, search, marketing.', one: 'One team.', two: 'You explain your idea once.' },
  contact: { before: 'Tell us what you have', last: 'so far', after: '', emailCopied: 'Email copied', phoneCopied: 'Number copied' },
  talk: {
    title: 'Contact us',
    text: 'Press the email or the number to copy it.',
    email: 'Email',
    phone: 'Phone',
    bookTitle: 'Book a consultation',
    bookText: 'Choose a day and a time. We meet on Google Meet.',
    bookByMail: 'Write or call, and we will find a time together.',
    choose: 'Choose a time',
    newTab: 'Open the calendar in a new tab',
    close: 'Close',
  },
  missing: { title: 'This page is not here.', text: 'It may have moved, or the address has a typo.', back: 'Back to the home page' },
}
export type Text = typeof en

const fa: Text = {
  meta: {
    title: 'سینتکس | محصول دیجیتال با هوش مصنوعی',
    description: 'سینتکس برای سازمان‌ها، دانشگاه‌ها و کسب‌وکارها محصول دیجیتال با قابلیت هوش مصنوعی طراحی می‌کند، می‌سازد و به مخاطبشان می‌رساند.',
  },
  menu: {
    services: 'خدمات',
    process: 'روند کار',
    contact: 'تماس با ما',
    book: 'درخواست مشاوره',
    open: 'منو',
    language: 'تغییر زبان به انگلیسی',
    skip: 'رفتن به محتوا',
  },
  hero: {
    line1: 'محصول دیجیتال می‌سازیم',
    line2: 'با هوش مصنوعی',
    last: 'در دلش',
    sub: 'برای سازمان‌ها، دانشگاه‌ها و کسب‌وکارها؛ از ایدهٔ اول تا انتشار و بازاریابی.',
    more: 'ببینید چه می‌کنیم',
  },
  story: {
    one: 'اضافه‌کردن هوش مصنوعی به محصول، بخش آسان کار است.',
    two: 'آدم‌ها هنوز باید آن را بفهمند، به آن اعتماد کنند و کارشان را تمام کنند.',
    three: 'این بخش، کار طراحی است.',
  },
  process: {
    idea: { title: 'ایده', question: 'چه کاری بیش از حد وقت می‌گیرد؟', answer: 'با زبان خودتان بگویید.' },
    plan: { title: 'برنامه', question: 'کدام بخش را هوش مصنوعی انجام دهد؟', answer: 'مسیر کار را می‌کشیم و تصمیم‌های آدم‌ها را جدا می‌کنیم.' },
    design: { title: 'طراحی', question: 'چرا کسی باید به جواب اعتماد کند؟', answer: 'چون نشان می‌دهد از کجا آمده است.' },
    build: { title: 'ساخت', question: 'با پرسش‌های واقعی هم کار می‌کند؟', answer: 'پیش از انتشار، نسخهٔ آماده را امتحان می‌کنید.' },
    pause: 'توقف',
    play: 'پخش',
  },
  demo: {
    to: 'به',
    team: 'تیم سینتکس',
    message: 'آموزش دانشگاه ما هر هفته به همان پرسش‌های همیشگی جواب می‌دهد. هوش مصنوعی می‌تواند کمک کند؟',
    sent: 'پیام فرستاده شد',
    product: 'ادارهٔ آموزش',
    inbox: 'پرسش‌ها',
    question1: 'بعد از هفتهٔ ششم می‌توانم درس حذف کنم؟',
    question2: 'ریزنمرات را از کجا بگیرم؟',
    question3: 'ثبت‌نام خوابگاه کی باز می‌شود؟',
    draft: 'جواب پیشنهادی',
    answer: 'بله، تا پایان هفتهٔ هشتم و به شرط تأیید استاد راهنما.',
    send: 'ارسال',
    edit: 'ویرایش',
    sources: 'این جواب از کجا آمده',
    source1: 'آیین‌نامهٔ آموزشی، مادهٔ ۱۴',
    source2: 'تقویم آموزشی، نیم‌سال پاییز',
    person: 'هر جواب را یک نفر بررسی می‌کند',
    ready: 'آمادهٔ امتحان',
  },
  services: {
    title: 'چه کار می‌کنیم',
    design: { first: 'ایده', second: 'طرح', third: 'می‌شود', text: 'طراحی محصول، با هوش مصنوعی هر جا که از کار کسی کم کند. وب‌سایت، سیستم طراحی و برندینگ هم با ما.' },
    frontend: { first: 'طرح', second: 'جان', third: 'می‌گیرد', text: 'توسعهٔ فرانت‌اند برای موبایل و دسکتاپ، درست مطابق طراحی.' },
    backend: { first: 'زیر بار', second: 'سرپا', third: 'می‌ماند', text: 'توسعهٔ بک‌اندی که وقتی همه با هم وارد می‌شوند، از کار نمی‌افتد.' },
    seo: { first: 'راحت', second: 'پیدا', third: 'می‌شود', text: 'سئو؛ ساختار، سرعت و محتوایی که موتورهای جست‌وجو بتوانند بخوانند.' },
    marketing: { first: 'حرفش', second: 'همه‌جا', third: 'می‌پیچد', text: 'تبلیغات و کمپین، با همان تیمی که محصول را ساخته است.' },
  },
  team: { skills: 'طراحی، کد، سئو، مارکتینگ.', one: 'یک تیم.', two: 'ایده‌تان را یک بار توضیح می‌دهید.' },
  contact: { before: 'هر چه تا', last: 'اینجا', after: 'دارید، بگویید', emailCopied: 'ایمیل کپی شد', phoneCopied: 'شماره کپی شد' },
  talk: {
    title: 'تماس با ما',
    text: 'روی ایمیل یا شماره بزنید تا کپی شود.',
    email: 'ایمیل',
    phone: 'تلفن',
    bookTitle: 'درخواست مشاوره',
    bookText: 'روز و ساعت را انتخاب کنید. گفت‌وگو در گوگل‌میت است.',
    bookByMail: 'بنویسید یا زنگ بزنید تا با هم زمانی پیدا کنیم.',
    choose: 'انتخاب زمان',
    newTab: 'باز کردن تقویم در زبانهٔ جدید',
    close: 'بستن',
  },
  missing: { title: 'این صفحه اینجا نیست.', text: 'شاید جابه‌جا شده یا نشانی اشتباه نوشته شده است.', back: 'برگشت به صفحهٔ اصلی' },
}
export const TEXT: Record<Lang, Text> = { en, fa }

/** The same in both languages. The booking link is empty until one is saved in the CMS. */
export const DETAILS = { email: 'contact@syntex.group', phone: '0912 385 8118', booking: '' }
export type Details = typeof DETAILS
export type Site = { text: Record<Lang, Text>; details: Details }
