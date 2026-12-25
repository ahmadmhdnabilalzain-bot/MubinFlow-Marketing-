// 5bb: the design records one of live 3D, film or 3D made in advance; the
// build's plan comes from that record and the order's own make records.
import { fileTestModel } from './lib/motion-model-testfile.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { askRich } from './lib/rich-ask.mjs';
import { buildPlanProblems, designRich, PLAN_FILE, planFromRecords,
  richProblems, writePlan } from './lib/rich-media-record.mjs';

// the maker's seat takes what it is given
const yes = async () => '{"settled":true,"words":"I work from it."}';

const refs = ['https://example.com/'];
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rich-'));
const put = (dir, name, text) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, text);
  return f;
};
const design = (kind) => ({ artifact: 'website-design', kind: 'make',
  richMedia: { routes: [{ kind, why: 'the offer is a process' }],
    references: refs } });
const motion = (file, more = {}) => ({ artifact: 'website-motion',
  kind: 'make', files: [file], costUsd: 0.4, ...more });

test('a design with none of the three is refused', () => {
  assert.match(richProblems(undefined)[0], /names none of live-3d/);
  assert.match(richProblems({ routes: [{ kind: 'slideshow', why: 'x' }],
    references: refs })[0], /"slideshow" is none of/);
  assert.match(richProblems({ routes: [{ kind: 'film' }],
    references: refs })[0], /says no why/);
  assert.match(richProblems({ routes: [{ kind: 'film', why: 'x' }] })[0],
    /reference sites/);
  assert.deepEqual(richProblems(design('film').richMedia), []);
});

test('film: the plan names the record that made the file and its spend',
  () => {
    const src = put(temp(), 'a.mp4', 'film-bytes');
    const site = temp();
    put(site, 'a.mp4', 'film-bytes');
    const order = { records: [design('film'), motion(src)] };
    assert.deepEqual(writePlan(order, site), []);
    const plan = JSON.parse(fs.readFileSync(path.join(site, PLAN_FILE)));
    assert.deepEqual(plan.routes[0].files, ['a.mp4']);
    assert.match(plan.routes[0].from, /website-motion record.*0\.4 USD/);
    assert.deepEqual(plan.references, refs);
    assert.deepEqual(buildPlanProblems(order, site), []);
    put(site, PLAN_FILE, '{}');
    assert.match(buildPlanProblems(order, site)[0], /is not what/);
  });

test('a build that differs from the design is refused', () => {
  const site = temp();
  put(site, 'a.mp4', 'a stock clip');
  const film = planFromRecords({ records: [design('film')] }, site);
  assert.match(film.problems.join('\n'), /no film file made for this order/);
  assert.match(film.problems.join('\n'), /no record of this order made/);
  const live = planFromRecords({ records: [design('live-3d')] }, site);
  assert.match(live.problems.join('\n'),
    /holds no WebGL scene of a real model/);
  assert.equal(fs.existsSync(path.join(site, PLAN_FILE)), false);
});

test('made-3d needs a record that names what it was rendered from', () => {
  const src = put(temp(), 'a.webp', 'still');
  const site = temp();
  put(site, 'a.webp', 'still');
  const records = [design('made-3d'), motion(src)];
  assert.match(planFromRecords({ records }, site).problems[0],
    /no made-3d file/);
  // turned: a render now stands only on models that carry their record
  const dir = temp();
  const glb = put(dir, 'model.glb', 'mesh');
  records[1].renderedFrom = put(dir, 'scene.json',
    JSON.stringify({ objects: [{ id: 'a', model: glb }] }));
  assert.match(planFromRecords({ records }, site).problems[0],
    /unfiled, refused/);
  // a record typed by hand, right checksum and all, is refused: it
  // names no paid mesh call on a usage record
  fileTestModel(glb);
  const good = JSON.parse(fs.readFileSync(path.join(dir,
    'model.record.json'), 'utf8'));
  put(dir, 'model.record.json', JSON.stringify({ ...good, call: 'typed' }));
  assert.match(planFromRecords({ records }, site).problems[0],
    /hand-written, refused/);
  put(dir, 'model.record.json', JSON.stringify(good));
  assert.deepEqual(planFromRecords({ records }, site).problems, []);
});

test('the latest design record stands', () => {
  const order = { records: [design('film'), design('live-3d')] };
  assert.equal(designRich(order).routes[0].kind, 'live-3d');
});

test('the design seat is asked, and a bad answer refuses the step',
  async () => {
    const answer = (text) => async () => ({ text, costUsd: 0.01 });
    const good = await askRich({ name: 'x' },
      answer(JSON.stringify(design('film').richMedia)), undefined, undefined,
      { say: yes });
    assert.equal(good.richMedia.routes[0].kind, 'film');
    const bad = await askRich({ name: 'x' }, answer('{"routes":[]}'));
    assert.match(bad.refusal, /names none/);
  });

test('5bb: the design carries what the client chose', () => {
  const site = temp();
  const order = { motion: { motion: 'film' },
    records: [design('live-3d')] };
  assert.match(planFromRecords(order, site).problems.join('\n'),
    /the client chose film and the design does not name it/);
});
