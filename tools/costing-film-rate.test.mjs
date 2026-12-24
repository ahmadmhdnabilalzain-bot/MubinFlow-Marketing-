// A film line in the costing pack must use a rate on the rate card
// (Happy Wan or Muse, a second): an old rate once priced a cinematic
// reel at USD 1 a second, five times the card.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'skills/costing-analyst');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(
  (e) => e.isDirectory() ? walk(path.join(d, e.name))
    : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const FILES = walk(DIR).map((f) => [path.relative(ROOT, f),
  fs.readFileSync(f, 'utf8').replace(/\s*\n\s*/g, ' ')]);

const card = fs.readFileSync(path.join(DIR, 'frameworks/rate-card.md'),
  'utf8').replace(/\s+/g, ' ');
const rates = (name) => [...card.matchAll(new RegExp(
  `${name}[^.]{0,120}?USD (\\d+\\.\\d+) a second`, 'g'))].map((m) => m[1]);
// Happy Wan 1080p, and the lower sizes the card names beside it.
const ALLOWED = new Set(['0.20', '0.05', '0.10',
  ...rates('Muse Video 2\\.0')]);

test('the rate card names Happy Wan 1080p and Muse', () => {
  assert.match(card, /Happy Wan, 1080p: USD 0\.20 a second/);
  assert.match(card, /Muse Video 2\.0: USD 0\.08 a second/);
  assert.ok(ALLOWED.has('0.08'));
});

test('a "generated, x rate" film line uses a card rate', () => {
  const bad = [];
  let seen = 0;
  for (const [f, t] of FILES) {
    for (const m of t.matchAll(/\d+ s generated,? x (\d+(?:\.\d+)?)/g)) {
      seen += 1;
      if (!ALLOWED.has(Number(m[1]).toFixed(2))) bad.push(`${f}: ${m[0]}`);
    }
  }
  assert.ok(seen > 0, 'no line was read');
  assert.deepEqual(bad, []);
});

test('a USD rate a second in the costing pack is on the card', () => {
  const bad = [];
  let seen = 0;
  for (const [f, t] of FILES) {
    for (const m of t.matchAll(/(\d+\.\d+) (?:a|per) second/g)) {
      seen += 1;
      if (!ALLOWED.has(Number(m[1]).toFixed(2))) bad.push(`${f}: ${m[0]}`);
    }
  }
  assert.ok(seen > 0, 'no line was read');
  assert.deepEqual(bad, []);
});

test('the cinematic reel adds up at the card rate', () => {
  const t = FILES.find(([f]) => f.endsWith('two-part-costing.md'))[1];
  assert.match(t, /120 s generated, x 0\.20 = 24\.00/);
  const stills = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/packages.json'), 'utf8')).costBasis.picture.usd * 27;
  const total = 24 + stills + 1.05 + 0.654;
  assert.ok(Math.abs(total - 29.295) < 1e-9);
  assert.match(t, /Cinematic reel, 45 s \| 29\.30 \|/);
  assert.match(t, /= 29\.295\./);
  assert.ok(!/124\.75|1,169\.40|\bx 1 = 120/.test(t), 'old figure');
});
