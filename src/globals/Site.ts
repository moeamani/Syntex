import type { Field, GlobalConfig, Tab } from 'payload'
import { isLink, linkIn, longLink } from '../content/booking'
import { refreshSite } from '../cms/refresh'

type More = { long?: boolean; empty?: boolean; hint?: [en: string, fa: string] }
/** One text in both languages. `empty` marks the few that may be left out. The rule is checked here and not in the database, so that texts can be added later. */
const text = (name: string, en: string, fa: string, { long, empty, hint }: More = {}): Field =>
  ({
    name,
    type: long ? 'textarea' : 'text',
    localized: true,
    validate: (value: unknown, { req }: { req: { i18n: { language: string } } }) =>
      empty || (typeof value === 'string' && value.trim() !== '') || (req.i18n.language === 'fa' ? 'این متن نمی‌تواند خالی باشد.' : 'This text cannot be empty.'),
    label: { en, fa },
    admin: hint ? { description: { en: hint[0], fa: hint[1] } } : undefined,
  }) as Field
const group = (name: string, en: string, fa: string, fields: Field[]): Field => ({ name, type: 'group', label: { en, fa }, fields })
const tab = (name: string, en: string, fa: string, fields: Field[], hint?: [string, string]): Tab => ({ name, label: { en, fa }, description: hint && { en: hint[0], fa: hint[1] }, fields })
const row = (...fields: Field[]): Field => ({ type: 'row', fields })

const service = (name: string, en: string, fa: string) =>
  group(name, en, fa, [row(text('first', 'First word', 'واژهٔ اول'), text('second', 'Second word', 'واژهٔ دوم'), text('third', 'Third word', 'واژهٔ سوم')), text('text', 'What it is', 'توضیح', { long: true })])
const step = (name: string, en: string, fa: string) => group(name, en, fa, [text('title', 'Name of the step', 'نام مرحله'), text('question', 'Question', 'پرسش'), text('answer', 'Answer', 'جواب')])

