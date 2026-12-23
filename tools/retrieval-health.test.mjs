// W-RECALL: words-only or partial search is never silent on a server,
// and every model file the search reads is pinned by revision and hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { searchHealth } from './lib/search-health.mjs';
import { SPECS } from './lib/dense.mjs';

const docs = [{ esha: 'sa' }, { esha: 'sb' }];
const part = (shas) => ({ store: { rows: new Map(shas.map((s, i) =>
  [s, i])), man: { count: shas.length } } });
const whole = () => ({ ...part(['sa', 'sb']), more: [part(['sa', 'sb'])] });
const ask = (o) => searchHealth('.', { status: { ok: true }, docs,
  models: () => '', kit: whole(), ...o });

test('a whole search is reported on', () => {
  const r = ask({});
  assert.equal(r.ok, true);
  assert.match(r.note, /2 meaning models and the reranker/);
});

test('every missing piece is named', () => {
  const cases = [
    [{ status: { ok: false, why: 'no onnx' } }, /words only, no onnx/],
    [{ kit: { why: 'no embedding index built' } }, /words only, no emb/],
    [{ kit: { ...whole(), lacks: 'bge: not built' } }, /bge: not built/],
    [{ kit: { ...part(['sa']), more: [] } }, /1 sections have no vector/],
    [{ models: () => 'a model did not load: x' }, /did not load/]];
  for (const [o, re] of cases) {
    const r = ask(o);
    assert.equal(r.ok, false);
    assert.match(r.note, re);
  }
});

test('every model the search reads is pinned by revision and hash', () => {
  const pins = fs.readFileSync('tools/model_pins.py', 'utf8');
  const used = ['tools/embed.py', 'tools/rerank.py'].flatMap((f) =>
    [...fs.readFileSync(f, 'utf8').matchAll(
      /"((?:Xenova|cross-encoder)\/[\w.-]+)"/g)].map((m) => m[1]));
  assert.ok(used.length >= 4);
  for (const repo of used) assert.ok(pins.includes(`"${repo}": {`), repo);
  assert.equal((pins.match(/"revision": "[0-9a-f]{40}"/g) ?? []).length,
    new Set(used).size);
  for (const f of ['tools/embed.py', 'tools/rerank.py']) {
    assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /hf_hub_download/,
      `${f} reads a model only through the hash check`);
  }
  // the store's name of a model says the pinned revision
  for (const s of SPECS) {
    const [repo, rev] = s.model.split(' ')[0].split('@');
    assert.ok(pins.split(`"${repo}": {`)[1].includes(`"${rev}`), s.key);
  }
});

test('the image copies the pins and the host reports the part', () => {
  const image = fs.readFileSync('packages/host-prod/deploy/Dockerfile',
    'utf8');
  assert.match(image, /tools\/model_pins\.py \/opt\/rerank\/src\//);
  assert.match(image, /RUN node tools\/build-embeddings\.mjs/);
  const cli = fs.readFileSync('packages/host-prod/src/cli.ts', 'utf8');
  assert.match(cli, /searchHealth\(root\)/);
});
