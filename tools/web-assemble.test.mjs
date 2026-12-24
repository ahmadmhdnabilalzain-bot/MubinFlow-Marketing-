// The assembler (R2, LEDGER 4vy): mounts are found, each refusal is a
// sentence, the runtime holds only the blocks the page uses, the CSP
// hash is the hash of the file, and the same page gives the same bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, assembledFaults, fileNotes, summaryOf, RUNTIME }
  from './lib/web-assemble.mjs';
import { catalogue, parseMounts, placeFiles } from './lib/web-mounts.mjs';
import { pageFaults } from './lib/website-build-maker.mjs';
import { wrapLines } from './lib/site-layer.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wa-'));
const shape = async () => ({ width: 480, height: 200,
  home: Float32Array.from([1, 2, 3, 4, 5, 6]) });
const mount = (id, props, inner = '<p>Readable fallback text.</p>') =>
  `<div data-mf-block="${id}"${props ? ` data-mf-props='${props}'` : ''}>`
  + `${inner}</div>`;
const page = (...m) => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1>${m.join('\n')}</body></html>`;
const run = (html, extra = {}) => assemble(html, { dir: tmp(), shape,
  ...extra });

test('mount parsing: nested divs, both quote styles, an unclosed one', () => {
  const html = '<p>a</p><div data-mf-block="x" data-mf-props=\'{"a":1}\'>'
    + '<div>in</div> t</div><div data-mf-block="y" '
    + 'data-mf-props="{&quot;b&quot;:2}">z</div><b>end</b>'
    + '<div data-mf-block="q"><div>open';
  const m = parseMounts(html);
  assert.deepEqual(m.map((x) => x.id), ['x', 'y', 'q']);
  assert.equal(m[0].propsText, '{"a":1}');
  assert.equal(m[0].inner, '<div>in</div> t');
  assert.equal(m[1].propsText, '{"b":2}');
  assert.equal(m[2].broken, true);
});

test('the mount keeps the model\'s own attributes and class', async () => {
  const m = '<div class="hero big" id="top" data-mf-block="micro-tactile" '
    + 'style="min-height:240px"><p>Readable fallback text.</p></div>';
  const r = await run(page(m));
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const open = parseMounts(r.html)[0].open;
  assert.match(open, /class="hero big"/);
  assert.match(open, /id="top"/);
  assert.match(open, /style="min-height:240px"/);
  assert.match(open, /data-mf-props='\{[^']*\}'/);
});

test('a page with no mount is returned as it is, with no script', async () => {
  const html = page('<p>plain</p>');
  const r = await run(html);
  assert.equal(r.ok, true);
  assert.equal(r.html, html);
  assert.equal(r.runtime, undefined);
});

test('refuses in words: unknown id, schema, fallback, bake, no adapter',
  async () => {
    const say = async (m) => (await run(page(m))).faults.join(' | ');
    assert.match(await say(mount('no-such-block')), /unknown block/);
    assert.match(await say(mount('micro-tactile', '{"mode":"nope"}')),
      /not one of the listed values/);
    assert.match(await say(mount('micro-tactile', '{"ms":"fast"}')),
      /expected (number|integer)/);
    assert.match(await say(mount('micro-tactile', '{"extra":1}')),
      /not allowed/);
    assert.match(await say(mount('micro-tactile', '{bad json')),
      /not valid JSON/);
    assert.match(await say(mount('micro-tactile', '', '  <i></i> ')),
      /no fallback content/);
    assert.match(await say(mount('video-fx-clip')), /must be a file of/);
    assert.match(await say(mount('embed-target')),
      /embed-target: refused/);
    assert.match(await say(mount('ar-viewer')), /must be a file of/);
    assert.match(await say('<div data-mf-block="micro-tactile"><p>x'),
      /never closed/);
  });

test('refuses a page over the total budget and too many blocks', async () => {
  const two = page(mount('micro-tactile'),
    '<div data-mf-block="text-gl"><h2>Open all week</h2></div>');
  const r = await run(two, { limits: { declared: 5000 } });
  assert.match(r.faults.join(), /declare \d+ gzip bytes/);
  const many = page(...Array(3).fill(mount('micro-tactile')));
  const m = await run(many, { limits: { mounts: 2 } });
  assert.match(m.faults.join(), /3 blocks that draw; 2 is the most/);
});

test('an order file replaces a placeholder path; none is refused', () => {
  const d = catalogue().get('clip-scrub');
  const base = { glbUrl: '/models/product.glb' };
  const none = placeFiles(d, base, ['assets/p.png']);
  assert.match(none.faults.join(), /must be a file of this order/);
  const got = placeFiles(d, base, ['assets/p.png', 'assets/shoe.glb']);
  assert.deepEqual(got.faults, []);
  assert.equal(got.props.glbUrl, 'assets/shoe.glb');
  const own = placeFiles(d, { glbUrl: 'assets/shoe.glb' },
    ['assets/shoe.glb']);
  assert.deepEqual(own.faults, []);
  const away = placeFiles(d, { glbUrl: 'https://cdn.example/x.glb' },
    ['assets/shoe.glb']);
  assert.match(away.faults.join(), /not one/);
});

test('the runtime holds only the blocks the page uses; no request',
  async () => {
  const dir = tmp();
  const one = await assemble(page(mount('micro-tactile')), { dir, shape });
  assert.equal(one.ok, true, JSON.stringify(one.faults));
  const small = fs.readFileSync(path.join(dir, RUNTIME), 'utf8');
  assert.ok(!small.includes('no shape for the word'));
  assert.deepEqual(one.blocks, ['micro-tactile']);
  const dir2 = tmp();
  assert.ok(!small.includes('mf-textgl'));
  const all = await assemble(page(mount('micro-tactile'),
    '<div data-mf-block="text-gl"><h2>Open all week</h2></div>'),
  { dir: dir2, shape });
  const big = fs.readFileSync(path.join(dir2, RUNTIME), 'utf8');
  assert.ok(big.length > small.length);
  // no request to another address is written in the runtime
  const OUT = new RegExp('(?:fetch|importScripts|import|open)\\(\\s*["\'`]'
    + 'https?:|\\.src\\s*=\\s*["\']https?:');
  for (const code of [small, big]) assert.ok(!OUT.test(code));
  assert.ok(all.runtime.gzip < 450000);
});

