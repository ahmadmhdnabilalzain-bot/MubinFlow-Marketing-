// The live run of the card gates (LEDGER 4tb, 4kg): the business cards
// of the logo order's fixture client (Zaytoon Cafe, made up) are made by
// the real generator, judged by every card gate, and both faces of both
// languages are rendered as PDF and PNG into a folder to look at.
//   node --import tsx tools/card-bans-run.mjs <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { cardBansGate } from './lib/card-bans.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { fitIdentity } from './lib/logo-kit.mjs';
import { LIB } from './lib/logo-lib.mjs';

const out = path.resolve(process.argv[2] ?? 'card-run');
fs.mkdirSync(out, { recursive: true });
const KIT = await import('../packages/business-kit/src/index.ts');
const PR = await import('../packages/business-kit/src/print.ts');
const QP = await import('../packages/business-kit/src/kit-print.ts');
const { createCanvas } = createRequire(new URL(
  '../packages/logo-library/package.json', import.meta.url))(
  '@napi-rs/canvas');

const sheet = KIT.parseSheet(cafeSheet());
const route = { mark: 'flourish', palette: { ground: '#f8edd3',
  ink: '#3a2f14', primary: '#566421', secondary: '#c5c885',
  accent: '#8b3a2b' } };
const identity = fitIdentity(route, sheet);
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
say(`\nfaults in all: ${results.join(' + ')}; files in ${out}`);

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
void LIB;
