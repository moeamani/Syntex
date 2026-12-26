/** First content for the CMS, from Syntex's own portfolio. After the first run, edit it in the admin. */
type Both = { fa: string; en: string }
export type SeedScreen = { file: string; focal: [number, number]; title: Both }
export type SeedProject = {
  slug: string
  shape: 'layers' | 'skyline' | 'ring'
  screens: string[]
  name: Both
  kind: Both
  line: Both
  quote?: { text: Both; by: Both; home: boolean }
  study?: {
    lead: Both
    facts: { label: Both; value: Both }[]
    before: Both
    beforeText: Both
    after: Both
    afterText: Both
    steps: { title: Both; text: Both; tags?: Both; view: 'turntable' | 'dent' | 'deeper' | 'towers' | 'sheet'; screen?: string }[]
    builtTitle: Both
    built: { title: Both; text: Both }[]
  }
}

export const screens: SeedScreen[] = [
  { file: 'saya-calculator', focal: [50, 79], title: { fa: 'انتخاب قطعه روی مدل خودرو', en: 'Choosing the part on the car' } },
  { file: 'saya-price-list', focal: [50, 92], title: { fa: 'فهرست قیمت، قطعه به قطعه', en: 'The price list, part by part' } },
  { file: 'greenoly-home', focal: [50, 59], title: { fa: 'صفحهٔ اصلی گرینولی', en: 'Greenoly home page' } },
  { file: 'greenoly-app', focal: [42, 72], title: { fa: 'گرینولی روی موبایل', en: 'Greenoly on a phone' } },
  { file: 'lance-home', focal: [50, 62], title: { fa: 'صفحهٔ اصلی لنس', en: 'Lance home' } },
  { file: 'lance-plus', focal: [50, 94], title: { fa: 'اشتراک لنس پلاس', en: 'Lance Plus subscription' } },
  { file: 'lance-search', focal: [50, 20], title: { fa: 'جست‌وجوی فریلنسر', en: 'Searching for a freelancer' } },
]

