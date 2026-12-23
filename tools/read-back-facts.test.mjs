// A shorter read-back page must not lose a signed fact: each planted
// omission is a fault, and the real order's last page was missing four.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  FACTS, ORDER_FACTS, aiWordFaults, crmErpFaults, missingFacts,
  requiredFacts,
} from './lib/read-back-facts.mjs';

const intake = JSON.parse(fs.readFileSync(new URL(
  '../lab/w-site-mubinflow/intake/signed-intake.json', import.meta.url),
'utf8'));
const text = JSON.stringify({ brief: intake.brief,
  d: intake.deliverables.list });
const req = requiredFacts(text);

const EN = 'MubinFlow, by QuotesDone Technologies, Dubai. Pages: Home, '
  + 'Insurance Brokers, About, Contact, Privacy, Terms; English and Arabic, '
  + 'full RTL; email form only. Privacy and Terms carried over unchanged. '
  + 'We write all copy and make all pictures; no placeholders. Official '
  + 'logos; fonts are ours; never pure white. Footer: DET Dubai Trader '
  + 'Licence No. 1633275; no TRN. No fixed launch date.\n1. a\n2. b';
const AR = 'MubinFlow من QuotesDone Technologies. الصفحات: الرئيسية، من نحن، '
  + 'الخصوصية، الشروط؛ اتجاه من اليمين إلى اليسار؛ نموذج بريد. تنقل '
  + 'الخصوصية والشروط. نكتب كل النصوص ونصنع كل الصور. شعار رسمي؛ الخطوط '
  + 'منا؛ لا أبيض خالصاً. التذييل: رخصة DET رقم 1633275 دون TRN. لا موعد '
  + 'إطلاق.\nالتعديل 1\nالتعديل 2';

test('the real brief carries the facts the lead named', () => {
  const ids = req.map((f) => f.id);
  for (const id of ['maker', 'licence-line', 'privacy-terms-carried',
    'copy-and-pictures-ours', 'official-logos']) assert.ok(ids.includes(id));
});

test('a full page loses nothing', () => {
  assert.deepEqual(missingFacts({ en: EN, ar: AR }, req, 2), []);
});

test('planted: each dropped fact is a fault', () => {
  const cuts = [['Privacy and Terms carried over unchanged. ', 'privacy-terms'
    + '-carried'], ['We write all copy and make all pictures; no '
    + 'placeholders. ', 'copy-and-pictures-ours'], ['Official logos; ',
    'official-logos'], ['DET Dubai Trader ', 'licence-line']];
  for (const [cut, id] of cuts) {
    const bad = missingFacts({ en: EN.replace(cut, ''), ar: AR }, req, 2);
    assert.ok(bad.some((b) => b.includes(id)), `${id}: ${bad.join()}`);
  }
});

test('planted: a dropped amendment and an English button in Arabic', () => {
  assert.ok(missingFacts({ en: EN.replace('\n2. b', ''), ar: AR }, req, 2)
    .some((b) => /amendment 2/.test(b)));
  assert.ok(missingFacts({ en: EN, ar: `${AR} زر Start` }, req, 2)
    .some((b) => /button in English/.test(b)));
});

test('every fact has both pages', () => {
  for (const f of FACTS) {
    assert.equal(typeof f.en, 'function');
    assert.equal(typeof f.ar, 'function');
  }
});

test('planted: Arabic script on the English page is a fault', () => {
  const bad = missingFacts({ en: `${EN}\nButtons: ابدأ`, ar: AR }, req, 2);
  assert.ok(bad.some((b) => /Arabic script/.test(b)), bad.join());
  const quoted = missingFacts({ en: `${EN}\nOwner: "ابدأ"`, ar: AR }, req, 2);
  assert.deepEqual(quoted, []);
});

const AMEND = JSON.stringify([{ changes: [{ kind: 'page', name:
  'Products' }, { name: 'MubinFlow - Legal (product page)' }, { name:
  'All site copy is rewritten and upgraded by the copy agents, never '
  + 'carried over; Privacy and Terms keep their legal substance but are '
  + 're-edited' }] }]);
