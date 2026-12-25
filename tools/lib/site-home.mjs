// The picked concept's home sections: what the company is, one line for
// each product, and the closing that carries both actions. A product
// with a filed line carries that line word for word.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { seatRepaired } from './site-seat.mjs';
import { lineOf } from './site-filed.mjs';
import { resultFaults } from './site-claims.mjs';
import { arabicFirst, arabicGroup, arabicLineFaults }
  from './site-lines-arabic.mjs';
import { byCode, chosenOf, wants } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

const ASK = 'You write the home page sections: what the company is (a '
  + 'heading and one short paragraph), one sentence for each product in '
  + '`write`, and the heading of the closing section that asks the reader '
  + 'to act. Answer one JSON object {"heading","text","closing",'
  + '"products":[{"product","line"}]}.';

const EN = 'You write the home page sections of a UAE business website from '
  + 'the signed facts only: what the company is (a heading and one short '
  + 'paragraph), one sentence for each product in `write`, and the heading '
  + 'of the closing section that asks the reader to act. No figure or '
  + 'promise the facts do not hold, never "everything". Answer one JSON '
  + 'object {"heading","text","closing","products":[{"product","line"}]}.';

const KEYS = { heading: 1, text: 1, closing: 1 };
const fields = (a, write) => [['heading', a.heading],
  ['text', a.text], ['closing', a.closing],
  ...write.map((p) => [p, list(a.products)
    .find((x) => x.product === p)?.line])];

const englishFaults = (f, write) => (a) => fields(a, write).flatMap(
  ([id, text]) => {
    // the repair is taken by the answer's own key, so a fault names it
    const at = (fault) => ({ field: id in KEYS ? id : 'products', fault });
    if (!String(text ?? '').trim()) return [at(`${id}: is empty`)];
    return [...faultLines(copyFaults({ [id]: text }, f)),
    ...resultFaults(f, text).map((r) => r.fault)].map(at);
  });

/** The section as the document holds it; `ar` gives each line id's. */
function built(f, products, en, ar) {
  const line = (id, text) => byCode(f, text?.trim(), ar(id));
  return { about: { heading: line('about-heading', en.heading),
    text: line('about-text', en.text) },
  products: products.map((p, i) => ({ product: p.name, line: p.filed
    ? chosenOf(f, p.filed) : line(`line-${i + 1}`,
      en.products.find((x) => x.product === p.name)?.line) })),
  closing: { heading: line('closing', en.closing) } };
}

/** The line ids and texts of one home answer, in one order. */
const idLines = (a, products, key) => [['about-heading', a.heading],
  ['about-text', a.text], ['closing', a.closing],
  ...products.flatMap((p, i) => (p.filed ? [] : [[`line-${i + 1}`,
    list(a.products).find((x) => x.product === p.name)?.line]]))]
  .map(([id, text]) => ({ id, [key]: String(text ?? '').trim() }));

async function arabicHome(ctx, f, products, task) {
  const linesOf = (a) => idLines(a, products, 'ar');
  const { group } = await arabicFirst(ctx, f, { key: 'home',
    step: 'home-first-ar', system: ASK, task, linesOf,
    faults: (lines) => arabicLineFaults(f, lines)(lines) });
  return { group, build: (gated) => built(f, products, {
    heading: '', text: '', closing: '', products: [] }, (id) =>
    gated.find((g) => g.id === id).ar.trim()) };
}

export async function homeDraft(ctx, f) {
  if (!list(f.pages).some((p) => p.toLowerCase() === 'home')) {
    return undefined;
  }
  const products = list(f.products).map((p) =>
    ({ name: p.name, about: p.about, filed: lineOf(f, p.name) }));
  if (products.length === 0) return undefined;
  const write = products.filter((p) => !p.filed).map((p) => p.name);
  const task = JSON.stringify({ products: products
    .map((p) => ({ name: p.name, about: p.about })), write });
  if (!wants(f, 'en')) return arabicHome(ctx, f, products, task);
  const en = await seatRepaired(ctx, { role: 'copywriter', step: 'home-en',
    system: EN, facts: f, task },
  englishFaults(f, write));
  const sent = [['about-heading', en.heading], ['about-text', en.text],
    ['closing', en.closing], ...products.flatMap((p, i) => (p.filed ? []
      : [[`line-${i + 1}`, en.products.find((x) => x.product === p.name)
        .line]]))].map(([id, text]) => ({ id, en: text.trim() }));
  const group = wants(f, 'ar') ? await arabicGroup(ctx, f, { key: 'home',
    step: 'home-ar', sent }) : undefined;
  return { group, build: (gated = []) => built(f, products, en, (id) =>
    gated.find((g) => g.id === id)?.ar.trim()) };
}
