// Renders the premium sample emails (campaign EN and AR, client
// report EN and AR) for a made-up tea house. Checks run on the real
// https version; the lab copy swaps pictures for data URIs so a
// browser shows them offline.
//   node --import tsx lab/w-motion-email-visual/make-emails.mjs <out>
import { mkdirSync, writeFileSync, readFileSync, existsSync }
  from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const P = path.resolve('packages') + '/';
const KIT = process.env.KIT; // a written brand kit folder (see README)
const em = await import(P + 'email-build/src/index.ts');
const { sidra } = await import(P + 'brand-kit/tests/brands.ts');
mkdirSync(out, { recursive: true });

const PIC = 'lab/w-motion-email-visual/pics/';
const uri = (file, w) => {
  const small = path.join(out, `s${w}-` + path.basename(file));
  if (!existsSync(small)) execFileSync('ffmpeg', ['-y', '-i', file,
    '-vf', `scale=${w}:-2`, '-q:v', '4', small], { stdio: 'ignore' });
  const mime = file.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${mime};base64,` + readFileSync(small)
    .toString('base64');
};
const U = (n) => `https://img.example.ae/${n}`;
const files = {
  [U('tea-hero.jpg')]: [PIC + 'tea-hero.jpg', 1200],
  [U('tea-pastry.jpg')]: [PIC + 'tea-pastry.jpg', 480],
  [U('tea-room.jpg')]: [PIC + 'tea-room.jpg', 480],
  [U('logo.png')]: [`${KIT}/png/sidra-horizontal-colour-512.png`, 512],
  [U('logo-dark.png')]: [`${KIT}/png/sidra-horizontal-reversed-512.png`,
    512],
  [U('logo-ar.png')]: [`${KIT}/png/sidra-arabic-colour-512.png`, 512],
  [U('logo-ar-dark.png')]: [`${KIT}/png/sidra-arabic-reversed-512.png`,
    512],
};
const swap = (html) => Object.entries(files).reduce((h, [k, [f, w]]) =>
  h.replaceAll(k, uri(f, w)), html);

const foot = { en: { type: 'footer', brand: 'Sidra Tea House',
  text: 'Jumeirah Beach Road, Dubai. You get this because you booked '
    + 'with us.', links: [{ text: 'Menu', url: 'https://example.ae/menu' },
    { text: 'Directions', url: 'https://example.ae/map' },
    { text: 'Instagram', url: 'https://example.ae/ig' }],
  unsubscribe: '{{unsubscribe_url}}' },
ar: { type: 'footer', brand: 'بيت سدرة للشاي',
  text: 'شارع الجميرا، دبي. وصلتك هذه الرسالة لأنك حجزت عندنا.',
  links: [{ text: 'القائمة', url: 'https://example.ae/menu' },
    { text: 'الاتجاهات', url: 'https://example.ae/map' },
    { text: 'إنستغرام', url: 'https://example.ae/ig' }],
  unsubscribe: '{{unsubscribe_url}}' } };

const specs = {
  'campaign-en': { lang: 'en', subject: 'Autumn tea is on the menu',
    preheader: 'Fourteen teas, new date pastries, a table by the window.',
    blocks: [
      { type: 'header', brand: 'Sidra Tea House', logo: U('logo.png'),
        logoDark: U('logo-dark.png'), link: { text: 'View online',
          url: 'https://example.ae/view' } },
      { type: 'hero', image: U('tea-hero.jpg'), imageHeight: 402, alt: 'Tea poured from a '
        + 'brass pot into a glass beside fresh dates and mint',
        eyebrow: 'The autumn menu',
        headline: 'Slow tea, golden hour.',
        text: 'Fourteen single-estate teas, poured at your table and '
          + 'matched with pastries baked each morning.',
        button: { text: 'Book a table', url: 'https://example.ae/book' } },
      { type: 'stats', items: [
        { value: '14', label: 'teas on the menu' },
        { value: '3', label: 'new date pastries' },
        { value: '8am', label: 'doors open daily' }] },
      { type: 'feature', image: U('tea-pastry.jpg'), imageHeight: 298,
        alt: 'Date and '
        + 'pistachio pastries beside a glass of tea', eyebrow: 'New',
        title: 'Date and pistachio, baked each morning',
        text: 'Soft, not sweet. Best with the Ceylon, still warm from '
          + 'the oven before ten.',
        link: { text: 'See the pastry list',
          url: 'https://example.ae/menu' } },
      { type: 'feature', image: U('tea-room.jpg'), imageHeight: 298,
        alt: 'The tea room '
        + 'at golden hour with arched windows', flip: true,
        eyebrow: 'The room', title: 'A table by the arched windows',
        text: 'Ask for the window seats when you book. They fill first '
          + 'on Friday afternoons.',
        link: { text: 'Reserve a seat', url: 'https://example.ae/book' } },
      { type: 'quote', text: 'The only tea room I will cross the city '
        + 'for.', by: 'Guest note, September' },
      foot.en] },
  'campaign-ar': { lang: 'ar', subject: 'شاي الخريف على القائمة',
    preheader: 'أربعة عشر نوعاً من الشاي ومعجنات التمر الجديدة.',
    blocks: [
      { type: 'header', brand: 'بيت سدرة للشاي', logo: U('logo-ar.png'),
        logoDark: U('logo-ar-dark.png'), link: { text: 'عرض في المتصفح',
          url: 'https://example.ae/view' } },
      { type: 'hero', image: U('tea-hero.jpg'), imageHeight: 402, alt: 'شاي يُسكب من '
        + 'إبريق نحاسي في كأس بجانب التمر والنعناع',
        eyebrow: 'قائمة الخريف', headline: 'شاي هادئ، ساعة ذهبية.',
        text: 'أربعة عشر نوعاً من الشاي الفاخر نقدّمها على طاولتك '
          + 'مع معجنات نخبزها كل صباح.',
        button: { text: 'احجز طاولة', url: 'https://example.ae/book' } },
      { type: 'stats', items: [
        { value: '١٤', label: 'نوعاً على القائمة' },
        { value: '٣', label: 'معجنات تمر جديدة' },
        { value: '٨ ص', label: 'نفتح كل يوم' }] },
      { type: 'feature', image: U('tea-pastry.jpg'), imageHeight: 298,
        alt: 'معجنات '
        + 'التمر والفستق بجانب كأس شاي', eyebrow: 'جديد',
        title: 'تمر وفستق، تُخبز كل صباح',
        text: 'طرية وليست حلوة جداً. الأفضل مع شاي سيلان وهي دافئة '
          + 'قبل العاشرة.', link: { text: 'قائمة المعجنات',
          url: 'https://example.ae/menu' } },
      { type: 'feature', image: U('tea-room.jpg'), imageHeight: 298,
        alt: 'قاعة الشاي '
        + 'وقت الغروب بنوافذها المقوّسة', flip: true,
        eyebrow: 'المكان', title: 'طاولة عند النوافذ المقوّسة',
        text: 'اطلب مقاعد النافذة عند الحجز، فهي تُحجز أولاً بعد '
          + 'ظهر الجمعة.', link: { text: 'احجز مقعداً',
          url: 'https://example.ae/book' } },
      { type: 'quote', text: 'المكان الوحيد الذي أقطع المدينة من أجله '
        + 'لشرب الشاي.', by: 'ملاحظة ضيف، سبتمبر' },
      foot.ar] },
};
const ok = {};
for (const [name, spec] of Object.entries(specs)) {
  const r = em.renderEmail(spec, sidra);
  const bad = em.failures(em.checkEmail(r));
  ok[name] = { bytes: r.html.length, failures: bad.map((b) => b.id) };
  writeFileSync(path.join(out, name + '.html'), swap(r.html));
  writeFileSync(path.join(out, name + '.txt'), r.text);
}
console.log(JSON.stringify(ok, null, 1));