test('the CSP hash is the hash of the file; a changed file is caught',
  async () => {
    const dir = tmp();
    const r = await assemble(page(mount('micro-tactile')), { dir });
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    const want = `sha256-${crypto.createHash('sha256').update(
      fs.readFileSync(path.join(dir, RUNTIME))).digest('base64')}`;
    const csp = /Content-Security-Policy"\s+content="([^"]*)"/.exec(r.html)[1];
    // a hash holds + and /, so it is compared as text, not as a pattern
    assert.ok(csp.includes(`script-src '${want}'`), csp);
    assert.ok(r.html.includes(`integrity="${want}"`));
    assert.deepEqual(assembledFaults(r.html, dir), []);
    fs.appendFileSync(path.join(dir, RUNTIME), ' ');
    assert.match(assembledFaults(r.html, dir).join(), /CSP hash/);
  });

test('assembledFaults: only our script, no inline code, none external',
  async () => {
    const dir = tmp();
    const r = await assemble(page(mount('micro-tactile')), { dir });
    const bad = (h) => assembledFaults(h, dir).join(' | ');
    assert.deepEqual(assembledFaults(r.html, dir), []);
    const more = r.html.replace('</body>', '<script>alert(1)</script></body>');
    assert.match(bad(more), /2 scripts; only ours/);
    const ext = r.html.replace('</body>',
      '<script src="https://cdn.x/a.js"></script></body>');
    assert.match(bad(ext), /2 scripts; only ours/);
    assert.match(bad(ext), /external script/);
    const inl = r.html.replace(/<script src[^>]*><\/script>/,
      '<script>alert(1)</script>');
    assert.match(bad(inl), /must be the file mf-runtime\.js/);
    assert.match(bad(r.html.replace(/<meta http-equiv[^>]*>/, '')),
      /no Content-Security-Policy/);
    assert.match(bad(page('<script>x</script>')), /no block/);
    const ld = page('<script type="application/ld+json">{}</script>');
    assert.deepEqual(assembledFaults(ld, dir), []);
    const huge = assembledFaults(r.html, dir, { runtime: 1000 });
    assert.match(huge.join(), /the budget is 1000/);
  });

test('the model\'s own script is still refused before assembly', () => {
  const long = `<p>${'word '.repeat(50)}</p>`.repeat(30);
  const mk = (extra) => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
    + `<title>Tt</title></head><body><h1>H</h1>${long}${extra}</body></html>`;
  assert.ok(pageFaults(mk('<script>1</script>')).includes('a script'));
  assert.ok(pageFaults(mk('<b onclick="x()">a</b>')).some((f) =>
    /event attribute/.test(f)));
  assert.ok(pageFaults(mk('<a href="javascript:x()">a</a>')).some((f) =>
    /javascript:/.test(f)));
  assert.ok(!pageFaults(mk(mount('micro-tactile'))).some((f) =>
    /script/.test(f)));
});

test('the same page gives the same bytes; the layer\'s wrap keeps it whole',
  async () => {
    const html = page(mount('micro-tactile', '{"mode":"slide"}'),
      '<div data-mf-block="text-gl" data-mf-props=\'{"cell":12}\'>'
      + '<h2>Dubai Marina</h2></div>');
    const a = tmp(), b = tmp();
    const x = await assemble(html, { dir: a, shape });
    const y = await assemble(html, { dir: b, shape });
    assert.equal(x.html, y.html);
    assert.deepEqual(fs.readFileSync(path.join(a, RUNTIME)),
      fs.readFileSync(path.join(b, RUNTIME)));
    // the technical layer wraps lines at spaces: props still parse
    const wrapped = wrapLines(x.html);
    for (const m of parseMounts(wrapped)) {
      assert.doesNotThrow(() => JSON.parse(m.propsText));
    }
    const p = parseMounts(wrapped).find((m) => m.id === 'text-gl');
    assert.equal(JSON.parse(p.propsText).cell, 12);
    assert.deepEqual(assembledFaults(wrapped, a), []);
  });

test('the order\'s files reach the maker as data; the block list does '
  + 'not (it is in the system text)', () => {
  const s = summaryOf();
  assert.match(s, /- alpha-loop: .*enums\.md#alpha-loop/);
  assert.ok(/- ar-viewer:/.test(s));
  assert.ok(/alpha-loop/.test(s));
  const n = fileNotes(['assets/a.glb']);
  assert.match(n, /assets\/a\.glb/);
  assert.ok(!n.includes('micro-tactile'));
  assert.match(fileNotes([]), /holds no files/);
});

test('the bundle resolves three from the runtime install and holds no '
  + 'physics engine', async () => {
  const { bundle } = await import('./lib/web-bundle.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'three-'));
  fs.writeFileSync(path.join(dir, 'sim.ts'), 'import { Vector3 } from '
    + '"three"; export const v = new Vector3(1, 2, 3);\n');
  const code = await bundle(`import { v } from ${JSON.stringify(
    path.join(dir, 'sim.ts'))}; console.log(v);`);
  assert.ok(code.length > 10000, 'three is in the bundle');
  assert.ok(!/rapier/i.test(code), 'a physics engine is bundled');
  fs.writeFileSync(path.join(dir, 'phys.ts'), 'import R from '
    + '"@dimforge/rapier3d-compat"; export const r = R;\n');
  await assert.rejects(bundle(`import { r } from ${JSON.stringify(
    path.join(dir, 'phys.ts'))}; console.log(r);`), /rapier/i);
});
