// Guards the Insurance Brokers demo screens, kept with the app's screens:
// every picture exists at the right width, carries the Example mark,
// fits its viewport, and shows only example contact details.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'docs/briefs/site-v3-client/screens/insurance-brokers/demo';
const inv = JSON.parse(fs.readFileSync(path.join(DIR, 'inventory.json')));
const WIDTH = { desktop: 1440, phone: 390 };

test('a full set: 14 screens at both sizes, all ok', () => {
  assert.equal(inv.length, 28);
  for (const i of inv) {
    assert.equal(i.status, 'ok', `${i.name} ${i.size}`);
    assert.equal(i.product, 'insurance-brokers');
  }
});

test('each picture has the right width and the Example mark', () => {
  for (const i of inv) {
    const png = fs.readFileSync(path.join(DIR, i.file));
    assert.equal(png.readUInt32BE(16), WIDTH[i.size], i.file);
    assert.equal(i.marked, true, `${i.file} has no Example mark`);
    assert.equal(i.fits, true, `${i.file} overflows its width`);
  }
});

test('contact details are examples only', () => {
  for (const i of inv) {
    for (const m of i.text.match(/\S+@\S+/g) ?? [])
      assert.match(m, /\.example\b/, `${i.file}: ${m}`);
    for (const m of i.text.match(/\+971[\d ]{8,}/g) ?? [])
      assert.match(m, / 555 /, `${i.file}: ${m}`);
  }
});
