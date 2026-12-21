// Review of the bake blocks (w-review web): a picture the build cannot
// read is a named fault of the page, never a crash of the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';

const ramp = { id: 'test-ramp', standIn: false, async run(image) {
  return { width: image.width, height: image.height,
    data: new Float32Array(image.width * image.height) };
} };

test('a depth-relight picture that is not a picture is a fault',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rw-bake-'));
    fs.mkdirSync(path.join(dir, 'media'));
    fs.writeFileSync(path.join(dir, 'media/lamp.png'), 'not a png');
    const html = '<!doctype html><html lang="en" dir="ltr"><head><title>T'
      + '</title></head><body><h1>Majlis Lamps</h1><div data-mf-block='
      + '"depth-relight" data-mf-props=\'{"light":"point"}\'><img src='
      + '"media/lamp.png" alt="A brass lamp"></div></body></html>';
    const r = await assemble(html, { dir, files: ['media/lamp.png'],
      depthModel: ramp });
    assert.equal(r.ok, false);
    assert.ok(r.faults.some((f) => /depth-relight/.test(f)),
      JSON.stringify(r.faults));
  });
