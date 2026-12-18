// LEDGER 4on: org/pack-services.json maps every pack of skills/ to the
// services it serves, or "all"; a missing pack or unknown service fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const dirs = (p) => fs.readdirSync(path.join(ROOT, p), {
  withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

/** Every pack id: a folder of skills/ with a SKILL.md, or a folder of
 * skills/external (listed by its own name, as the runner knows it). */
export function packIds(root = ROOT) {
  const own = dirs('skills').filter((d) => d !== 'external'
    && fs.existsSync(path.join(root, 'skills', d, 'SKILL.md')));
  return [...own, ...dirs('skills/external')];
}

/** What is wrong with a map, against the packs and the services. */
export function mapProblems(packs, ids, services) {
  const out = [];
  const known = new Set(services);
  for (const id of ids) if (!(id in packs)) out.push(`no entry: ${id}`);
  for (const [id, row] of Object.entries(packs)) {
    if (!ids.includes(id)) out.push(`entry for no pack: ${id}`);
    if (row === 'all') continue;
    if (!Array.isArray(row) || row.length === 0) {
      out.push(`${id}: needs "all" or a list of services`);
      continue;
    }
    for (const s of row) {
      if (!known.has(s)) out.push(`${id}: unknown service ${s}`);
    }
  }
  return out;
}

const map = json('org/pack-services.json').packs;
const services = json('org/services.json').services.map((s) => s.id);

test('4on: every pack of skills/ has an entry, every service is known',
  () => {
    assert.deepEqual(mapProblems(map, packIds(), services), []);
  });

test('4on: a missing pack and an unknown service are caught', () => {
  const ids = packIds();
  const { [ids[0]]: _gone, ...less } = map;
  assert.deepEqual(mapProblems(less, ids, services),
    [`no entry: ${ids[0]}`]);
  assert.deepEqual(mapProblems({ ...map, taste: ['no-such'] }, ids,
    services), ['taste: unknown service no-such']);
});

test('4on: every agent pack has an entry, the shared ones are all', () => {
  const have = new Set(Object.keys(map));
  for (const a of dirs('agents')) {
    const text = fs.readFileSync(path.join(ROOT, 'agents', a,
      'agent.md'), 'utf8');
    for (const m of text.matchAll(/^ {2}- "\.\.\/\.\.\/skills\/(.+)"$/gm)) {
      assert.ok(have.has(path.basename(m[1])), `${a}: ${m[1]}`);
    }
  }
  for (const id of ['taste', 'design-foundations', 'compliance',
    'uae-market', 'arabic-editor']) assert.equal(map[id], 'all', id);
});

test('4on: every file row names a real file and known services', () => {
  const rows = json('org/pack-file-services.json').packs;
  const known = new Set(services);
  for (const [pack, list] of Object.entries(rows)) {
    assert.ok(packIds().includes(pack), `no pack ${pack}`);
    for (const r of list) {
      assert.ok(r.services.length > 0, `${pack}: a row has no services`);
      for (const s of r.services) assert.ok(known.has(s), `${pack}: ${s}`);
      for (const f of r.files) {
        const at = pack === 'external' ? null
          : path.join(ROOT, 'skills', pack, f);
        assert.ok(at && fs.existsSync(at), `${pack}/${f} is not a file`);
      }
    }
  }
});
