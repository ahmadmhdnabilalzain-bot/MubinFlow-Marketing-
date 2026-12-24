// The client's photographs (W-FILM-PARTS, 4cq/5ad): the order takes a
// product, place or real person, a person only with written consent; the
// parts and the judge get them; a film that needs one asks for it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { header } from './lib/genfilm-prepared-kit.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { RECORD } from './lib/social-genfilm-models.mjs';
import { madeFile, readMade } from './lib/social-genfilm-prepared.mjs';
import { attachFile, filesOfOrder } from './lib/social-motion-files.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'photo-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };
/** A real small PNG, made by ffmpeg. */
async function png() {
  const { ffmpeg } = await import('./lib/social-genfilm-ffmpeg.mjs');
  const f = path.join(tmp(), 'a.png');
  ffmpeg(['-f', 'lavfi', '-i', 'color=red:s=640x480', '-frames:v', '1', f]);
  return fs.readFileSync(f);
}
const CONSENT = { name: 'consent.pdf', bytes: Buffer.from('%PDF-1.4 yes') };

test('the order takes a photograph that says what it shows', async () => {
  const base = tmp();
  const got = await attachFile(base, 'c', 'o', { name: 'Loaf.png',
    bytes: await png(), of: 'product' });
  assert.equal(got.ok, true);
  assert.equal(got.file.kind, 'photo');
  assert.equal(got.file.of, 'product');
  const no = await attachFile(base, 'c', 'o', { name: 'x.png',
    bytes: await png() });
  assert.match(no.reasons.join(), /product, a place or a person/);
});

test('a real person needs their written consent on file', async () => {
  const base = tmp();
  const p = { name: 'Owner.png', bytes: await png(), of: 'person' };
  const no = await attachFile(base, 'c', 'o', p);
  assert.match(no.reasons.join(), /written consent/);
  const yes = await attachFile(base, 'c', 'o', { ...p, consent: CONSENT });
  assert.equal(yes.ok, true);
  assert.ok(fs.existsSync(path.join(base, 'files', 'c', 'o',
    yes.file.consent)));
});

async function make(list, files = {}) {
  const dir = tmp();
  const log = [];
  const modelRecord = path.join(dir, 'record.json');
  fs.copyFileSync(RECORD, modelRecord);
  const d = { ...fakePorts(log), prepared: undefined, modelRecord,
    parts: partsDoors(log, { list }) };
  const r = await makeGenFilm({ w: { film: FILM }, plate: header(90, 160),
    id: 'p1', dir, d, files, approved: true });
  return { r, dir, log, made: readMade(madeFile(dir, 'p1')) };
}

const need = (kind) => {
  const list = textList(tmp());
  if (kind === 'product') list.props[0].client = true;
  if (kind === 'place') list.places[0].client = true;
  if (kind === 'person') list.cast[0].real = true;
  return list;
};

for (const [kind, words] of [['product', /photograph of loaf tray/],
  ['place', /photograph of counter/],
  ['person', /photograph of baker and their written consent/]]) {
  test(`a film that needs the ${kind} asks for exactly that`, async () => {
    const { r } = await make(need(kind));
    assert.equal(r.unprepared, true);
    assert.match(r.error, words);
  });

  test(`the client's ${kind} photograph reaches part and judge`,
    async () => {
      const base = tmp();
      await attachFile(base, 'c', 'o', { name: 'Mine.png', of: kind,
        bytes: await png(), consent: CONSENT });
      const { r, log, dir, made } = await make(need(kind),
        filesOfOrder(base, 'c', 'o'));
      assert.equal(r.error, undefined);
      const file = kind === 'product' ? made.props[0].pictures[0]
        : kind === 'place' ? made.places[0].picture : made.cast[0].sheet;
      const bytes = fs.readFileSync(path.join(dir, file));
      assert.equal(bytes.readUInt32BE(16), 1080);
      assert.equal(bytes.readUInt32BE(20), 1920);
      const refs = log.find((l) => l.name === 'verdict').arg.refs;
      assert.ok(refs.some((x) => x.equals(bytes)));
      if (kind === 'person') {
        const spoke = log.filter((l) => l.name === 'portrait');
        assert.equal(spoke.length, 0, 'no person is generated for them');
      }
    });
}
