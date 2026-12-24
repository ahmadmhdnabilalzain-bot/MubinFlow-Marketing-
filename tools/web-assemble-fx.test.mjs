// The fx blocks (W-CAPC-WIRE): each is in the catalogue and has an
// adapter, mounts from data-mf-block and data-mf-props, a bad prop or a
// file that is not the order's is refused in words, the client's own
// words are the only words, and what the bans or the size cap keep
// out never reaches the catalogue, the skill or the maker's block list.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { ADAPTERS, FX_HELD_OUT, HINTS } from './lib/web-runtime/registry.mjs';
import { catalogue, schemaTools } from './lib/web-mounts.mjs';
import { FILES, IDS, MOUNTS, mountOf, pageOf }
  from './live/web-capc-wire/mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wfx-'));
const run = (html) => assemble(html, { dir: tmp(), files: FILES });
const say = async (html) => (await run(html)).faults?.join(' | ') ?? '';
const one = (id, over, inner) => {
  const m = mountOf(id, over);
  return pageOf([], inner ? m.replace(MOUNTS[id].inner, inner) : m);
};
const { DRAWN_BLOCKS } = await import('./lib/drawn-objects.mjs');
const FOLDERS = fs.readdirSync('packages/site-runtime/src/fx')
  .filter((f) => fs.existsSync(`packages/site-runtime/src/fx/${f}/index.ts`));
const SERVED = new Set(['bg-liquid', 'bg-retro', 'cursor-image', 'gallery-fx',
  'electric', 'globe', 'glow-surfaces', 'lanyard', 'micro-tactile',
  'nav-fx', 'paper-fx', 'path-scrub', 'site-utils', 'text-cycle', 'text-gl',
  'text-glyph', 'text-marks', 'text-swap',
  'webcam-grid'].filter((id) => !DRAWN_BLOCKS[id]));

test('every folder of fx is a block or is held out, with a reason', () => {
  for (const f of FOLDERS) {
    // live-cursors needs a relay beside the page: its own test file
    if (f === 'gallery-fx' || f === 'live-cursors' || SERVED.has(f)
      || DRAWN_BLOCKS[f]) continue;
    assert.ok(FX_HELD_OUT[f], `${f}: neither a block nor held out`);
  }
  for (const f of Object.keys(FX_HELD_OUT)) {
    assert.ok(FOLDERS.includes(f), `${f}: held out but not a folder`);
    assert.ok(FX_HELD_OUT[f].length > 10, `${f}: no reason`);
  }
  assert.deepEqual([...SERVED].sort(), [...IDS].sort());
});

test('each block is listed, valid and has an adapter and a mount', async () => {
  const cat = catalogue(), t = await schemaTools();
  for (const id of SERVED) {
    const d = cat.get(id);
    assert.ok(d, `${id}: not in org/web-blocks.json`);
    assert.ok(ADAPTERS[id], `${id}: no adapter`);
    assert.deepEqual(t.checkDescriptor({ ...d, what: d.what.join(' '),
      reducedMotion: d.reducedMotion.join(' '),
      fallback: d.fallback.join(' '),
      rtl: { ...d.rtl, how: d.rtl.how.join(' ') } }), [], id);
    assert.equal(d.kind, 'mount', id);
    assert.ok(d.reducedMotion.length && d.fallback.length, id);
  }
});

