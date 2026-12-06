// One case per component and language, each in its own time window of
// one composition, so a single browser start proves them all.
const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const words = (lang: 'en' | 'ar', list: string[]) => list.map((text, i) =>
  ({ text, lang, from: 4 + i * 14, to: 15 + i * 14 }));

export interface Case {
  name: string;
  component: string;
  props: Record<string, unknown>;
  /** Frame (local) at which everything is at rest. */
  rest: number;
  length: number;
  /** Component draws no ink (picture). */
  noInk?: boolean;
  /** Letters filled with the picture: contrast is not defined. */
  filled?: boolean;
  /** Laid out from the reading start, not centred. */
  start?: boolean;
}

export const CASES: Case[] = [
  { name: 'headline en by word', component: 'headline', rest: 70,
    length: 90, props: { text: EN('Made\nslowly.'), size: 190,
      build: 'word', y: 0.4 } },
  { name: 'headline en by letter', component: 'headline', rest: 70,
    length: 90, props: { text: EN('Made\nslowly.'), size: 190,
      build: 'letter', stagger: 2, y: 0.4 } },
  { name: 'headline en by line', component: 'headline', rest: 70,
    length: 90, props: { text: EN('Made\nslowly.'), size: 190,
      build: 'line', y: 0.4 } },
  { name: 'headline ar by word', component: 'headline', rest: 70,
    length: 90, props: { text: AR('صُنعت\nببطء.'), size: 190,
      build: 'word', y: 0.4 } },
  { name: 'headline ar by line', component: 'headline', rest: 70,
    length: 90, props: { text: AR('صُنعت\nببطء.'), size: 190,
      build: 'line', y: 0.4 } },
  { name: 'kinetic en', component: 'kinetic-line', rest: 60, length: 90,
    props: { text: EN('Open every day'), size: 150 } },
  { name: 'kinetic ar', component: 'kinetic-line', rest: 60, length: 90,
    props: { text: AR('مفتوح كل يوم'), size: 150 } },
  { name: 'highlight en bar', component: 'highlight', rest: 60, length: 90,
    props: { text: EN('Ready in 24 hours'), word: 2, style: 'bar' } },
  { name: 'highlight en wipe', component: 'highlight', rest: 60, length: 90,
    props: { text: EN('Ready in 24 hours'), word: 2, style: 'wipe' } },
  { name: 'highlight ar underline', component: 'highlight', rest: 60,
    length: 90, props: { text: AR('جاهز خلال ٢٤ ساعة'), word: 2,
      style: 'underline' } },
  { name: 'counter en', component: 'counter', rest: 70, length: 90,
    props: { to: 2400, duration: 30, size: 220,
      suffix: EN('cups') } },
  { name: 'counter ar eastern', component: 'counter', rest: 70,
    length: 90, props: { to: 2400, duration: 30, size: 220,
      digits: 'eastern', suffix: AR('كوب') } },
  { name: 'pair ar leads', component: 'bilingual-pair', rest: 60,
    length: 90, props: { en: 'Open every day', ar: 'مفتوح كل يوم',
      leader: 'ar', size: 130 } },
  { name: 'pair en leads', component: 'bilingual-pair', rest: 60,
    start: true,
    length: 90, props: { en: 'Open every day', ar: 'مفتوح كل يوم',
      leader: 'en', size: 130, align: 'start' } },
  { name: 'caption en', component: 'caption', rest: 40, length: 90,
    props: { words: words('en', ['Fresh', 'every', 'single', 'morning']),
      size: 72, y: 0.5 } },
  { name: 'caption ar', component: 'caption', rest: 40, length: 90,
    props: { words: words('ar', ['طازج', 'كل', 'صباح', 'جديد']),
      size: 72, y: 0.5 } },
  { name: 'lower third en', component: 'lower-third', rest: 50, length: 90,
    start: true,
    props: { name: EN('Sara Haddad'), role: EN('Head roaster'),
      y: 0.9 } },
  { name: 'lower third ar', component: 'lower-third', rest: 50, length: 90,
    start: true,
    props: { name: AR('سارة الحداد'), role: AR('رئيسة التحميص'),
      y: 0.9 } },
  { name: 'text mask en', component: 'text-mask', rest: 60, length: 90,
    filled: true, props: { text: EN('DAWN'), source: 'scene', size: 360 } },
  { name: 'text mask ar', component: 'text-mask', rest: 60, length: 90,
    filled: true, props: { text: AR('الفجر'), source: 'scene', size: 360 } },
  { name: 'end card en', component: 'end-card', rest: 40, length: 120,
    props: { mark: [EN('Oakfield')], action: [EN('Book your visit')],
      address: EN('oakfield.example'), terms: [EN('Terms apply.')] } },
  { name: 'end card bilingual', component: 'end-card', rest: 40,
    length: 120, props: { mark: [EN('Oakfield')],
      action: [EN('Book your visit'), AR('احجز زيارتك')],
      address: EN('oakfield.example'), terms: [EN('Terms apply.'),
        AR('تطبق الشروط.')] } },
  { name: 'fact list centred', component: 'fact-list', rest: 60,
    length: 90, props: { items: [EN('5 bedrooms'), EN('Private pool'),
      EN('Ready to move in')], align: 'centre', marker: 'none',
    y: 0.5 } },
  { name: 'fact list ar', component: 'fact-list', rest: 60, length: 90,
    start: true, props: { items: [AR('خمس غرف نوم'), AR('مسبح خاص'),
      AR('جاهز للسكن')], y: 0.5 } },
  { name: 'overlay', component: 'overlay', rest: 40, length: 90,
    noInk: true, props: { source: 'scene', width: 0.5, fadeIn: 8 } },
  { name: 'glow', component: 'glow', rest: 40, length: 90, noInk: true,
    props: { x: 0.5, y: 0.5, radius: 0.5, fadeIn: 10 } },
  { name: 'picture', component: 'picture', rest: 40, length: 90,
    noInk: true, props: { source: 'scene', push: 1.1 } },
];

export const WINDOW = 130;
