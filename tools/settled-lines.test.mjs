// LEDGER 5az: every question has one answer, and a pack line that says
// otherwise again fails here.
import fs from 'node:fs';
import test from 'node:test';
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
  'stock-element': 'Price one stock aerial for the opening.',
  'low-fps': 'Animate the mascot at 12 frames a second.',
  '4k-on-request': 'A still goes to 4K when the client asks in writing.',
  'copy-reference': 'Start from the full original prompt of the closest look.',
  'neon-look': 'Give the arcade a neon sign wall.',
  'generated-music': 'Say so and offer lively generated music.',
  'pure-black': 'Never use pure black as a ground.',
  'third-font': 'Add a third typeface for the prices.',
  'page-ceiling': 'Keep the page under 4 MB.',
  neon: 'Give the hero a neon rim around the word.',
  'care-plan': 'Then sell the maintenance plan after launch.',
  'taken-access': 'Ask for DNS access in the first week.',
  'ready-made': 'Install a ready-made theme and swap the logo.',
  'card-rows': 'Lay the services out as a row of three cards.',
  'page-snap': 'html{scroll-snap-type: y mandatory}',
  'size-ceiling': 'The hero is 1 MB or less.',
  'target-floor': 'Targets are at least 24 by 24.',
  'pick-final': 'The client may pick again within the day.',
  'concept-mark': 'A picture is never watermarked.',
  'language-default': 'Write the captions in English by default.',
  'campaign-offer': 'We run the WhatsApp campaigns for the launch.',
  'both-built': 'Build Arabic and English versions of each template.',
  'package-count': 'We sell 12 posts a month to small shops.',
  'no-shoot': 'Services the agency arranges (a shoot) are not at cost.',
  'own-account': 'Ask for a demo account to film in.',
  'our-price': 'Package 1 costs AED 5,000 a month.',
  'late-question': 'Once the direction is chosen, write back to the client '
    + 'asking which offer to lead with.',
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
  assert.match(pageFaults('p.md', '- 4K only when the client asks for it\n'
    + '  in writing.').join(), /4k-on-request/);
  assert.match(pageFaults('p.md', 'Export the\nmaster in 4K.').join(),
    /p\.md:1: film-4k/);
});

test('5bu: a question after payment is caught however it is put', () => {
  for (const line of ['After payment, ask the client for their logo.',
    'Ask them which tone they like once production starts.',
    'Once the client has paid, check with them about the offer.',
    'During the build, chase the client for photos.']) {
    assert.match(pageFaults('p.md', line).join(), /late-question/, line);
  }
  for (const line of ['After the pick the client is asked nothing.',
    'After payment, ask the client for a yes to publish.',
    'In the interview, ask the client what the business does.']) {
    assert.deepEqual(pageFaults('p.md', line), [], line);
  }
});

test('5az: the wording of every mended page is caught', () => {
  const old = ['then ask for a lip-sync pass.', 'Lipsync Studio on the clip.',
    're-run lip sync per language.', 'lip sync before it.',
    'Stock licensed: fits a quick atmosphere plate.',
    'A 1 to 2 second loop at 8 to 12 fps.', 'Draw 12 drawings a second.'];
  for (const line of old) {
    assert.notDeepEqual(pageFaults('p.md', line), [], line);
  }
});

test('4sd: the style once named for neon says we make no neon look', () => {
  const page = fs.readFileSync(path.join(ROOT, 'skills/motion-design/library/'
    + 'styles/type-and-screen.md'), 'utf8');
  const part = page.split('## Retro grid')[1].split('\n## ')[0];
  assert.match(part, /we make no neon look/);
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
