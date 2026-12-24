// The reader of the studies (LEDGER 5af): every form in which a filed
// study names the store folder of its recordings.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { storeOf, withoutHousekeeping }
  from './lib/sector-bar-studies.mjs';

const FORMS = [
  ['- Store: kept monet-100', 'monet-100'],
  ['- Store: **kept `kpr`**', 'kpr'],
  ['RTX 4090. Store: kombu/ (kombu-desktop.mp4)', 'kombu'],
  ['Times are from each clock. Store folder `floema/`:', 'floema'],
  ['clock. Store folder\n`sea-shepherd/`; files', 'sea-shepherd'],
  ['- Store (kept dior): five `rouge-dior-*.mp4`', 'dior'],
  ['- Stored under `navigate/`: three takes', 'navigate'],
  ['The walk of home (195 s, kept zettajoule, desktop', 'zettajoule'],
];

test('every form in use names its store folder', () => {
  for (const [text, want] of FORMS) assert.equal(storeOf(text), want, text);
});

test('words that name no folder give none', () => {
  for (const text of ['The store: see below.', 'kept by the client',
    'Recordings in the store: main walk a.mp4']) {
    assert.equal(storeOf(text), null, text);
  }
});

test('every filed study of a reference names its store folder', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const rows = JSON.parse(fs.readFileSync(path.join(root,
    'org/sector-bar.json'), 'utf8')).sectors;
  const bare = rows.flatMap((s) => s.references).filter((r) => r.study)
    .filter((r) => !storeOf(fs.readFileSync(path.join(root, r.study),
      'utf8'))).map((r) => r.study);
  assert.deepEqual(bare, []);
});

const STUDY = ['# A', '', '## 5. Light', '', '- panes: 3 of 4 sheets',
  '', '## Second look', '', 'Sheets: desktop 7 of 7. The menu stays.', '',
  '| Walk | Sheets opened |', '|---|---|', '| Desktop | 23 |', '',
  '| Point | Now |', '|---|---|', '| 9 | the phone sheet stays |', '',
  '- return visit, phone: 14 of 14 sheets.',
  '- the sheet of glass tilts.', '',
  '## Where this stands', '', '- Unseen: sound, because muted.', ''
].join('\n');

test('only the bare sheet counts are left out of a study', () => {
  const got = withoutHousekeeping(STUDY);
  for (const gone of ['| Desktop | 23 |', '14 of 14 sheets']) {
    assert.ok(!got.includes(gone), gone);
  }
  for (const kept of ['panes: 3 of 4 sheets', 'The menu stays',
    'the phone sheet stays', 'glass tilts', 'Unseen: sound',
    '## Second look']) {
    assert.ok(got.includes(kept), kept);
  }
});
