// LEDGER 5ap: what is taken from the three video sources names where it
// came from, and nothing that is not free for commercial use is named
// as something to install, fetch or buy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const SOURCES = {
  S50001: ['Vincentwei1021/mg-styles-15', 'e57d80ae94a0', 'MIT'],
  S50002: ['bmz404/ReelCue', '6033d425f90f', 'MIT'],
  S50003: ['alisadiq-ai/favstash-ai-video-editing-skills',
    '77c11751f231', 'Apache-2.0'],
};

const STYLES = 'skills/motion-design/library/styles';
const ENTRIES = {
  'skills/motion-design': fs.readdirSync(path.join(ROOT, STYLES))
    .map((f) => `${STYLES}/${f}`),
  'skills/film-editor':
    ['skills/film-editor/playbooks/read-a-films-style.md'],
  'skills/sound-designer':
    ['skills/sound-designer/playbooks/tie-sound-to-picture.md'],
};

/** The source block of `id` in a pack's sources.md. */
const block = (pack, id) => read(`${pack}/sources.md`)
  .split(/^## /m).find((b) => b.startsWith(`${id}\n`));

test('every taken entry cites a source with commit and licence', () => {
  for (const [pack, files] of Object.entries(ENTRIES)) {
    assert.ok(files.length > 0, pack);
    for (const file of files) {
      const ids = [...new Set([...read(file)
        .matchAll(/\[(S5000\d)\]/g)].map((m) => m[1]))];
      assert.ok(ids.length > 0, `${file} names no source`);
      for (const id of ids) {
        const b = block(pack, id);
        assert.ok(b, `${pack}/sources.md lacks ${id}`);
        const flat = b.replace(/\s+/g, ' ');
        for (const word of SOURCES[id]) {
          assert.ok(flat.includes(word), `${id} lacks ${word}`);
        }
      }
    }
  }
});

test('each style entry says when it fits, how long and in Arabic', () => {
  let entries = 0;
  for (const file of ENTRIES['skills/motion-design']) {
    if (file.endsWith('index.md')) continue;
    for (const part of read(file).split(/^## /m).slice(1)) {
      entries += 1;
      for (const head of ['- Fits:', 'Not for:', '- Recognised by:',
        '- Build:', '- Timing:', '- Faults:', '- Arabic:']) {
        assert.ok(part.includes(head), `${file}: ${part.split('\n')[0]}`
          + ` lacks ${head}`);
      }
    }
  }
  assert.equal(entries, 25);
});

// What the owner's order leaves out (not free for every commercial
// use, a download, or an imitation).
const LEFT_OUT = [/remotion/i, /sample ?pack/i, /impulse response/i,
  /model weights/i, /voice clon/i, /vocal (separat|isolat)/i,
  /\b(pip|npm|brew) install\b/i, /\b(download|buy|purchase)\b/i,
  /in the style of/i, /zimmer|hisaishi|sakamoto|richter|reznor/i,
  /goransson|favstash studio|stashy|lego|buck\b|pixar|ghibli/i,
  /apple|octane|redshift|cinema 4d|after effects/i];

test('nothing left out is named in what was taken', () => {
  for (const files of Object.values(ENTRIES)) {
    for (const file of files) {
      const text = read(file);
      for (const no of LEFT_OUT) assert.doesNotMatch(text, no, file);
    }
  }
});
