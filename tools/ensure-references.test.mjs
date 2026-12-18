// LEDGER 4ny: what a judge or maker must reach before it acts. Each
// rule fails when it is broken: a missing pack, stale guidelines, no
// evidence, a held picture the clone lacks, a picture whose hash
// differs, an empty references folder. Never a skip.
import './lib/open-hold-for-tests.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import { ensureReferences, evidencePictures }
  from './lib/ensure-references.mjs';

register();
const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const sum = (b) => crypto.createHash('sha256').update(b).digest('hex');
const put = (root, rel, body) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), body);
};

/** A checkout with a pack, evidence and a one-picture list, and a
 * clone holding the picture. */
function rig(body = 'picture') {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'ensure-'));
  const root = path.join(t, 'main'), ref = path.join(t, 'refs');
  fs.mkdirSync(path.join(ref, '.git'), { recursive: true });
  put(root, 'skills/p/SKILL.md', '# pack\n');
  put(root, 'org/visual-evidence.json', '{"entries":[]}');
  put(root, 'lab/x/a.sha256', `${sum(body)}  shots/a.png\n`);
  put(ref, 'lab/x/shots/a.png', body);
  return { root, env: { MF_REFERENCES_DIR: ref }, ref };
}
const PIC = 'lab/x/shots/a.png';
const refuses = (needs, o, re) => assert.rejects(
  ensureReferences(needs, o), re);

test('4ny: a complete set passes and fetches a held picture by hash',
  async () => {
    const { root, env } = rig();
    const got = await ensureReferences({ pack: ['p'], evidence: true,
      pictures: [PIC] }, { root, env });
    assert.deepEqual(got, [PIC]);
    assert.equal(fs.readFileSync(path.join(root, PIC), 'utf8'), 'picture');
  });

test('4ny: a missing pack is refused by name', async () => {
  const { root, env } = rig();
  await refuses({ pack: ['p', 'nope'] }, { root, env },
    /references missing: pack nope: skills\/nope\/SKILL.md/);
});

test('4ny: missing evidence is refused', async () => {
  const { root, env } = rig();
  fs.rmSync(path.join(root, 'org/visual-evidence.json'));
  await refuses({ evidence: true }, { root, env },
    /references missing: evidence:/);
});

test('4ny: a held picture the clone lacks is refused, not skipped',
  async () => {
    const { root, env, ref } = rig();
    fs.rmSync(path.join(ref, PIC));
    await refuses({ pictures: [PIC] }, { root, env },
      new RegExp(`${PIC}: held, not in the references clone`));
    assert.ok(!fs.existsSync(path.join(root, PIC)));
  });

test('4ny: a clone copy whose hash differs is refused and not written',
  async () => {
    const { root, env, ref } = rig();
    put(ref, PIC, 'swapped');
    await refuses({ pictures: [PIC] }, { root, env }, /differs/);
    assert.ok(!fs.existsSync(path.join(root, PIC)));
  });

test('4ny: a local picture changed from its hash is refused', async () => {
  const { root, env } = rig();
  put(root, PIC, 'edited');
  await refuses({ pictures: [PIC] }, { root, env },
    /hash differs from its list/);
});

test('4ny: an empty references folder refuses and names the clone',
  async () => {
    const { root } = rig();
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'empty-'));
    await refuses({ pictures: [PIC] }, { root,
      env: { MF_REFERENCES_DIR: empty } },
    /no references clone at/);
  });

test('4ny: a picture on no list and not on disk is refused', async () => {
  const { root, env } = rig();
  await refuses({ pictures: ['lab/y/b.png'] }, { root, env },
    /lab\/y\/b.png: not on disk and in no hash list/);
});

test('4ny: every gap is named in one refusal', async () => {
  const { root, env } = rig();
  await refuses({ pack: ['nope'], evidence: false, files: ['gone.md'],
    pictures: ['lab/y/b.png'] }, { root, env }, (e) => /pack nope/
    .test(e.message) && /file gone.md/.test(e.message)
    && /lab\/y\/b.png/.test(e.message));
});

test('4ny: guidelines present and current pass; stale are refused',
  async () => {
    const { root, env } = rig();
    const floor = 'skills/web-developer/library/floor';
    fs.cpSync(path.join(REAL, floor), path.join(root, floor),
      { recursive: true });
    put(root, 'org/floor-guidelines.json', fs.readFileSync(
      path.join(REAL, 'org/floor-guidelines.json')));
    await ensureReferences({ guidelines: true }, { root, env });
    fs.appendFileSync(path.join(root, floor, 'consumer.md'), '\nmore\n');
    await refuses({ guidelines: true }, { root, env },
      /guidelines: .*stale/);
  });

test('4ny: no guidelines written is refused', async () => {
  const { root, env } = rig();
  await refuses({ guidelines: true }, { root, env },
    /references missing: guidelines:/);
});

test('4ny: evidencePictures lists the pictures of the given ids', () => {
  const ev = { a: Object.assign(['lab/x/1.png'],
    { aspectPictures: ['lab/x/2.png'] }), b: ['lab/x/3.png'] };
  assert.deepEqual(evidencePictures(ev, ['a'], REAL),
    ['lab/x/1.png', 'lab/x/2.png']);
});
