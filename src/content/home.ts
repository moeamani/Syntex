import type { Lang } from './copy'
import type { MarkName } from './marks'

type Row = { mark: MarkName; title: string; text: string }
export type HomeCopy = {
  talk: string
  hero: { lines: string[]; last: string; sub: string; more: string }
  statement: string[]
  flight: { title: string; rows: { mark: MarkName; words: [string, string, string]; text: string }[] }
  steps: (Row & { soft: string })[]
  example: string
  demo: { to: string; team: string; message: string; inbox: string; questions: string[]; draft: string; asked: string; answer: string; sources: string; list: string[]; edit: string; send: string; person: string; address: string; product: string; sent: string; ready: string }
  gather: { a: string; b: [string, string] }
  nav: { services: string; process: string; rules: string }
  rules: { title: string; soft: string; items: Row[] }
  footer: { services: string; list: string[]; pages: string; contact: string }
}

export const home: Record<Lang, HomeCopy> = {
  en: {
    talk: 'Contact us',
    hero: { lines: ['We design digital products', 'with AI'], last: 'built in', sub: 'For organizations, universities and businesses, from the first idea to launch and marketing.', more: 'See what we do' },
    statement: ['Adding AI to a product is the easy part.', 'People still have to understand it, trust it and finish what they came to do.', 'That part is design.'],
    flight: {
      title: 'What we do',
      rows: [
        { mark: 'design', words: ['ideas', 'take', 'shape'], text: 'Product design, with AI where it saves someone work. Also websites, design systems and branding.' },
        { mark: 'frontend', words: ['made', 'to', 'touch'], text: 'Front-end development for phones and desktops, true to the design.' },
        { mark: 'backend', words: ['built', 'to', 'hold'], text: 'Back-end development that stays up when everyone logs in at once.' },
        { mark: 'seo', words: ['easy', 'to', 'find'], text: 'SEO: structure, speed and content that search engines can read.' },
        { mark: 'marketing', words: ['word', 'gets', 'out'], text: 'Ads and campaigns, run by the team that built the product.' },
      ],
    },
    steps: [
      { mark: 'hq', title: 'Idea', text: 'What takes too much of your time?', soft: 'Tell us in your own words.' },
      { mark: 'backend', title: 'Plan', text: 'Which part should AI do?', soft: 'We map the work and mark what a person still decides.' },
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
      edit: 'Edit', send: 'Send', person: 'A person reviews every answer', address: 'student-office.example', product: 'Student office', sent: 'Message sent', ready: 'Ready to try',
    },
    gather: { a: 'Design, code, search, marketing.', b: ['One team.', 'You explain your idea once.'] },
    nav: { services: 'Services', process: 'Process', rules: 'Our AI rules' },
    rules: {
      title: 'Three rules', soft: 'for every AI feature we design.',
      items: [
        { mark: 'design', title: 'Start with the job', text: 'AI goes where it saves someone work. Some screens don’t need it.' },
        { mark: 'backend', title: 'Show the source', text: 'People can see where an answer came from, and check it.' },
        { mark: 'seo', title: 'People decide', text: 'The product suggests. A person has the last word.' },
      ],
    },
    footer: { services: 'Services', list: ['Product design', 'Front-end', 'Back-end', 'SEO', 'Marketing'], pages: 'Pages', contact: 'Contact' },
  },
  fa: {
    talk: 'تماس با ما',
    hero: { lines: ['محصول دیجیتال می‌سازیم', 'با هوش مصنوعی'], last: 'در دلش', sub: 'برای سازمان‌ها، دانشگاه‌ها و کسب‌وکارها؛ از ایدهٔ اول تا انتشار و بازاریابی.', more: 'ببینید چه می‌کنیم' },
    statement: ['اضافه‌کردن هوش مصنوعی به محصول، بخش آسان کار است.', 'آدم‌ها هنوز باید آن را بفهمند، به آن اعتماد کنند و کارشان را تمام کنند.', 'این بخش، کار طراحی است.'],
    flight: {
      title: 'چه کار می‌کنیم',
      rows: [
        { mark: 'design', words: ['ایده', 'طرح', 'می‌شود'], text: 'طراحی محصول، با هوش مصنوعی هر جا که از کار کسی کم کند. وب‌سایت، سیستم طراحی و برندینگ هم با ما.' },
        { mark: 'frontend', words: ['طرح', 'جان', 'می‌گیرد'], text: 'توسعهٔ فرانت‌اند برای موبایل و دسکتاپ، درست مطابق طراحی.' },
        { mark: 'backend', words: ['زیر بار', 'سرپا', 'می‌ماند'], text: 'توسعهٔ بک‌اندی که وقتی همه با هم وارد می‌شوند، از کار نمی‌افتد.' },
        { mark: 'seo', words: ['راحت', 'پیدا', 'می‌شود'], text: 'سئو؛ ساختار، سرعت و محتوایی که موتورهای جست‌وجو بتوانند بخوانند.' },
        { mark: 'marketing', words: ['حرفش', 'همه‌جا', 'می‌پیچد'], text: 'تبلیغات و کمپین، با همان تیمی که محصول را ساخته است.' },
      ],
    },
    steps: [
      { mark: 'hq', title: 'ایده', text: 'چه کاری بیش از حد وقت می‌گیرد؟', soft: 'با زبان خودتان بگویید.' },
      { mark: 'backend', title: 'برنامه', text: 'کدام بخش را هوش مصنوعی انجام دهد؟', soft: 'مسیر کار را می‌کشیم و تصمیم‌های آدم‌ها را جدا می‌کنیم.' },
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
      edit: 'ویرایش', send: 'ارسال', person: 'هر جواب را یک نفر بررسی می‌کند', address: 'student-office.example', product: 'ادارهٔ آموزش', sent: 'پیام فرستاده شد', ready: 'آمادهٔ امتحان',
    },
    gather: { a: 'طراحی، کد، سئو، مارکتینگ.', b: ['یک تیم.', 'ایده‌تان را یک بار توضیح می‌دهید.'] },
    nav: { services: 'خدمات', process: 'روند کار', rules: 'قاعده‌های ما' },
    rules: {
      title: 'سه قاعده', soft: 'برای هر قابلیت هوش مصنوعی.',
      items: [
        { mark: 'design', title: 'اول، خود کار', text: 'هوش مصنوعی جایی می‌آید که از کار کسی کم کند. بعضی صفحه‌ها لازمش ندارند.' },
        { mark: 'backend', title: 'منبع پیداست', text: 'کاربر می‌بیند جواب از کجا آمده و می‌تواند بررسی‌اش کند.' },
        { mark: 'seo', title: 'تصمیم با آدم‌هاست', text: 'محصول پیشنهاد می‌دهد؛ حرف آخر را آدم می‌زند.' },
      ],
    },
    footer: { services: 'خدمات', list: ['طراحی محصول', 'فرانت‌اند', 'بک‌اند', 'سئو', 'مارکتینگ'], pages: 'صفحه', contact: 'تماس' },
  },
}