/** Every word on the site. The field names are the keys of src/content/text.ts, and a test compares the two. */
export const Site: GlobalConfig = {
  slug: 'site',
  label: { en: 'Website text', fa: 'متن‌های سایت' },
  versions: { max: 30 },
  hooks: { afterChange: [refreshSite] },
  admin: {
    group: { en: 'Website', fa: 'سایت' },
    description: {
      en: 'Choose Persian or English at the top of this page, change the text and press Save. The site shows it on the next visit. Versions keeps the last 30 saves, so you can go back.',
      fa: 'بالای همین صفحه فارسی یا انگلیسی را انتخاب کنید، متن را عوض کنید و ذخیره را بزنید. سایت از بازدید بعدی متن تازه را نشان می‌دهد. ۳۰ ذخیرهٔ آخر در نسخه‌ها می‌ماند و می‌توانید به آن‌ها برگردید.',
    },
    preview: (_, { locale }) => `/${locale}`,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        tab(
          'details',
          'Booking and contact',
          'رزرو و تماس',
          [
            {
              name: 'booking',
              type: 'text',
              label: { en: 'Booking calendar link', fa: 'لینک تقویم رزرو' },
              admin: {
                description: {
                  en: 'In Google Calendar, create an appointment schedule, press Share and paste the link here. "Book a consultation" then opens your free days and times. While this is empty, it shows your email and number.',
                  fa: 'در گوگل‌کلندر یک برنامهٔ قرار ملاقات بسازید، اشتراک‌گذاری را بزنید و لینک را اینجا بگذارید. دکمهٔ درخواست مشاوره روزها و ساعت‌های خالی شما را باز می‌کند. تا وقتی خالی باشد، ایمیل و شماره نشان داده می‌شود.',
                },
              },
              validate: (value: string | null | undefined) => !value || isLink(linkIn(value)) || 'Paste a full link that starts with https://',
              hooks: { beforeChange: [({ value }) => (typeof value === 'string' && value.trim() ? longLink(linkIn(value)) : '')] },
            },
            row(
              { name: 'email', type: 'email', required: true, label: { en: 'Email', fa: 'ایمیل' } },
              { name: 'phone', type: 'text', required: true, label: { en: 'Phone, with spaces the way it should look', fa: 'تلفن، با فاصله‌هایی که باید دیده شود' } },
            ),
          ],
          ['The same in both languages.', 'در هر دو زبان یکی است.'],
        ),
        tab('hero', 'First screen', 'صفحهٔ اول', [
          text('line1', 'Headline, first line', 'تیتر، خط اول'),
          row(text('line2', 'Headline, second line', 'تیتر، خط دوم'), text('last', 'Last words, in gold pixel letters', 'واژه‌های آخر، با حروف پیکسلی طلایی')),
          text('sub', 'Text under the headline', 'متن زیر تیتر', { long: true }),
          text('more', 'Link next to the button', 'لینک کنار دکمه'),
        ]),
        tab('story', 'Turning logos', 'لوگوهای چرخان', [text('one', 'First sentence', 'جملهٔ اول'), text('two', 'Second sentence', 'جملهٔ دوم'), text('three', 'Third sentence', 'جملهٔ سوم')]),
        tab('process', 'Process', 'روند کار', [
          step('idea', 'Step 1', 'مرحلهٔ ۱'),
          step('plan', 'Step 2', 'مرحلهٔ ۲'),
          step('design', 'Step 3', 'مرحلهٔ ۳'),
          step('build', 'Step 4', 'مرحلهٔ ۴'),
          row(text('pause', 'Pause button, for screen readers', 'دکمهٔ توقف، برای صفحه‌خوان'), text('play', 'Play button, for screen readers', 'دکمهٔ پخش، برای صفحه‌خوان')),
        ]),
        tab('demo', 'Process: the small app', 'روند کار: برنامهٔ کوچک', [
          row(text('to', '"To"', '«به»'), text('team', 'Who the message goes to', 'گیرندهٔ پیام')),
          text('message', 'Message that types itself', 'پیامی که تایپ می‌شود', { long: true }),
          text('sent', 'Note after the message', 'یادداشت بعد از پیام'),
          text('product', 'Name of the app', 'نام برنامه'),
          text('inbox', 'Title of the questions', 'عنوان پرسش‌ها'),
          text('question1', 'Question 1', 'پرسش ۱'),
          text('question2', 'Question 2', 'پرسش ۲'),
          text('question3', 'Question 3', 'پرسش ۳'),
          text('draft', 'Title of the answer', 'عنوان جواب'),
          text('answer', 'Answer', 'جواب', { long: true }),
          row(text('send', 'Gold button', 'دکمهٔ طلایی'), text('edit', 'Second button', 'دکمهٔ دوم')),
          text('sources', 'Title of the sources', 'عنوان منبع‌ها'),
          row(text('source1', 'Source 1', 'منبع ۱'), text('source2', 'Source 2', 'منبع ۲')),
          text('person', 'Line under the sources', 'خط زیر منبع‌ها'),
          text('ready', 'Note at the end', 'یادداشت پایان'),
        ]),
        tab('services', 'Services', 'خدمات', [
          service('design', 'Pink logo: design', 'لوگوی صورتی: طراحی'),
          service('frontend', 'Purple logo: front-end', 'لوگوی بنفش: فرانت‌اند'),
          service('backend', 'White logo: back-end', 'لوگوی سفید: بک‌اند'),
          service('seo', 'Orange logo: SEO', 'لوگوی نارنجی: سئو'),
          service('marketing', 'Blue logo: marketing', 'لوگوی آبی: مارکتینگ'),
          text('title', 'Title of the section, for screen readers', 'عنوان بخش، برای صفحه‌خوان'),
        ]),
        tab('team', 'Logos become one', 'یکی‌شدن لوگوها', [text('skills', 'While the logos circle', 'وقتی لوگوها می‌چرخند'), row(text('one', 'Under the Syntex logo, first line', 'زیر لوگوی سینتکس، خط اول'), text('two', 'Second line', 'خط دوم'))]),
        tab('contact', 'Gold ending', 'پایان طلایی', [
          row(text('before', 'Headline, first part', 'تیتر، بخش اول'), text('last', 'Words in pixel letters', 'واژه‌های پیکسلی'), text('after', 'Rest of the headline', 'ادامهٔ تیتر', { empty: true, hint: ['Can stay empty.', 'می‌تواند خالی بماند.'] })),
          row(text('emailCopied', 'Note when the email is copied', 'یادداشت کپی ایمیل'), text('phoneCopied', 'Note when the number is copied', 'یادداشت کپی شماره')),
        ]),
        tab('talk', 'Contact and booking windows', 'پنجره‌های تماس و رزرو', [
          row(text('title', 'Contact: title', 'تماس: عنوان'), text('text', 'Contact: text', 'تماس: متن')),
          row(text('bookTitle', 'Booking: title', 'رزرو: عنوان'), text('bookText', 'Booking: text next to the calendar', 'رزرو: متن کنار تقویم')),
          text('bookByMail', 'Booking: text while there is no calendar link', 'رزرو: متن وقتی لینک تقویم خالی است'),
          row(text('choose', 'Button for a calendar that opens by itself', 'دکمهٔ تقویمی که جدا باز می‌شود'), text('newTab', 'Link under the calendar', 'لینک زیر تقویم')),
          row(text('email', 'Label of the email', 'برچسب ایمیل'), text('phone', 'Label of the phone', 'برچسب تلفن'), text('close', 'Close button, for screen readers', 'دکمهٔ بستن، برای صفحه‌خوان')),
        ]),
        tab('menu', 'Menu and buttons', 'منو و دکمه‌ها', [
          row(text('services', 'Services link', 'لینک خدمات'), text('process', 'Process link', 'لینک روند کار')),
          row(text('contact', 'Contact button', 'دکمهٔ تماس'), text('book', 'Booking button, used on the whole site', 'دکمهٔ رزرو، در همهٔ سایت')),
          row(text('open', 'Menu button, for screen readers', 'دکمهٔ منو، برای صفحه‌خوان'), text('language', 'Language button, for screen readers', 'دکمهٔ زبان، برای صفحه‌خوان'), text('skip', 'Skip link, for keyboards', 'لینک رد شدن، برای صفحه‌کلید')),
        ]),
        tab('meta', 'Google and sharing', 'گوگل و اشتراک‌گذاری', [text('title', 'Title in the browser tab and in Google', 'عنوان در مرورگر و گوگل'), text('description', 'Description in Google', 'توضیح در گوگل', { long: true })]),
        tab('missing', 'Page not found', 'صفحهٔ پیدا نشد', [text('title', 'Title', 'عنوان'), text('text', 'Text', 'متن'), text('back', 'Button', 'دکمه')]),
      ],
    },
  ],
}