const SEVEN = 'Insurance Brokers, Projects Management, Legal, F&B, Event '
  + 'Management, Facilities Management, Factories';
const EN2 = `${EN.replace('Privacy and Terms carried over unchanged. ',
  'Privacy and Terms are re-edited, legal substance kept. ')}\nProducts: `
  + `${SEVEN}, each with its own detailed product page. All copy is `
  + 'rewritten and upgraded, never carried over.';
const AR2 = `${AR}\nالمنتجات: ${SEVEN}، لكل منها صفحة مفصلة. تُكتب كل `
  + 'النصوص من جديد ولا تُنقل. تحرير الخصوصية والشروط مع جوهرها.';

test('amendments 6 and 7 add the products, pages and upgrade facts', () => {
  const r = requiredFacts(text, AMEND);
  const ids = r.map((f) => f.id);
  for (const id of ['products-list', 'product-pages', 'copy-upgrade-rule',
    'privacy-terms-reedited']) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes('privacy-terms-carried'));
  assert.deepEqual(missingFacts({ en: EN2, ar: AR2 }, r, 2), []);
});

test('planted: the products list, pages and upgrade rule each missing', () => {
  const r = requiredFacts(text, AMEND);
  const cuts = [[', Factories', 'products-list'], ['each with its own '
    + 'detailed product page', 'product-pages'], ['All copy is rewritten '
    + 'and upgraded, never carried over.', 'copy-upgrade-rule']];
  for (const [cut, id] of cuts) {
    const bad = missingFacts({ en: EN2.replace(cut, ''), ar: AR2 }, r, 2);
    assert.ok(bad.some((b) => b.includes(id)), `${id}: ${bad.join()}`);
  }
  const noAr = missingFacts({ en: EN2, ar: AR2.replace('المنتجات:', 'x:') },
    r, 2);
  assert.ok(noAr.some((b) => /ar summary drops.*products-list/.test(b)));
  assert.equal(ORDER_FACTS.length, 5);
});

test('planted: a product called only CRM or ERP is refused (4tm)', () => {
  assert.equal(crmErpFaults('Sector-specific CRM and ERP systems.').length,
    1);
  assert.equal(crmErpFaults('Each goes beyond CRM and ERP.').length, 0);
  assert.equal(crmErpFaults('All-in-one systems for every sector.').length,
    0);
  const bad = missingFacts({ en: `${EN}\nWe sell CRM systems.`, ar: AR },
    [], 2);
  assert.ok(bad.some((b) => /only a CRM or ERP/.test(b)), bad.join());
});

test('the all-in-one fact is required once an amendment says so', () => {
  const r = requiredFacts(text, 'every product is an all-in-one system');
  assert.ok(r.some((f) => f.id === 'all-in-one'));
  const en = `${EN}\nAll-in-one: every part of a company's work, smart tools.`;
  const ar = `${AR}\nنظام متكامل ذكي.`;
  assert.ok(!missingFacts({ en, ar }, r.filter((f) => f.id
    === 'all-in-one'), 2).length);
  assert.ok(missingFacts({ en: EN, ar }, r.filter((f) => f.id
    === 'all-in-one'), 2).some((b) => /all-in-one/.test(b)));
});

test('planted: the word AI outside an integration is refused (4to)', () => {
  assert.equal(aiWordFaults('Our agency uses AI to write copy.').length, 1);
  assert.equal(aiWordFaults('Each product connects with AI tools.').length,
    0);
  assert.equal(aiWordFaults('Smart tools throughout.').length, 0);
  assert.equal(aiWordFaults('نستخدم الذكاء الاصطناعي في عملنا.', 'ar').length,
    0);
  assert.equal(aiWordFaults('نعمل بذكاء اصطناعي.', 'ar').length, 1);
  const bad = missingFacts({ en: `${EN}\nAI writes our pages.`, ar: AR },
    [], 2);
  assert.ok(bad.some((b) => /word AI/.test(b)), bad.join());
});
