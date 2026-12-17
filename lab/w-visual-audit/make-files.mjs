// Builds the file outputs of the packages for made-up businesses into
// <work-dir>: brand kit, business kit, every form, emails, run page.
// Usage: node --import tsx lab/w-visual-audit/make-files.mjs <work-dir>
//   [<demo-run-folder>]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';

const work = path.resolve(process.argv[2]);
const run = process.argv[3];
const P = path.resolve('packages') + '/';
const bk = await import(P + 'brand-kit/src/index.ts');
const biz = await import(P + 'business-kit/src/index.ts');
const em = await import(P + 'email-build/src/index.ts');
const { sidra } = await import(P + 'brand-kit/tests/brands.ts');
const fx = await import(P + 'business-kit/tests/fixtures.ts');
const { DATA } = await import(P + 'business-kit/tests/forms-data.ts');

const full = await bk.buildKitFull(sidra);
bk.writeKit(full, path.join(work, 'brand-kit'));

const kit = await biz.buildBusinessKit({ identity: fx.identity,
  sheet: fx.rawSheet });
biz.writeBusinessKit(kit, path.join(work, 'business-kit'));

mkdirSync(path.join(work, 'forms'), { recursive: true });
for (const kind of biz.FORM_KINDS) {
  for (const lang of ['en', 'ar']) {
    const pdf = await biz.renderForm({ identity: fx.identity,
      sheet: biz.parseSheet(fx.rawSheet), lang, data: DATA[kind][lang] });
    writeFileSync(path.join(work, 'forms', `${kind}-${lang}.pdf`), pdf);
  }
}

mkdirSync(path.join(work, 'email'), { recursive: true });
const logo = readFileSync(path.join(work,
  'brand-kit/social/sidra-linkedin-cover-1584x396-light.png'));
const dataUri = 'data:image/png;base64,' + logo.toString('base64');
const src = 'https://example.com/hero.png'; // swapped for the picture
const specs = {
  en: { lang: 'en', subject: 'Your table is ready',
    preheader: 'See you soon', blocks: [
      { type: 'heading', text: 'Welcome back', level: 'h1' },
      { type: 'text', text: 'Autumn tea is on the menu.' },
      { type: 'image', src, alt: 'A teapot', width: 560 },
      { type: 'button', text: 'Book a table',
        url: 'https://example.com/b' },
      { type: 'columns', columns: [
        [{ type: 'text', text: 'Open daily' }],
        [{ type: 'text', text: 'Dubai' }]] },
      { type: 'footer', text: 'Sidra Tea House, Dubai',
        unsubscribe: '{{unsubscribe_url}}' }] },
  ar: { lang: 'ar', subject: 'طاولتك جاهزة', blocks: [
    { type: 'heading', text: 'أهلاً بعودتك' },
    { type: 'text', text: 'شاي الخريف على القائمة.', align: 'start' },
    { type: 'button', text: 'احجز طاولة', url: 'https://example.com/b' },
    { type: 'footer', text: 'بيت شاي سدرة، دبي',
      unsubscribe: '{{unsubscribe_url}}' }] },
};
for (const [l, s] of Object.entries(specs)) {
  writeFileSync(path.join(work, 'email', `email-${l}.html`),
    em.renderEmail(s, sidra).html.replaceAll(src, dataUri));
}

if (run) {
  const { buildPage } = await import(P + 'pilot/src/index.ts');
  console.log(JSON.stringify(await buildPage(run)));
}
console.log('made', work);
