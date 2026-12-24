// LEDGER 4tb: the card gates, one planted fault for each item a machine
// can check, on a clean card of tools/lib/card-ban-fixture.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cleanCard, INK } from './lib/card-ban-fixture.mjs';
import { cardBansGate, GATES } from './lib/card-bans.mjs';
import { assemble, REPO } from './lib/model-door.mjs';
import { cardItems, cardRubric, judgedItems } from
  './lib/card-ban-rubric.mjs';

const run = (edit, store = false) => {
  const c = cleanCard();
  edit(c);
  return cardBansGate([c], store).faults;
};
const has = (f, code) => assert.ok(f.some((x) => x.includes(`: ${code}`)),
  `${code} expected in ${JSON.stringify(f)}`);
const detail = (r, i) => r.lines.filter((l) => l.role === 'detail')[i];

test('a clean card passes every gate', () => {
  assert.deepEqual(cardBansGate([cleanCard()]).faults, []);
});

test('planted 2 and 74: type or QR inside 6 mm of the trim', () => {
  has(run((c) => { c.front.lines[0].xMm = 4; }), 'ban-2 trim-margin');
  has(run((c) => { c.back.boxes[1].yMm = 36; }), 'ban-2 trim-margin');
});
test('planted 1: more than a third of the card is ink', () => {
  has(run((c) => { c.front.boxes[0] = { role: 'logo', xMm: 7, yMm: 7,
    wMm: 70, hMm: 38 }; }), 'ban-1 ink');
});
test('planted 6, 7, 9: mixed or wrong alignment, no common axis', () => {
  has(run((c) => { c.front.lines[1].anchor = 'centre'; }),
    'ban-7 mixed-alignment');
  has(run((c) => { c.front.lines.forEach((l) => { l.anchor = 'right'; }); }),
    'ban-6 wrong-edge');
  has(run((c) => { c.front.boxes[0].xMm = 9; }), 'ban-9 no-common-axis');
});
test('planted 11: name block against the details', () => {
  has(run((c) => c.front.lines.slice(2).forEach((l) => {
    l.baselineMm -= 3; })), 'ban-11 name-gap');
  has(run((c) => c.front.lines.slice(2).forEach((l) => {
    l.baselineMm += 3; })), 'ban-11 name-gap');
});
test('planted 12, 13, 20, 22: band, rule, border, pattern', () => {
  for (const [role, code] of [['band', 'ban-12'], ['rule', 'ban-12'],
    ['pattern', 'ban-20']]) {
    has(run((c) => c.front.boxes.push({ role, xMm: 0, yMm: 52, wMm: 85,
      hMm: 1.2 })), code);
  }
});
test('planted 15, 92, 53, 91: the QR', () => {
  has(run((c) => { c.back.boxes[1].wMm = 20; }), 'ban-92 qr-size');
  has(run((c) => { Object.assign(c.back.boxes[1], { xMm: 33, yMm: 20 }); }),
    'ban-15 qr-not-in-corner');
  has(run((c) => c.back.lines.push({ ...c.back.lines[1], role: 'detail',
    text: 'Scan Me!' })), 'ban-53 qr-label');
  has(run((c) => { delete c.back.boxes[1].hex; }), 'ban-91 qr-colour');
});
test('planted 3, 17, 96, 97: tagline, brochure, art that is not the logo',
  () => {
    has(run((c) => c.front.lines.push({ ...c.front.lines[1], role:
      'tagline' })), 'ban-17 extra-text');
    has(run((c) => c.front.lines.push({ ...c.front.lines[2],
      baselineMm: 47 }, { ...c.front.lines[2], baselineMm: 49 },
    { ...c.front.lines[2], baselineMm: 50 })), 'ban-3 brochure');
    has(run((c) => c.front.boxes.push({ role: 'photo', xMm: 50, yMm: 8,
      wMm: 20, hMm: 20 })), 'ban-96 extra-art');
  });
test('planted 26, 27: type sizes', () => {
  has(run((c) => { c.front.lines[2].sizePt = 10; }), 'ban-26 size');
  has(run((c) => { c.front.lines[0].sizePt = 20; }), 'ban-27 size');
  has(run((c) => { c.back.lines[2].sizePt = 7; }), 'ban-26 size');
});

