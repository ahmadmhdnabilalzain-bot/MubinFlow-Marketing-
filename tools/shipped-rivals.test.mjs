// Owner rule: a client never sees a rival's name or site. No shipped
// JSON under packages/*/src may hold a URL to a domain named by the
// `rival` field of org/rival-gaps/*.json. Source notes that name a
// rival belong in docs/references (the team's), never in shipped data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

export function rivalNames() {
  const dir = path.join(root, 'org/rival-gaps');
  const out = new Set();
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of j.rows ?? []) if (r.rival) out.add(r.rival.toLowerCase());
  }
  return [...out];
}

/** The rival a host belongs to: a full domain by suffix, a bare name
 * (no dot) by any one label of the host. */
export function rivalOfHost(host, rivals) {
  const h = host.toLowerCase();
  const labels = h.split('.');
  return rivals.find((r) => r.includes('.')
    ? h === r || h.endsWith(`.${r}`) : labels.includes(r));
}

export function rivalUrlsIn(text, rivals) {
  const hits = [];
  for (const m of text.matchAll(/https?:\/\/([A-Za-z0-9.-]+)/g)) {
    const r = rivalOfHost(m[1], rivals);
    if (r) hits.push(`${m[0]} (${r})`);
  }
  return hits;
}

function* shippedJson() {
  const pk = path.join(root, 'packages');
  const walk = function* (d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) yield* walk(p);
      else if (e.name.endsWith('.json')) yield p;
    }
  };
  for (const p of fs.readdirSync(pk)) {
    const src = path.join(pk, p, 'src');
    if (fs.existsSync(src)) yield* walk(src);
  }
}

test('the matcher finds a rival by domain and by bare name', () => {
  const rivals = ['looka.com', 'horizonx'];
  assert.equal(rivalOfHost('www.looka.com', rivals), 'looka.com');
  assert.equal(rivalOfHost('horizonx.so', rivals), 'horizonx');
  assert.equal(rivalOfHost('example.com', rivals), undefined);
  assert.equal(rivalUrlsIn('see https://horizonx.so/a', rivals).length, 1);
  assert.equal(rivalUrlsIn('see https://mubinflow.ai/a', rivals).length, 0);
});

test('the rival list is read and not empty', () => {
  assert.ok(rivalNames().length > 10);
});

test('no shipped JSON under packages/*/src holds a rival URL', () => {
  const rivals = rivalNames();
  const bad = [];
  for (const f of shippedJson()) {
    const hits = rivalUrlsIn(fs.readFileSync(f, 'utf8'), rivals);
    if (hits.length) bad.push(`${path.relative(root, f)}: ${hits[0]}`
      + (hits.length > 1 ? ` and ${hits.length - 1} more` : ''));
  }
  assert.deepEqual(bad, []);
});
