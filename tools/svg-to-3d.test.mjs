import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Refusal, main, markProblems, svgToGlb } from './svg-to-3d.mjs';
import { glbJson, finishProblems, groundGap } from
  './lib/asset-3d/glb-check.mjs';
import { readParts } from './lib/glb-read.mjs';
import { groundReport } from './lib/model-metrics.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" `
  + `viewBox="0 0 100 100">${body}</svg>`;
// A small hand-made mark: a ring (square with a hole) and a bar beside it.
const MARK = svg('<path fill="#0b3d2e" d="M10 20H50V80H10Z M20 35V65H40V35Z"/>'
  + '<rect x="58" y="20" width="32" height="60" fill="#c8a24a"/>');

/** The glb with its json chunk replaced (lengths fixed). */
function repack(glb, json) {
  const old = glb.readUInt32LE(12);
  let text = Buffer.from(JSON.stringify(json));
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]);
  const head = Buffer.from(glb.subarray(0, 20));
  head.writeUInt32LE(12 + 8 + text.length + (glb.length - 20 - old), 8);
  head.writeUInt32LE(text.length, 12);
  return Buffer.concat([head, text, glb.subarray(20 + old)]);
}

test('a client mark becomes a glb that stands on the ground', async () => {
  const { glb, report } = await svgToGlb(MARK, { size: 0.3 });
  assert.ok(Math.abs(groundGap(glb)) < 1e-6);
  assert.deepEqual(finishProblems(glb, { tris: report.triangles }), []);
  const g = groundReport(readParts(glb));
  assert.equal(g.separateBase, true);
  assert.deepEqual(g.floating, []);
  assert.ok(g.gap < g.tolerance && g.sunk < g.tolerance);
  assert.equal(report.parts, 3);
  assert.equal(glbJson(glb).materials.length, 3);
});

test('the glb stays inside the model budget', async () => {
  const { glb, report } = await svgToGlb(MARK);
  assert.ok(report.triangles < 40000);
  assert.ok(glb.length < 1_500_000);
});

test('flat pose lies on the ground, every piece touching it', async () => {
  const { glb, report } = await svgToGlb(MARK, { pose: 'flat', depth: 0.03 });
  assert.equal(report.parts, 2);
  assert.ok(Math.abs(groundGap(glb)) < 1e-6);
  assert.deepEqual(markProblems(glb, report), []);
});

test('planted: a piece that does not touch the base is refused', async () => {
  const dot = svg('<rect x="40" y="40" width="20" height="50" fill="#000"/>'
    + '<rect x="40" y="5" width="20" height="20" fill="#000"/>');
  await assert.rejects(svgToGlb(dot), (e) => e instanceof Refusal
    && /does not touch the base.*--pose flat/.test(e.message));
  const flat = await svgToGlb(dot, { pose: 'flat' });
  assert.equal(flat.report.parts, 2);
});

test('planted: a floating glb and one over budget are named', async () => {
  const { glb, report } = await svgToGlb(MARK, { pose: 'flat' });
  assert.match(markProblems(glb, { ...report, triangles: 90000 })[0],
    /90000 triangles over 40000/);
  const json = glbJson(glb);
  json.nodes.find((n) => n.mesh !== undefined).translation = [0, 0.02, 0];
  const raised = repack(glb, json);
  assert.match(markProblems(raised, report).join(), /off the ground/);
  for (const n of json.nodes) {
    if (n.mesh !== undefined) n.translation = [0, 0.02, 0];
  }
  assert.match(markProblems(repack(glb, json), report).join(),
    /gap under the object/);
});

test('a mark that cannot be extruded is refused in plain words', async () => {
  for (const [body, want] of [
    ['<text x="5" y="50">Logo</text>', /<text>.*plain shapes/],
    ['<circle cx="50" cy="50" r="30" fill="none" stroke="#000"/>',
      /no filled shape/],
    ['<rect width="20" height="20" fill="#000" transform="rotate(20)"/>',
      /transform/],
    ['<polygon points="0,0 100,100 100,0 0,100" fill="#000"/>',
      /crosses itself|no filled shape/],
  ]) {
    await assert.rejects(svgToGlb(svg(body)), (e) => e instanceof Refusal
      && want.test(e.message));
  }
});

test('the command writes the glb, or says why it refused', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'svg3d-'));
  const ok = path.join(dir, 'mark.svg'), bad = path.join(dir, 'bad.svg');
  fs.writeFileSync(ok, MARK);
  fs.writeFileSync(bad, svg('<text>x</text>'));
  const log = console.log, err = console.error;
  console.log = () => {};
  const said = [];
  console.error = (m) => said.push(m);
  try {
    assert.equal(await main([ok, '--size', '0.2']), 0);
    assert.equal(await main([bad]), 1);
    assert.equal(await main([]), 2);
  } finally { console.log = log; console.error = err; }
  assert.ok(fs.statSync(path.join(dir, 'mark.glb')).size > 1000);
  assert.ok(!fs.existsSync(path.join(dir, 'bad.glb')));
  assert.match(said[0], /^refused: /);
});
