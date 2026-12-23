// Three rules on product screens, each proven in a real browser on a
// planted fault and on an honest page.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { repeatFaults, screenId } from './lib/site-build/screen-gates.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
fs.mkdirSync(path.join(dir, 'assets'));
fs.mkdirSync(path.join(dir, 'en'));

async function picture(name, width, height) {
  await sharp({ create: { width, height, channels: 3,
    background: '#456' } }).png().toFile(path.join(dir, 'assets', name));
}

const CSS = 'body{margin:0}img{display:block}'
  + '.frame{border:8px solid #000;border-radius:32px;overflow:hidden;'
  + 'inline-size:260px}.frame img{inline-size:100%}';
const write = (file, body) => fs.writeFileSync(path.join(dir, file),
  '<!doctype html><meta charset="utf-8"><meta name="viewport" '
  + `content="width=device-width"><style>${CSS}</style><main>${body}</main>`);

const shot = (name, style = '') => '<div class="sty-shot frame">'
  + `<img src="/assets/${name}" width="390" height="780" alt="" `
  + `style="${style}"></div>`;

const faultsOf = async (files) => (await layoutFaults(dir, files)).faults;

test('a whole, readable screen on one page each passes', async () => {
  await picture('a-home.png', 390, 780);
  await picture('a-claims.png', 390, 780);
  write('en/one.html', shot('a-home.png'));
  write('en/two.html', shot('a-claims.png'));
  const f = await faultsOf(['en/one.html', 'en/two.html']);
  assert.deepEqual([...f.values()].flat(), []);
});

test('one screen on two pages is refused, whatever its cut', async () => {
  await picture('sty-a-home-half.png', 390, 780);
  write('en/two.html', shot('sty-a-home-half.png'));
  const f = await faultsOf(['en/one.html', 'en/two.html']);
  assert.deepEqual(f.get('en/two.html'),
    ['screen a-home is already on en/one.html']);
});

test('a screen drawn as a thumbnail is refused', async () => {
  write('en/small.html', shot('a-home.png', 'inline-size:120px'));
  const f = (await faultsOf(['en/small.html'])).get('en/small.html');
  assert.match(f.join(), /390 px: screen a-home is too small to read/);
});

test('a phone frame cut through its screen is refused', async () => {
  write('en/cut.html', shot('a-home.png',
    'block-size:300px;object-fit:cover;object-position:50% 0'));
  const f = (await faultsOf(['en/cut.html'])).get('en/cut.html');
  assert.match(f.join(), /phone frame of screen a-home is cut/);
  // cut so far that its frame is no longer taller than wide
  write('en/square.html', shot('a-home.png',
    'block-size:220px;object-fit:cover'));
  const sq = (await faultsOf(['en/square.html'])).get('en/square.html');
  assert.match(sq.join(), /is cut/);
  write('en/held.html', '<div style="block-size:300px;overflow:hidden">'
    + `${shot('a-home.png')}</div>`);
  const h = (await faultsOf(['en/held.html'])).get('en/held.html');
  assert.match(h.join(), /is cut/);
});

test('the capture behind a picture is named', () => {
  for (const [src, id] of [['assets/sty-flow-3-half.webp', 'flow-3'],
    ['/assets/a-home-detail-in.png', 'a-home'],
    ['assets/a-home-ar-phone.png', 'a-home'],
    ['assets/sign-in.png', 'sign-in']]) assert.equal(screenId(src), id);
  assert.equal(repeatFaults(new Map([['en/a.html', ['x']],
    ['ar/a.html', ['x']]])).size, 0);
});

test('a screen in any layout is read; other pictures are not', async () => {
  write('en/staged.html', '<div class="st-screen"><img alt="" src='
    + '"/assets/a-home.png" width="90" height="180" style="inline-size:'
    + '90px"></div>');
  const read = async (known) => (await layoutFaults(dir, ['en/staged.html'],
    known)).faults.get('en/staged.html').join();
  assert.match(await read(['a-home']), /screen a-home is too small/);
  assert.equal(await read(['other-screen']), '');
});

test('a home with no stories may share a screen with its product page',
  async () => {
    const r = await layoutFaults(dir, ['en/one.html', 'en/two.html'],
      undefined, { repeats: false });
    assert.deepEqual([...r.faults.values()].flat(), []);
  });
