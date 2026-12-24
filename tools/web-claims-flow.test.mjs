// Through the real build maker (stand-in model answers, no paid call): a
// client who filed nothing gets a page without the claim blocks; a
// made-up quotation or result is refused and told to the maker; the next
// answer, without it, is kept.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makersFor } from './lib/website-makers.mjs';
import { clearPage, config as loopOf, stepAsk,
} from './lib/gen-loop-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'claims-'));
const put = (n, v) => { const f = path.join(dir, n);
  fs.writeFileSync(f, JSON.stringify(v)); return f; };
const concept = put('concept.json', { body: { landingConcepts: [{ id: 'c1',
  centralIdea: 'one idea', palette: ['112233'], layout: ['hero'],
  heroTreatment: 'plain', lookAndFeel: 'calm' }] } });
const order = { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept'], picks: [], spend: { cap: 3 }, orderId: 'o1',
  payments: [{ order: 'o1', paid: true }],
  records: [{ artifact: 'council-record' }, { artifact: 'concept-preview' },
    { artifact: 'website-concept', files: [concept] }] };

const TEXT = 'Marsa Clinic is a family clinic in Dubai that serves people '
  + 'across the city. The team listens first, explains the choices in plain '
  + 'words and books the next visit before the patient leaves the desk.';
const page = (extra) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<title>Marsa Clinic</title></head><body><header>Marsa</header><main>'
  + `<h1>Clear care</h1><p>${TEXT}</p>${extra}`
  + `${'<p>x</p>'.repeat(400)}</main></body></html>`;
const BLOCK = '<div data-mf-block="testimonials"><h2>Said</h2><figure>'
  + '<blockquote><p>Best clinic ever.</p></blockquote><figcaption><cite>Sam'
  + '</cite></figcaption></figure></div>';

async function build(pages) {
  const file = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const asks = [];
  const ask = async (r) => { asks.push(r.task);
    return { text: pages[Math.min(asks.length, pages.length) - 1],
      costUsd: 0, model: 'claude-sonnet-5-5' }; };
  const make = makersFor({ live: true, ask: stepAsk(ask), loop: loopOf(false),
    clip: async () => [], qa: async () => [],
    eye: clearPage, harden: false })[
    'website-build'];
  const r = await make({ order: JSON.parse(fs.readFileSync(file, 'utf8')),
    file, jobNumber: 'run' });
  const out = path.join(path.dirname(file), 'build', 'index.html');
  const html = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  const told = /Your page was refused: ([^\n]{0,220})/.exec(asks[1] ?? '');
  return { kept: Boolean(r.records), answers: asks.length, told: told?.[1],
    onPage: /Best clinic|They changed|40% more/.test(html),
    informed: /No testimonial is on file/.test(asks[0]) };
}

test('nothing filed: the page is built without the block', async () => {
  const got = await build([page(BLOCK)]);
  assert.deepEqual([got.kept, got.answers, got.onPage, got.informed],
    [true, 1, false, true]);
});

test('a made-up quotation or result is told, and the clean page is kept',
  async () => {
    const lines = ['<p>"They changed our lives" \u2014 Huda, mother</p>',
      '<p>Get 40% more visits.</p>'];
    for (const [i, why] of [[0, /not a testimonial on file/],
      [1, /result claimed/]]) {
      const got = await build([page(lines[i]), page('')]);
      assert.deepEqual([got.kept, got.answers, got.onPage], [true, 2, false]);
      assert.match(got.told, why);
    }
  });