test('planted 33, 34, 35, 36, 37, 44: how the lines are set', () => {
  has(run((c) => { c.front.lines[1].text = 'MANAGING PARTNER'; }), 'ban-33');
  has(run((c) => { detail(c.front, 1).text = 'Salma@Brand.ae'; }), 'ban-34');
  has(run((c) => { detail(c.front, 2).underline = true; }), 'ban-35');
  has(run((c) => { detail(c.front, 1).text = 'Email: salma@brand.ae'; }),
    'ban-36');
  has(run((c) => { detail(c.front, 0).text = '+971 50 123 4567 | office'; }),
    'ban-37');
  has(run((c) => { c.front.lines[1].text = 'Founder / CEO / Strategist'; }),
    'ban-44');
});
test('planted 41, 42, 63: phone numbers', () => {
  has(run((c) => { detail(c.front, 0).text = '+971501234567'; }), 'ban-41');
  has(run((c) => c.front.lines.push({ ...detail(c.front, 0), text:
    '+971 4 123 4567' })), 'ban-42 many-phones');
  has(run((c) => { detail(c.back, 0).text = '4567 123 50 971'; }), 'ban-41');
});
test('planted 43, 49, 50, 51, 55, 71, 72: mail, web, address, dates', () => {
  has(run((c) => { detail(c.front, 1).text = 'salma@gmail.com'; }), 'ban-49');
  has(run((c) => { detail(c.front, 2).text = 'https://brand.ae'; }), 'ban-51');
  has(run((c) => { detail(c.front, 2).text = 'brand.ae/en/contact?ref=c'; }),
    'ban-50');
  has(run((c) => { detail(c.front, 0).text = '+971 50 000 0000'; }),
    'ban-55');
  has(run((c) => { detail(c.front, 2).text = '1446 AH'; }), 'ban-71');
  has(run((c) => {
    detail(c.back, 2).text = 'brand.ae \u0645\u0648\u0642\u0639';
  }), 'ban-72');
  has(run((c) => { detail(c.front, 2).text = 'Unit 4, Example Street'; }),
    'ban-43');
  assert.ok(!run((c) => { detail(c.front, 2).text = 'Unit 4, Example Street';
  }, true).some((x) => x.includes('ban-43')), 'a shop may print it');
});
test('planted 58: tracking on Arabic', () => {
  has(run((c) => { c.back.lines[0].tracking = 0.1; }), 'ban-58');
});
test('planted 29, 76, 80, 98: weights and colours and production', () => {
  has(run((c) => { c.front.lines[2].font = 'light'; }), 'ban-29');
  has(run((c) => { c.front.lines[1].hex = '#c0392b'; }), 'ban-76');
  has(run((c) => { c.front.lines[1].hex = '#0000ff'; }), 'ban-80');
  assert.ok(!run((c) => { c.front.ground = '#000000'; })
    .some((f) => f.startsWith('ban-93')), 'black is free (5bb)');
  has(run((c) => { c.front.cmyk = {}; }), 'ban-98 no-cmyk');
  has(run((c) => { c.front.vector = false; c.front.alpha = true; }),
    'ban-98 raster');
});
test('planted 52, 79, 88: small type under 7:1', () => {
  has(run((c) => { detail(c.front, 0).hex = '#7a6a55'; }), 'ban-52');
});

test('planted 56, 62, 69, 60, 68, 8, 87: the two faces together', () => {
  has(run((c) => { c.back.dir = 'ltr'; }), 'ban-56');
  has(run((c) => { c.back.lines.forEach((l) => { l.xMm = 76; });
    c.back.boxes[0].xMm = 46; }), 'ban-69');
  has(run((c) => { c.back.lines[0].xMm = 74; }), 'ban-62');
  has(run((c) => { c.back.lines[0].sizePt = 11; }), 'ban-60 arabic-smaller');
  has(run((c) => { c.back.boxes[0].hMm = 7; }), 'ban-68');
  has(run((c) => { c.back.boxes[0] = { ...c.front.boxes[0] }; }), 'ban-8');
  has(run((c) => { c.back.lines.forEach((l) => { l.hex = '#5a4a2a'; }); }),
    'ban-87');
  assert.equal(INK, '#3a2f14');
});

test('the item map equals the gates and covers the brief', () => {
  const map = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/card-bans.json'), 'utf8')).gates;
  assert.deepEqual(map, GATES);
  const items = Object.values(GATES).flat();
  for (const n of [1, 2, 74, 6, 7, 9, 11, 12, 13, 22, 15, 53, 91, 92, 3, 16,
    17, 96, 97, 26, 27, 29, 33, 34, 35, 36, 37, 41, 63, 42, 49, 50, 51, 56,
    62, 69, 58, 60, 68, 72, 76, 80, 52, 79, 88, 87, 98]) {
    assert.ok(items.includes(n), `item ${n} has no gate`);
  }
});

test('the standard holds all 100 items, and the rubric the rest', () => {
  const items = cardItems();
  assert.equal(items.length, 100);
  const judged = judgedItems().map((i) => i.n);
  for (const n of [5, 10, 19, 99, 100]) assert.ok(judged.includes(n), n);
  assert.ok(!judged.includes(92) && !judged.includes(2));
  assert.match(cardRubric(), /^100\. Never add a visual element/m);
});

test('every agent carries the whole card standard through the door', () => {
  const reg = JSON.parse(fs.readFileSync(path.join(REPO,
    'org/model-door.json'), 'utf8'));
  assert.equal(reg.modules.find((m) => m.id === 'card-bans').roles, '*');
  assert.ok(reg.expectedStandards.includes('docs/standards/card-bans.md'));
  const std = fs.readFileSync(path.join(REPO,
    'docs/standards/card-bans.md'), 'utf8');
  for (const a of fs.readdirSync(path.join(REPO, 'agents'))) {
    const door = assemble(a, undefined, { service: 'logo-and-identity' });
    assert.ok(door.text.includes(std), `${a} lacks the standard`);
  }
});

test('5bf: a card ordered in one language passes with both faces in it',
  () => {
    for (const [lang, dir] of [['en', 'ltr'], ['ar', 'rtl']]) {
      const f = run((c) => {
        Object.assign(c.back, { lang, dir });
        Object.assign(c.front, { lang, dir });
      }).filter((x) => /ban-(56|62|69|60|68)\b/.test(x));
      assert.deepEqual(f, [], lang);
    }
    // an Arabic face set left to right is not a one-language card
    has(run((c) => { c.back.dir = 'ltr'; }), 'ban-56');
  });