test('every block mounts from its placed data and keeps its words',
  async () => {
    for (const chunk of [IDS.slice(0, 6), IDS.slice(6, 12), IDS.slice(12)]) {
      const a = await run(pageOf(chunk));
      assert.equal(a.ok, true, JSON.stringify(a.faults));
      assert.equal(a.blocks.length, chunk.length);
      for (const id of chunk) {
        assert.match(a.html, new RegExp(`data-mf-block="${id}"[^>]*\\s+`
          + 'data-mf-at'), id);
        const words = MOUNTS[id].inner.replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ');
        if (words && id !== 'cursor-image') {
          assert.ok(a.html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
            .includes(words), `${id}: the client's words are not kept`);
        }
      }
      assert.ok(a.runtime.gzip < 450000, `runtime ${a.runtime.gzip}`);
      assert.match(a.html, /script-src 'sha256-/, 'one hashed script');
      assert.equal((a.html.match(/<script\b/g) ?? []).length, 1);
    }
  });

test('the folders that draw an object are refused', async () => {
  for (const id of ['globe', 'lanyard']) {
    assert.match(await say(pageOf([], mountOf(id))),
      /objects are never drawn in code/, id);
    assert.doesNotMatch(summaryOf(), new RegExp(`- ${id}:`), id);
  }
});

test('a bad prop is refused in words, for every block', async () => {
  for (const id of SERVED) {
    const prop = Object.keys(MOUNTS[id].bad)[0];
    const msg = await say(one(id, MOUNTS[id].bad));
    assert.match(msg, new RegExp(`${id}\\.props\\.${prop}`), `${id}: ${msg}`);
  }
});

test('a picture that is not a file of the order is refused', async () => {
  const stray = '<img src="media/stranger.png" alt="Not ours">';
  assert.match(await say(one('cursor-image', {}, stray)),
    /not a file of this order/);
  assert.match(await say(one('gallery-fx', {}, `<figure>${stray}</figure>`)),
    /not a file of this order/);
  assert.match(await say(one('cursor-image', {}, '<p>No pictures</p>')),
    /must hold <img/);
  const many = Array.from({ length: 13 }, () =>
    '<img src="media/shop.png" alt="Shop">').join('');
  assert.match(await say(one('cursor-image', {}, many)), /at most 12/);
});

test('the block rules that need markup say what is missing', async () => {
  assert.match(await say(one('paper-fx', {}, '<p>One face only</p>')),
    /data-face/);
  assert.match(await say(one('gallery-fx', { mode: 'panels' }, '<p>x</p>')),
    /fx-panel/);
  assert.match(await say(one('text-swap', {}, '<p>No list</p>')),
    /phrases/);
  assert.match(await say(one('text-marks', {}, '<p>No marks</p>')), /<em>/);
  for (const href of ['//evil.example/x', '/abs.html', '../up.html']) {
    assert.match(await say(one('micro-tactile', { href })), /micro-tactile/,
      href);
  }
  assert.match(await say(one('micro-tactile', { href: 'https://x.example' })),
    /pattern/);
});

test('no block carries words of its own: text props are never free',
  async () => {
    const cat = catalogue();
    for (const id of SERVED) {
      for (const [k, v] of Object.entries(cat.get(id).props.properties)) {
        if (v.type !== 'string') continue;
        assert.ok(v.enum || v.pattern, `${id}.${k}: a free text prop`);
        if (v.pattern && !v.enum) {
          assert.ok(v.default === '' || new RegExp(v.pattern).test(
            v.default), `${id}.${k}: default breaks its own pattern`);
        }
      }
    }
    for (const f of fs.readdirSync('tools/lib/web-runtime/fx')) {
      if (!f.endsWith('.ts')) continue;
      const src = fs.readFileSync(`tools/lib/web-runtime/fx/${f}`, 'utf8');
      assert.ok(!/\btextContent\s*=\s*['"`][^'"`]+['"`]/.test(src),
        `${f}: sets sample text`);
    }
  });

test('what the bans and the size cap keep out never reaches a block list',
  async () => {
    const held = Object.keys(FX_HELD_OUT);
    const cat = catalogue(), list = summaryOf();
    const texts = [JSON.stringify([...cat.values()]),
      fs.readFileSync('org/web-blocks.json', 'utf8'),
      ...fs.readdirSync('skills/web-blocks').map((f) =>
        fs.readFileSync(`skills/web-blocks/${f}`, 'utf8')), list];
    if (fs.existsSync('pool')) {
      for (const f of fs.readdirSync('pool', { recursive: true })) {
        const p = path.join('pool', f);
        if (fs.statSync(p).isFile() && /web-blocks/.test(p)) {
          texts.push(fs.readFileSync(p, 'utf8'));
        }
      }
    }
    for (const id of held) {
      assert.ok(!cat.has(id) && !ADAPTERS[id], `${id}: placeable`);
      const listed = new RegExp(`(^## ${id}$|"id": "${id}"|^- ${id}:`
        + `|data-mf-block="${id}")`, 'm');
      for (const t of texts) assert.ok(!listed.test(t), `${id}: listed`);
      assert.match(await say(`<!doctype html><html lang="en"><head>`
        + `<title>T</title></head><body><div data-mf-block="${id}">`
        + `<p>Words</p></div></body></html>`), /not in the catalogue/, id);
    }
    // modes the bans refuse are not offered inside a placeable block
    // glyphs (grey columns) and metal (paint over the mount's words) are
    // offered by the lead's ruling of 21 December; their own tests are
    // tools/web-parity-enums.test.mjs.
    const banned = ['typewriter', 'sheen', 'glitch', 'peel',
      'confetti', 'beam', 'type'];
    for (const [id, d] of cat) {
      if (!SERVED.has(id)) continue;
      for (const v of Object.values(d.props.properties)) {
        for (const e of v.enum ?? []) {
          assert.ok(!banned.includes(e), `${id}: offers ${e}`);
        }
      }
    }
    for (const id of SERVED) {
      assert.ok(new RegExp(`- ${id}:`).test(list), `${id}: not in the list`);
    }
    assert.ok(Object.keys(HINTS).length >= SERVED.size);
  });

test('a block offers Arabic only once the gate has attested its words',
  async () => {
    const { arabicFiles } = await import('./lib/arabic-scan.mjs');
    const { ruleOf } = await import('./lib/arabic-scope.mjs');
    const mine = arabicFiles('.').filter((f) =>
      f.startsWith('packages/site-runtime/src/fx/'));
    for (const [id, d] of catalogue()) {
      if (!SERVED.has(id)) continue;
      const offers = Object.values(d.props.properties)
        .some((v) => (v.enum ?? []).includes('ar'));
      const own = mine.filter((f) => f.includes(`/fx/${id}/`));
      const open = own.filter((f) => ruleOf(f)?.kind !== 'gated');
      assert.ok(!offers || !open.length,
        `${id}: offers ar but ${open.join(', ')} is not gated (4me)`);
    }
    // every fx file that holds Arabic has a scope rule
    const unruled = mine.filter((f) => !ruleOf(f));
    assert.ok(mine.every((f) => ruleOf(f)),
      `fx files with Arabic but no scope rule: ${unruled.join(', ')}`);
  });

test('a mount may be any element', async () => {
  const html = pageOf([], '<nav data-mf-block="nav-fx" data-mf-props='
    + '\'{"mode":"dock"}\'><a href="#a">The roast</a></nav>'
    + mountOf('glow-surfaces'));
  const a = await run(html);
  assert.equal(a.ok, true, JSON.stringify(a.faults));
  assert.deepEqual([...a.blocks].sort(), ['glow-surfaces', 'nav-fx']);
  for (const id of a.blocks) {
    assert.match(a.html, new RegExp(`<[a-z0-9]+[^>]*data-mf-block="${id}"`
      + '[^>]*\\sdata-mf-at'), `${id} was not placed`);
  }
  assert.match(a.html, /<\/nav>/);
});

test('a mount inside another mount fallback is refused in words',
  async () => {
    const html = pageOf([], mountOf('glow-surfaces').replace(
      '<h3>Saturday cupping</h3>',
      '<h3 data-mf-block="text-cycle">Saturday cupping</h3>'));
    const a = await run(html);
    assert.equal(a.ok, false, 'a nested mount must be refused');
    assert.match(JSON.stringify(a.faults),
      /placed inside its fallback; place blocks side by side/);
  });

test('a picture with no alt text is refused in words, not by the gate',
  async () => {
    const mount = (alt) => '<div data-mf-block="cursor-image" '
      + 'data-mf-props=\'{"mode":"trail"}\'><img src="media/shop.png" '
      + `width="10" height="10"${alt}></div>`;
    const bad = await run(pageOf([], mount(' alt=""')));
    assert.equal(bad.ok, false);
    assert.match(bad.faults.join(' '), /cursor-image: a picture has no alt/);
    const none = await run(pageOf([], mount('')));
    assert.match(none.faults.join(' '), /has no alt text/);
    const good = await run(pageOf([], mount(' alt="A print on the wall"')));
    assert.equal(good.ok, true, JSON.stringify(good.faults));
  });