export const projects: SeedProject[] = [
  {
    slug: 'saya',
    shape: 'layers',
    screens: ['saya-calculator', 'saya-price-list'],
    name: { fa: 'سایا', en: 'Saya' },
    kind: { fa: 'محاسبهٔ خسارت خودرو', en: 'Vehicle damage pricing' },
    line: {
      fa: 'قطعهٔ آسیب‌دیده را روی خودرو انتخاب کنید، نوع خسارت را بگویید و قیمت بگیرید.',
      en: 'Pick the damaged part on the car, say what happened to it, and get a price.',
    },
    quote: {
      home: true,
      text: {
        fa: 'تیم سینتکس با وجود محدودیت زمانی و پیچیدگی فنی پروژه، سامانه محاسبه قیمت خسارت خودرو را با دقت و کیفیت بالا توسعه داد.',
        en: 'Despite the tight schedule and technical complexity, the Syntex team built our car damage pricing system carefully and well.',
      },
      by: { fa: 'محمود پیرهادی، مدیرعامل سایا', en: 'Mahmoud Pirhadi, CEO of Saya' },
    },
    study: {
      lead: {
        fa: 'سایا کارش را با صافکاری و خدمات بدنهٔ خودرو شروع کرد. ما سامانه‌ای ساختیم که هزینهٔ تعمیر یا تعویض قطعه را آنلاین حساب می‌کند.',
        en: 'Saya began as a body shop. We built the online system that works out what it costs to repair or replace a damaged part.',
      },
      facts: [
        { label: { fa: 'کارفرما', en: 'Client' }, value: { fa: 'سایا، خدمات بدنهٔ خودرو', en: 'Saya, car body repair' } },
        { label: { fa: 'کاربرها', en: 'Used by' }, value: { fa: 'کارشناسان بیمه، مراکز خدمات و صاحبان خودرو', en: 'Insurance experts, service centres and car owners' } },
        { label: { fa: 'کار ما', en: 'Our part' }, value: { fa: 'طراحی و توسعه', en: 'Design and development' } },
        { label: { fa: 'ساخته شده با', en: 'Built with' }, value: { fa: 'Next.js، TypeScript، Three.js', en: 'Next.js, TypeScript, Three.js' } },
      ],
      before: { fa: 'یک فرورفتگی، چند قیمت', en: 'One dent, many prices' },
      beforeText: {
        fa: 'هر برآورد به نظر کارشناسی بستگی داشت که کنار خودرو ایستاده بود. زمان می‌برد و جای اختلاف نظر، خطا و قیمت‌های ناهماهنگ باز بود.',
        en: 'Every estimate depended on the expert standing next to the car. It took time, and it left room for disagreement, mistakes and uneven prices.',
      },
      after: { fa: 'یک روش برای همه', en: 'One method for everyone' },
      afterText: {
        fa: 'مراجعه‌ها بیشتر شده بود و قیمت باید سریع‌تر، دقیق‌تر و شفاف‌تر اعلام می‌شد. پس محاسبه را به پنج قدم تقسیم کردیم.',
        en: 'With more customers coming in, prices had to be faster, more accurate and easier to explain. So we split the calculation into five steps.',
      },
      steps: [
        {
          view: 'turntable',
          title: { fa: 'قطعه', en: 'Part' },
          text: { fa: 'مدل سه‌بعدی خودرو ۳۶۰ درجه می‌چرخد و هر قطعه با یک کلیک انتخاب می‌شود.', en: 'A 3D model of the car turns all the way round. One click selects a part.' },
          tags: { fa: 'کاپوت، درها، سپرها', en: 'Hood, Doors, Bumpers' },
        },
        {
          view: 'dent',
          title: { fa: 'نوع خسارت', en: 'Damage' },
          text: { fa: 'بعد کاربر می‌گوید چه اتفاقی برای آن قطعه افتاده است.', en: 'Then the user says what happened to it.' },
          tags: { fa: 'خراش، فرورفتگی، شکستگی', en: 'Scratch, Dent, Break' },
        },
        {
          view: 'deeper',
          title: { fa: 'شدت', en: 'Severity' },
          text: { fa: 'همان آسیب بسته به شدتش هزینهٔ متفاوتی دارد.', en: 'The same damage costs more when it is worse.' },
          tags: { fa: 'خفیف، متوسط، شدید', en: 'Mild, Medium, Severe' },
        },
        {
          view: 'towers',
          screen: 'saya-price-list',
          title: { fa: 'قیمت', en: 'Price' },
          text: {
            fa: 'هزینه از بانک قیمت قطعات و دستمزد حساب می‌شود. میزان پوشش بیمه هم برآورد می‌شود.',
            en: 'The cost comes from a database of part prices and labour. The system can estimate insurance cover too.',
          },
        },
        {
          view: 'sheet',
          screen: 'saya-price-list',
          title: { fa: 'گزارش', en: 'Report' },
          text: { fa: 'هر هزینه جدا نوشته می‌شود و می‌شود چند برآورد را با هم مقایسه کرد.', en: 'Every cost has its own line, and several estimates can be compared.' },
        },
      ],
      builtTitle: { fa: 'زیر کاپوت', en: 'Under the hood' },
      built: [
        { title: { fa: 'تست', en: 'Tests' }, text: { fa: 'بخش‌های حیاتی سیستم تست خودکار دارند.', en: 'The critical parts of the system have unit tests.' } },
        { title: { fa: 'بازبینی', en: 'Review' }, text: { fa: 'هر تغییر را پیش از ادغام، یک نفر دیگر از تیم می‌خواند.', en: 'Someone else on the team reads every change before it goes in.' } },
        { title: { fa: 'محیط آزمایشی', en: 'Staging' }, text: { fa: 'نسخهٔ جدید اول در محیطی جدا امتحان می‌شود، بعد منتشر می‌شود.', en: 'New versions are tried in a separate environment first.' } },
        { title: { fa: 'امنیت', en: 'Security' }, text: { fa: 'ورودی‌ها بررسی می‌شوند، ارتباط رمزنگاری شده است و تعداد درخواست‌ها محدود است.', en: 'Input is checked, traffic is encrypted and requests are limited.' } },
        { title: { fa: 'پشتیبان‌گیری', en: 'Backups' }, text: { fa: 'از داده‌ها خودکار و منظم نسخهٔ پشتیبان گرفته می‌شود.', en: 'Data is backed up automatically, on a schedule.' } },
      ],
    },
  },
  {
    slug: 'greenoly',
    shape: 'skyline',
    screens: ['greenoly-home', 'greenoly-app'],
    name: { fa: 'گرینولی', en: 'Greenoly' },
    kind: { fa: 'پلتفرم آموزشی', en: 'Learning platform' },
    line: { fa: 'دوره‌های المپیاد و علوم پایه، کلاس آنلاین و آزمون، همه یک‌جا.', en: 'Olympiad and science courses, live classes and exams in one place.' },
  },
  {
    slug: 'lance',
    shape: 'ring',
    screens: ['lance-home', 'lance-plus', 'lance-search'],
    name: { fa: 'لنس', en: 'Lance' },
    kind: { fa: 'پلتفرم فریلنسری', en: 'Freelancing platform' },
    line: { fa: 'پروژه ثبت کنید، فریلنسر پیدا کنید و همان‌جا با او صحبت کنید.', en: 'Post a project, search freelancers and talk to them in one app.' },
  },
]
