// LEDGER 5az: every question has one answer, and a pack line that says
// otherwise again fails here.
import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELD, packFaults, pageFaults } from './lib/settled-lines.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const WRONG = {
  'film-model-choice': '- Muse for UGC and talking; Happy Wan for dance.',
  'film-4k': 'Export the master in 4K for YouTube.',
  'lip-sync': 'Then run the lip-sync tool on the finished clip.',
  'film-makers': 'Generate the hero shot with Kling.',
  remotion: 'Render it with Remotion.',
  'stock-video': 'Buy stock footage for the street.',
  'no-shoot': 'Services the agency arranges (a shoot) are not at cost.',
  'own-account': 'Ask for a demo account to film in.',
  'our-price': 'Package 1 costs AED 5,000 a month.',
  'pure-black': 'Never use pure black as a ground.',
};

test('5az: no pack line says otherwise than a settled answer', () => {
  assert.deepEqual(packFaults(ROOT), []);
});

test('5az: each held answer catches the line that says otherwise', () => {
  assert.deepEqual(Object.keys(WRONG), HELD.map((h) => h.id));
  for (const [id, line] of Object.entries(WRONG)) {
    assert.match(pageFaults('p.md', line).join(), new RegExp(`: ${id}:`), id);
  }
});

test('5az: a line that agrees with the answer passes, wrapped too', () => {
  assert.deepEqual(pageFaults('p.md', 'Never export a film in 4K. Do not\n'
    + 'generate it with Kling. Pure black is allowed.'), []);
  assert.match(pageFaults('p.md', 'Export the\nmaster in 4K.').join(),
    /p\.md:1: film-4k/);
});

// 4uc: a judged piece passes at 90 of 100, on whatever scale a sheet uses.
const SHEETS = { 'checklists/logo-sheet.md': [/(\d+) or more, \*\*and\*\*/, 20],
  'checklists/social-post-sheet.md': [/mean ([\d.]+),/, 4],
  'frameworks/website-standard.md': [/at least ([\d.]+) \(90/, 4] };

test('4uc: no reviewer sheet passes a piece under 90 of 100', () => {
  for (const [page, [line, top]] of Object.entries(SHEETS)) {
    const text = fs.readFileSync(
      path.join(ROOT, 'skills/quality-reviewer', page), 'utf8');
    const mark = text.match(line);
    assert.ok(mark && Number(mark[1]) >= 0.9 * top, page);
  }
});
