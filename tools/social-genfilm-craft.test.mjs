// The craft of an effect shot (the CGI and effects pack, skills/
// media-generation/cgi-*.md): a shot that shows an effect names the
// pack lines it used, two effects in one shot or a promised result is
// refused in words, and every id named is a line of the pack. Fake
// doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EFFECTS, craftOf, craftRefusal, effectsIn }
  from './lib/social-genfilm-craft.mjs';
import { looksOf } from './lib/social-genfilm-look.mjs';
import { filmRefusal, planShots } from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';

const PACK = path.join(import.meta.dirname, '../skills/media-generation');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfc-'));

/** Every rule id the pack's cgi files define: `**M6.**` at a line's
 * start or after a list number. */
function packIds() {
  const ids = new Set();
  for (const f of fs.readdirSync(PACK).filter((n) => /^cgi-/.test(n))) {
    const text = fs.readFileSync(path.join(PACK, f), 'utf8');
    for (const m of text.matchAll(/\*\*([A-Z]\d+)\.[*\s]/g)) ids.add(m[1]);
  }
  return ids;
}

const POUR = 'A thin stream of coffee pours into a glass cup on a marble '
  + 'counter, the cup keeps its pattern';
const EXTEND = 'The photograph of the plot is extended upward with sky and '
  + 'a soft skyline';

test('every craft line a shot can name is a rule of the pack', () => {
  const ids = packIds();
  assert.ok(ids.size > 100, `the pack holds ${ids.size} ids`);
  const named = [...Object.values(EFFECTS).flatMap((e) => e.lines), 'S7',
    'S9', 'S14'];
  for (const id of named) assert.ok(ids.has(id), `${id} is not in the pack`);
});

test('a plain scene names no craft; an effect scene names its lines',
  () => {
    assert.equal(craftOf('A tray of loaves on a marble counter'), null);
    const c = craftOf(POUR);
    assert.deepEqual(c.effects, ['pour']);
    for (const id of ['M6', 'S1', 'S2', 'S6']) {
      assert.ok(c.lines.includes(id), id);
    }
    assert.deepEqual(c.lines, [...c.lines].sort((a, b) => a[0] === b[0]
      ? Number(a.slice(1)) - Number(b.slice(1)) : a < b ? -1 : 1));
    assert.deepEqual(effectsIn(EXTEND), ['extension']);
    assert.ok(craftOf('A splash on the surface').lines.includes('S7'));
    assert.deepEqual(craftOf('Soft haze over the street').lines, ['S14']);
    assert.deepEqual(craftOf('The developer\'s render of the tower')
      .lines, ['C26', 'M14']);
  });

test('two effects in one shot, or a promised result, are refused and '
  + 'name the line', () => {
  const two = craftRefusal('Coffee pours while steam and dust rise');
  assert.match(two[0], /^M6: .*pour and steam and particles/);
  const result = craftRefusal('A before and after of whitened teeth');
  assert.match(result[0], /^M13: /);
  assert.deepEqual(craftRefusal(POUR), []);
  const f = filmRefusal({ shots: [{ scene: 'Steam and sparkles over the '
    + 'tray', seconds: 4 }] });
  assert.match(f.join(' | '), /shot 1: M6: /);
});

test('looksOf records the craft lines on a shot that shows an effect',
  async () => {
    const plan = planShots({ shots: [{ scene: POUR, seconds: 5 },
      { scene: 'A tray of loaves in window light', seconds: 3 }] });
    await looksOf({ plan, d: {} });
    assert.ok(plan.shots[0].look.craft.lines.includes('S6'));
    assert.equal(plan.shots[1].look.craft, undefined);
  });

test('the film record names the craft lines of each effect shot', async () => {
  const log = []; const dir = tmp();
  const film = { shots: [{ scene: POUR, seconds: 5 },
    { scene: EXTEND, seconds: 4 }] };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('plate'),
    id: 'c1', dir, d: fakePorts(log) });
  assert.equal(r.error, undefined);
  const lines = r.shots.map((s) => s.look.craft.lines);
  assert.ok(lines[0].includes('S6') && lines[0].includes('M2'));
  assert.ok(lines[1].includes('C21') && lines[1].includes('M14'));
  const ids = packIds();
  for (const id of lines.flat()) assert.ok(ids.has(id), id);
});
