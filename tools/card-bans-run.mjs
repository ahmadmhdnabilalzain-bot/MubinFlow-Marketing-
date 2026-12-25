// The live run of the card gates (LEDGER 4tb, 4kg): the business cards
// of the logo order's fixture client (Zaytoon Cafe, made up) are made by
// the real generator, judged by every card gate, and both faces of both
// languages are rendered as PDF and PNG into a folder to look at.
//   node --import tsx tools/card-bans-run.mjs <out-dir> [--records-only]
// `--records-only` runs the gates and writes no PDF or PNG (LEDGER 4dd).
// The digital card pages and signatures are judged the same run.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { cardBansGate, surfaceBansGate, SURFACE_GATES } from
  './lib/card-bans.mjs';
import { plantFires } from './lib/card-ban-plants.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { fitIdentity } from './lib/logo-kit.mjs';
import { drawnSample } from './lib/lettering-sample.mjs';
import { LIB } from './lib/logo-lib.mjs';

const only = process.argv.includes('--records-only');
const out = path.resolve(process.argv[2] ?? 'card-run');
if (!only) fs.mkdirSync(out, { recursive: true });
const KIT = await import('../packages/business-kit/src/index.ts');
const PR = await import('../packages/business-kit/src/print.ts');
const QP = await import('../packages/business-kit/src/kit-print.ts');
const { createCanvas } = createRequire(new URL(
  '../packages/logo-library/package.json', import.meta.url))(
  '@napi-rs/canvas');

// the cafe is a shop, so its street address may show (ban 43); the
// signature carries a hosted logo, as a real client's would
const sheet = KIT.parseSheet({ ...cafeSheet(),
  logoUrl: 'https://zaytoon-cafe-dubai.com/logo.png' });
const route = { mark: 'flourish', palette: { ground: '#f8edd3',
  ink: '#3a2f14', primary: '#566421', secondary: '#c5c885',
  accent: '#8b3a2b' } };
const identity = fitIdentity(drawnSample(route, cafeSheet()), sheet);
const views = { en: KIT.viewOf(sheet, 'en'), ar: KIT.viewOf(sheet, 'ar') };

/** A page's filled outlines drawn at `k` px per mm (y down). */
function png(piece, k) {
  const [w, h] = piece.trim, c = createCanvas(w * k, h * k);
  const g = c.getContext('2d'), s = k * 25.4 / 72;
  g.scale(s, s);
  for (const it of piece.page.items) {
    g.beginPath();
    for (const m of it.cmds) {
      if (m.t === 'M') g.moveTo(m.x, m.y);
      else if (m.t === 'L') g.lineTo(m.x, m.y);
      else if (m.t === 'C') g.bezierCurveTo(m.x1, m.y1, m.x2, m.y2, m.x, m.y);
      else if (m.t === 'Q') g.quadraticCurveTo(m.x1, m.y1, m.x, m.y);
      else g.closePath();
    }
    g.fillStyle = it.hex; g.fill();
  }
  return c.toBuffer('image/png');
}

const say = console.log;
say(`CARD RUN, Zaytoon Cafe (fixture), mark ${route.mark}`);
const results = [];
for (const [front, back] of [['en', 'ar'], ['ar', 'en']]) {
  const plan = QP.cardQr(views[front]);
  const recs = QP.cardRecs(identity, views[front], views[back], plan);
  const g = cardBansGate(recs);
  say(`\n== ${front} front, ${back} back: QR ${plan?.sideMm} mm`);
  for (const [name, gate] of Object.entries(g.byGate)) {
    say(`  gate ${name}: ${gate.length ? '' : 'pass'}`);
    for (const f of gate) say(`    ${f}`);
  }
  results.push(g.faults.length);
  if (only) continue;
  const faces = [['front', views[front], {}], ['back', views[back],
    plan ? { qr: plan.qr, qrSideMm: plan.sideMm } : {}]];
  for (const [face, v, o] of faces) {
    const pc = PR.cardFace(identity, v, 0, { ...o, face });
    const base = `card-${v.lang}-${face}`;
    fs.writeFileSync(path.join(out, `${base}.pdf`),
      PR.printPdf(pc, base).rgb);
    fs.writeFileSync(path.join(out, `${base}.png`), png(pc, 12));
  }
}
say(`\nfaults in all: ${results.join(' + ')}; ${only ? 'no files written'
  : `files in ${out}`}`);

say('\nPLANTED faults in the real records of the same card');
const code = (f) => /ban-\d+ [\w-]+/.exec(f)[0];
const plants = {
  'name set at 20 pt': (c) => { c.front.lines[0].sizePt = 20; },
  'a foot band drawn': (c) => c.front.boxes.push({ role: 'band', xMm: 0,
    yMm: 53.8, wMm: 85, hMm: 1.2 }),
  'QR 20 mm': (c) => { c.back.boxes[1].wMm = 20; c.back.boxes[1].hMm = 20; },
  'https:// on the web line': (c) => { c.front.lines.at(-1).text =
    `https://${c.front.lines.at(-1).text}`; },
  'a gmail address': (c) => { c.front.lines[3].text = 'salma@gmail.com'; },
  'Arabic details set smaller': (c) => c.back.lines.forEach((l) => {
    if (l.role === 'detail') l.sizePt = 7; }),
  'a third colour': (c) => { c.front.lines[1].hex = '#c0392b'; },
};
for (const [name, edit] of Object.entries(plants)) {
  const c = structuredClone(QP.cardRecs(identity, views.en, views.ar,
    QP.cardQr(views.en))[0]);
  edit(c);
  const f = cardBansGate([c]).faults;
  say(`  ${name}: ${[...new Set(f.map((x) => code(x)))].join(', ')}`);
}

// the digital card pages and the email signatures (ruling 1)
const recs = KIT.surfaceRecords(identity, sheet);
const sg = surfaceBansGate(recs, !!sheet.store);
say('\nSURFACES, Zaytoon Cafe: every card page and signature, en and ar');
for (const [name, gate] of Object.entries(sg.byGate)) {
  say(`  gate ${name}: ${gate.length ? '' : 'pass'}`);
  for (const f of gate) say(`    ${f}`);
}
say(`  address without a store: ${[...new Set(surfaceBansGate(recs, false)
  .faults.map(code))].join(', ')}`);
say(`faults in all: ${sg.faults.length}`);
let missed = 0;
for (const key of ['digital', 'signature']) {
  const items = [...SURFACE_GATES[key].page].map((n) => [n, {}]);
  items.push(...SURFACE_GATES[key].pair.filter((n) => !(key === 'signature'
    && n === 69)).map((n) => [n, { pair: true }]));
  const bad = items.filter(([n, o]) => !plantFires(key, recs, n, o));
  missed += bad.length;
  say(`PLANTED faults in the real ${key} records: ${items.length - bad.length}`
    + ` of ${items.length} fire${bad.length ? `; MISSED ${bad.map((b) =>
      b[0]).join(', ')}` : ''}`);
}
if (missed || results.some(Boolean) || sg.faults.length) process.exitCode = 1;
void LIB;
