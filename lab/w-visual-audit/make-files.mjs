// Builds the file outputs of the packages for made-up businesses into
// <work-dir>: brand kit, business kit, every form, run page.
// Usage: node --import tsx lab/w-visual-audit/make-files.mjs <work-dir>
//   [<demo-run-folder>]
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const work = path.resolve(process.argv[2]);
const run = process.argv[3];
const P = path.resolve('packages') + '/';
const bk = await import(P + 'brand-kit/src/index.ts');
const biz = await import(P + 'business-kit/src/index.ts');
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

if (run) {
  const { buildPage } = await import(P + 'pilot/src/index.ts');
  console.log(JSON.stringify(await buildPage(run)));
}
console.log('made', work);
