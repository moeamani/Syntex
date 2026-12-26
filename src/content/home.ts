import type { Lang } from './copy'
import type { MarkName } from './marks'

type Row = { mark: MarkName; title: string; text: string }
export type HomeCopy = {
  names: Record<MarkName, string>
  talk: string
  hero: { lines: string[]; gold: string; sub: string }
  statement: string[]
  services: { title: string; sub: string; rows: (Row & { ask: string })[] }
  work: { title: string; soft: string }
  steps: (Row & { soft: string })[]
  example: string
  demo: { to: string; team: string; message: string; inbox: string; questions: string[]; draft: string; asked: string; answer: string; sources: string; list: string[]; edit: string; send: string; person: string; address: string; product: string }
  team: { title: string; soft: string; text: string }
  clients: string
  rules: { title: string; soft: string; items: Row[] }
  tunnel: { a: string; b: string }
  footer: { services: string; pages: string; contact: string }
}

export const home: Record<Lang, HomeCopy> = {
  en: {
    names: { hq: 'Syntex', design: 'Design', frontend: 'Front-end', backend: 'Back-end', seo: 'SEO', marketing: 'Marketing', motion: 'Motion', data: 'Data', security: 'Security', ideas: 'Ideas', pm: 'Project management' },
    talk: 'Contact us',
    hero: { lines: ['We design and build', 'digital products with'], gold: 'AI built in.', sub: 'For organizations, universities and businesses, from the first idea to launch and marketing.' },
    statement: ['Adding AI to a product is the easy part.', 'People still have to understand it, trust it and finish what they came to do.', 'That part is design.'],
    services: {
      title: 'What we do',
      sub: 'Take one of these, or all of them on the same project.',
      rows: [
        { mark: 'design', title: 'AI product design', ask: 'What should AI do, and what should stay with people?', text: 'We decide where AI helps, then design the screens around it. Also websites, design systems, branding and illustration.' },
        { mark: 'frontend', title: 'Front-end', ask: 'Will it feel right on every screen?', text: 'The part people see and touch, built the way it was designed, on phones and desktops.' },
        { mark: 'backend', title: 'Back-end', ask: 'Will it hold up when everyone logs in at once?', text: 'On Greenoly’s Student Day a free course overloaded the servers. We put the requests in a queue.' },
        { mark: 'seo', title: 'SEO', ask: 'Will people find it when they search?', text: 'Structure, speed and content that search engines can read.' },
        { mark: 'marketing', title: 'Marketing', ask: 'How will the right people hear about it?', text: 'Ads and campaigns, run by the same team that built the product.' },
      ],
    },
    work: { title: 'Platforms we designed and built', soft: 'and what each one does.' },
    steps: [
      { mark: 'ideas', title: 'Idea', text: 'What takes too much of your time?', soft: 'Tell us in your own words.' },
      { mark: 'pm', title: 'Plan', text: 'Which part should AI do?', soft: 'We map the work and mark what a person still decides.' },
      { mark: 'design', title: 'Design', text: 'Why would anyone trust the answer?', soft: 'Because it shows where it came from.' },
      { mark: 'frontend', title: 'Build', text: 'Does it work with real questions?', soft: 'You try a working version before launch.' },
    ],
    example: 'Example project',
    demo: {
      to: 'To', team: 'Syntex team',
      message: 'Our student office answers the same questions every week. Could AI take some of that?',
      inbox: 'Questions', questions: ['Can I drop a course after week six?', 'Where do I get my transcript?', 'When does dorm registration open?'],
      draft: 'Suggested answer', asked: 'Can I drop a course after week six?',
      answer: 'Yes, until the end of week eight, if your adviser approves the request.',
      sources: 'Where this came from', list: ['Study regulations, article 14', 'Academic calendar, autumn'],
      edit: 'Edit', send: 'Send', person: 'A person reviews every answer', address: 'student-office.example', product: 'Student office',
    },
    team: { title: 'One team.', soft: 'Every department in it.', text: 'Design, code, search and marketing sit on the same project, so you explain your idea once.' },
    clients: 'Teams we have worked with',
    rules: {
      title: 'Three rules', soft: 'for every AI feature we design.',
      items: [
        { mark: 'ideas', title: 'Start with the job', text: 'AI goes where it saves someone work. Some screens don’t need it.' },
        { mark: 'data', title: 'Show the source', text: 'People can see where an answer came from, and check it.' },
        { mark: 'security', title: 'People decide', text: 'The product suggests. A person has the last word.' },
      ],
    },
    tunnel: { a: 'A sketch, a spreadsheet, one sentence.', b: 'Any of them is enough to start.' },
    footer: { services: 'Services', pages: 'Syntex', contact: 'Contact' },
  },
  fa: {
    names: { hq: 'سینتکس', design: 'طراحی', frontend: 'فرانت‌اند', backend: 'بک‌اند', seo: 'سئو', marketing: 'مارکتینگ', motion: 'موشن', data: 'داده', security: 'امنیت', ideas: 'ایده', pm: 'مدیریت پروژه' },
    talk: 'تماس با ما',
    hero: { lines: ['محصول دیجیتال می‌سازیم؛', 'با هوش مصنوعی'], gold: 'در دل محصول.', sub: 'برای سازمان‌ها، دانشگاه‌ها و کسب‌وکارها؛ از ایدهٔ اول تا انتشار و بازاریابی.' },
    statement: ['اضافه‌کردن هوش مصنوعی به محصول، بخش آسان کار است.', 'آدم‌ها هنوز باید آن را بفهمند، به آن اعتماد کنند و کارشان را تمام کنند.', 'این بخش، کار طراحی است.'],
    services: {
      title: 'چه کار می‌کنیم',
      sub: 'یکی را انتخاب کنید، یا همه را در یک پروژه.',
      rows: [
        { mark: 'design', title: 'طراحی محصول با هوش مصنوعی', ask: 'چه کاری با هوش مصنوعی باشد و چه کاری با آدم‌ها؟', text: 'مشخص می‌کنیم هوش مصنوعی کجا به درد می‌خورد و صفحه‌ها را دور آن طراحی می‌کنیم. وب‌سایت، سیستم طراحی، برندینگ و تصویرسازی هم با ما.' },
        { mark: 'frontend', title: 'فرانت‌اند', ask: 'روی هر صفحه‌نمایشی درست کار می‌کند؟', text: 'همان چیزی که کاربر می‌بیند و لمس می‌کند؛ مطابق طراحی، روی موبایل و دسکتاپ.' },
        { mark: 'backend', title: 'بک‌اند', ask: 'اگر همه با هم وارد شوند، سرپا می‌ماند؟', text: 'روز دانش‌آموز، دورهٔ رایگان گرینولی سرورها را زیر فشار برد. درخواست‌ها را در صف گذاشتیم.' },
        { mark: 'seo', title: 'سئو', ask: 'کسی که جست‌وجو می‌کند، پیدایش می‌کند؟', text: 'ساختار، سرعت و محتوایی که موتورهای جست‌وجو بتوانند بخوانند.' },
        { mark: 'marketing', title: 'مارکتینگ', ask: 'آدم درست چطور از آن باخبر می‌شود؟', text: 'تبلیغات و کمپین، با همان تیمی که محصول را ساخته است.' },
      ],
    },
    work: { title: 'پلتفرم‌هایی که طراحی کرده‌ایم و ساخته‌ایم', soft: 'و کاری که هر کدام انجام می‌دهد.' },
    steps: [
      { mark: 'ideas', title: 'ایده', text: 'چه کاری بیش از حد وقت می‌گیرد؟', soft: 'با زبان خودتان بگویید.' },
      { mark: 'pm', title: 'برنامه', text: 'کدام بخش را هوش مصنوعی انجام دهد؟', soft: 'مسیر کار را می‌کشیم و تصمیم‌های آدم‌ها را جدا می‌کنیم.' },
      { mark: 'design', title: 'طراحی', text: 'چرا کسی باید به جواب اعتماد کند؟', soft: 'چون نشان می‌دهد از کجا آمده است.' },
      { mark: 'frontend', title: 'ساخت', text: 'با پرسش‌های واقعی هم کار می‌کند؟', soft: 'پیش از انتشار، نسخهٔ آماده را امتحان می‌کنید.' },
    ],
    example: 'پروژهٔ نمونه',
    demo: {
      to: 'به', team: 'تیم سینتکس',
      message: 'آموزش دانشگاه ما هر هفته به همان پرسش‌های همیشگی جواب می‌دهد. هوش مصنوعی می‌تواند کمک کند؟',
      inbox: 'پرسش‌ها', questions: ['بعد از هفتهٔ ششم می‌توانم درس حذف کنم؟', 'ریزنمرات را از کجا بگیرم؟', 'ثبت‌نام خوابگاه کی باز می‌شود؟'],
      draft: 'جواب پیشنهادی', asked: 'بعد از هفتهٔ ششم می‌توانم درس حذف کنم؟',
      answer: 'بله، تا پایان هفتهٔ هشتم و به شرط تأیید استاد راهنما.',
      sources: 'این جواب از کجا آمده', list: ['آیین‌نامهٔ آموزشی، مادهٔ ۱۴', 'تقویم آموزشی، نیم‌سال پاییز'],
      edit: 'ویرایش', send: 'ارسال', person: 'هر جواب را یک نفر بررسی می‌کند', address: 'student-office.example', product: 'ادارهٔ آموزش',
    },
    team: { title: 'یک تیم؛', soft: 'با همهٔ دپارتمان‌ها.', text: 'طراحی، کدنویسی، سئو و مارکتینگ روی یک پروژه‌اند؛ پس ایده‌تان را فقط یک بار توضیح می‌دهید.' },
    clients: 'تیم‌هایی که با آن‌ها کار کرده‌ایم',
    rules: {
      title: 'سه قاعده', soft: 'برای هر قابلیت هوش مصنوعی.',
      items: [
        { mark: 'ideas', title: 'اول، خود کار', text: 'هوش مصنوعی جایی می‌آید که از کار کسی کم کند. بعضی صفحه‌ها لازمش ندارند.' },
        { mark: 'data', title: 'منبع پیداست', text: 'کاربر می‌بیند جواب از کجا آمده و می‌تواند بررسی‌اش کند.' },
        { mark: 'security', title: 'تصمیم با آدم‌هاست', text: 'محصول پیشنهاد می‌دهد؛ حرف آخر را آدم می‌زند.' },
      ],
    },
    tunnel: { a: 'یک طرح دستی، یک فایل اکسل، یک جمله.', b: 'هر کدام برای شروع کافی است.' },
    footer: { services: 'خدمات', pages: 'سینتکس', contact: 'تماس' },
  },
}
