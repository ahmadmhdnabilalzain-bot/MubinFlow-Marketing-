// 4zd: our real screen is laid onto a photographed blank monitor by the
// renderer, in perspective and under the photograph's own light.
import { createRequire } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import { findScreens, pinMonitors, pinScreens }
  from './lib/social-pin-screen.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const QUAD = [[120, 90], [430, 130], [420, 330], [130, 300]];
const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();
const photo = () => png(`<svg xmlns="http://www.w3.org/2000/svg" width="640"
  height="480"><rect width="640" height="480" fill="#1a2233"/>
  <linearGradient id="g"><stop offset="0" stop-color="#f4f4f4"/>
  <stop offset="1" stop-color="#cccccc"/></linearGradient>
  <polygon points="${QUAD.join(' ')}" fill="url(#g)"/></svg>`);
const screen = () => png(`<svg xmlns="http://www.w3.org/2000/svg" width="300"
  height="200"><rect width="300" height="200" fill="#ffffff"/>
  <rect width="150" height="200" fill="#c02020"/></svg>`);
const at = async (image, x, y) => {
  const { data, info } = await sharp(image).raw()
    .toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * info.channels;
  return [...data.subarray(i, i + 3)];
};

test('the corners of a blank screen are found', async () => {
  const [quad, ...more] = await findScreens(await photo());
  assert.equal(more.length, 0);
  quad.forEach((p, i) => assert.ok(Math.hypot(p[0] - QUAD[i][0],
    p[1] - QUAD[i][1]) < 4, `${p} for ${QUAD[i]}`));
});

test('the screen is laid in perspective under the photo\'s light',
  async () => {
    const base = await photo();
    const out = await pinScreens(base, [{ corners: QUAD,
      screen: await screen() }]);
    const [r, g] = await at(out, 170, 200);
    assert.ok(r > 140 && g < 60, `red half: ${r},${g}`);
    const right = await at(out, 390, 230);
    assert.ok(Math.abs(right[0] - (await at(base, 390, 230))[0]) < 6,
      'white keeps the photograph\'s shading');
    assert.deepEqual(await at(out, 40, 40), await at(base, 40, 40));
    assert.deepEqual(await at(out, 425, 90), await at(base, 425, 90));
  });

test('corners that make no screen are refused', async () => {
  await assert.rejects(pinScreens(await photo(), [{ corners: [[0, 0],
    [900, 0], [900, 90], [0, 90]], screen: await screen() }]), /corner/);
});

test('a tall screen is cut to the monitor\'s shape, never squashed',
  async () => {
    const tall = await png(`<svg xmlns="http://www.w3.org/2000/svg"
      width="300" height="900"><rect width="300" height="900" fill="#fff"/>
      <rect y="220" width="300" height="680" fill="#2030c0"/></svg>`);
    const out = await pinScreens(await photo(), [{ corners: QUAD,
      screen: tall }]);
    const [r, , b] = await at(out, 275, 200);
    assert.ok(r > 150 && b > 150, `the top of it, white: ${r},${b}`);
  });

test('a covered corner is not guessed: it has to be marked', async () => {
  const covered = await png(`<svg xmlns="http://www.w3.org/2000/svg"
    width="640" height="480"><rect width="640" height="480" fill="#1a2233"/>
    <rect x="50" y="50" width="480" height="300" fill="#e8e8e8"/>
    <rect x="460" y="290" width="110" height="180" rx="30"
    fill="#3a2a22"/></svg>`);
  assert.deepEqual(await findScreens(covered), []);
});

test('monitors take our screens and invented systems, left to right',
  async () => {
    const base = await photo();
    const out = await pinMonitors(base, [{ form: { title: 'CRM',
      fields: [['Client', 'Example Trading']] } }]);
    assert.notDeepEqual(await at(out, 200, 140), await at(base, 200, 140));
    await assert.rejects(pinMonitors(base, [{ screen: await screen() },
      { screen: await screen() }]), /2 monitors[\s\S]*1[\s\S]*corners/);
    const marked = await pinMonitors(base, [{ screen: await screen(),
      corners: QUAD }]);
    assert.ok((await at(marked, 170, 200))[1] < 60);
  });
