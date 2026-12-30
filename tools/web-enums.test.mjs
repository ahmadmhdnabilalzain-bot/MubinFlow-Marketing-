// LEDGER 4vc, 4vb: long prop lists and enums are not on a block's line;
// they are under "Long prop lists" in the text every build call carries,
// and a value outside a list is refused with the section named.
import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogue } from './lib/web-mounts.mjs';
import { placeable, blockLine } from './lib/web-assemble.mjs';
import { LONG_ENUM, MOVE_AT, enumsRef, enumsText, hasSection,
  withEnumRef } from './lib/web-enums.mjs';
import { schemaTools } from './lib/web-mounts.mjs';
import { blockSection } from './lib/web-block-list.mjs';

const cat = catalogue();
const blocks = placeable(cat);

test('the build list carries the long lists, after the blocks', () => {
  const all = blockSection();
  assert.ok(all.indexOf('## Long prop lists')
    > all.indexOf('## Blocks you may place'));
  assert.ok(all.includes(enumsText(blocks)));
});

test('every long enum slug and every moved prop is in its section', () => {
  const text = enumsText(blocks);
  let n = 0;
  for (const d of blocks.filter(hasSection)) {
    const at = text.indexOf(`\n### ${d.id}\n`);
    assert.ok(at >= 0, `${d.id} has no section`);
    const end = text.indexOf('\n### ', at + 1);
    const sec = text.slice(at, end < 0 ? undefined : end)
      .replace(/\s+/g, ' ');
    for (const [k, v] of Object.entries(d.props.properties)) {
      if (!v.enum || v.enum.length <= LONG_ENUM) continue;
      for (const s of v.enum) assert.ok(sec.includes(s), `${d.id} ${s}`);
      n += 1;
    }
  }
  assert.ok(n >= 3, 'the catalogue has long enums');
});

test('the segment names the section instead of the slugs', () => {
  const look = blockLine(cat.get('image-look'));
  assert.ok(look.includes(enumsRef('image-look')), look);
  assert.ok(!look.includes('halftone-generator|'), 'slugs are not in it');
  const moved = blocks.find((d) => blockLine(d).includes(' props in '));
  assert.ok(moved, 'a block with a long prop list has its props moved');
  assert.ok(blockLine(moved).length < MOVE_AT + 400);
});

test('a value outside a long enum is refused, naming the section',
  async () => {
    const t = await schemaTools();
    const d = cat.get('image-look');
    const bad = withEnumRef(d, t.validateValue(d.props,
      { look: 'not-a-look' }, 'image-look.props'));
    assert.equal(bad.length, 1);
    assert.match(bad[0], /not one of the listed values/);
    assert.ok(bad[0].includes(enumsRef('image-look')), bad[0]);
    const ok = withEnumRef(d, t.validateValue(d.props,
      { look: d.props.properties.look.enum[0] }, 'image-look.props'));
    assert.deepEqual(ok, []);
  });

test('a short enum is refused as before, with no pointer', async () => {
  const t = await schemaTools();
  const d = cat.get('sdf-solid') ?? blocks[0];
  const key = Object.entries(d.props.properties).find(([, v]) => v.enum
    && v.enum.length <= LONG_ENUM && !hasSection(d))?.[0];
  if (!key) return;
  const bad = withEnumRef(d, t.validateValue(d.props, { [key]: 'zz' },
    `${d.id}.props`));
  assert.ok(bad.length > 0 && !bad[0].includes('Long prop lists'));
});
