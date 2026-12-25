// LEDGER 4zj: a shot refused for looking made is not kept as paid for.
// The next run buys that shot alone, told the judge's reason; the voice
// and the accepted shots stay. Doors and judge are stand-ins.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const { makeGenFilm } = await import('./lib/social-genfilm.mjs');
const { fakePorts, SPOKEN } = await import('./lib/genfilm-fakes.mjs');

const BOUGHT = ['speech', 'shot', 'music'];
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ref-'));
let serial = 0;

// every answer and every last frame is its own picture, as in life
function doors(log, judged, no = []) {
  const d = fakePorts(log);
  const own = (name, f) => async (...a) => {
    log.push({ name, arg: a[0] });
    return f(...a);
  };
  return { ...d,
    shot: own('shot', async (a) => ({ costUsd: 0.2,
      bytes: Buffer.from(`mp4 ${a.shot} ${serial += 1}`) })),
    lastFrame: own('lastFrame', async (_f, out) => fs.writeFileSync(out,
      `frame of ${fs.readFileSync(_f)}`)),
    looksReal: async (file) => {
      const shot = /-(s\d)\.mp4$/.exec(file)[1];
      judged.push(shot);
      return no.includes(shot) ? { believed: false,
        change: 'pores and uneven skin tone' } : { believed: true };
    } };
}

async function run(dir, no, film = SPOKEN) {
  const log = [], judged = [];
  const got = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d: doors(log, judged, no) });
  const bought = log.filter((l) => BOUGHT.includes(l.name));
  return { got, judged, bought,
    names: bought.map((l) => l.arg?.shot ?? l.name) };
}

test('4zj: after a no to s1 the next run buys s1 and nothing else',
  async () => {
    const dir = tmp();
    const one = await run(dir, ['s1']);
    assert.match(one.got.error, /shot s1 looks made/);
    assert.deepEqual(one.names, ['speech', 's1', 's2']);
    const two = await run(dir, []);
    assert.equal(two.got.error, undefined);
    assert.deepEqual(two.names, ['s1']);
    assert.match(two.bought[0].arg.prompt, /pores and uneven skin tone/);
    // an accepted shot is not judged, and so not paid for, again
    assert.deepEqual(two.judged, ['s1']);
    // and a run after that buys nothing
    assert.deepEqual((await run(dir, [])).names, []);
  });

const SILENT = { shots: [{ scene: 'a baker lifts a tray', seconds: 3 },
  { scene: 'a tray of loaves', seconds: 3 },
  { scene: 'a shop door opens', seconds: 3 }],
prepared: { beatSheet: { kind: 'trailer', acts: [{ act: 1,
  shots: ['s1', 's2'] }, { act: 2, shots: ['s3'] }] } },
title: { words: 'x', style: 'futura', brand: { primary: '#000000',
  accent: '#FFFFFF' } } };
// the title rule has its own tests: here the film needs none
const PLAIN = { ...SILENT, title: undefined,
  prepared: { beatSheet: { ...SILENT.prepared.beatSheet, kind: 'social' } } };

test('replaces "bought anew each time": a refused shot is remade once, and '
  + 'on the same inputs never bought again', async () => {
  const dir = tmp();
  assert.deepEqual((await run(dir, ['s2'], PLAIN)).names,
    ['s1', 's2', 's3']);
  const two = await run(dir, ['s2'], PLAIN);
  assert.deepEqual(two.names, ['s2']);
  assert.match(two.got.error, /no director seat/);
  for (let i = 0; i < 6; i++) {
    assert.deepEqual((await run(dir, ['s2'], PLAIN)).names, [], `run ${i}`);
  }
});

// each take of s2 is refused until `good` words are asked
async function mended(dir, film, no, direct) {
  const log = [], judged = [], asked = [];
  const d = doors(log, judged, []);
  const got = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d: { ...d, direct: async (a) => { asked.push(a);
      return direct(asked.length, a); },
    looksReal: async (f) => (no(f, log) ? { believed: false,
      change: `tell ${asked.length}` } : { believed: true }) } });
  return { got, asked, bought: log.filter((l) => l.name === 'shot')
    .map((l) => l.arg) };
}
const s2 = (file) => /-s2\.mp4$/.test(file);

test('4zj: refused twice, the director is told both takes\' faults and '
  + 'rewrites; nobody is waited for', async () => {
  const dir = tmp();
  await mended(dir, PLAIN, s2, () => ({}));
  const r = await mended(dir, PLAIN, (f, log) => s2(f)
    && !log.some((l) => /warm oven light/.test(l.arg?.prompt ?? '')),
  () => ({ scene: 'a tray of loaves in warm oven light', why: 'less gloss' }));
  assert.equal(r.got.error, undefined, r.got.error);
  assert.equal(r.asked.length, 1);
  assert.equal(r.asked[0].faults.length, 2);
  assert.deepEqual(r.bought.map((a) => a.shot), ['s2', 's2']);
  assert.match(r.bought[1].prompt, /warm oven light/);
  const calls = r.got.paidCalls.filter((c) => c.what === 'shot s2');
  assert.match(calls.at(-1).changed.join(), /prompt.*director: less gloss/);
  // and a rerun takes the same road and buys nothing
  const again = await mended(dir, PLAIN, () => false, () => ({}));
  assert.deepEqual(again.bought, []);
});

test('4zj: two rewrites at most, then another shot of the beat serves it',
  async () => {
    const dir = tmp();
    await mended(dir, PLAIN, s2, () => ({}));
    const words = (n) => ({ scene: `a tray of loaves, take ${n}` });
    const r = await mended(dir, PLAIN, s2, words);
    assert.equal(r.got.error, undefined, r.got.error);
    assert.equal(r.asked.length, 2);
    // one remake and two rewrites; no fifth take
    assert.deepEqual(r.bought.map((a) => a.shot), ['s2', 's2', 's2']);
    assert.equal(r.got.shots.find((x) => x.id === 's2').replacedBy, 's1');
    for (let i = 0; i < 6; i++) {
      const again = await mended(dir, PLAIN, s2, words);
      assert.deepEqual(again.bought, [], `run ${i}`);
      assert.equal(again.got.error, undefined, again.got.error);
    }
  });

test('4zj: with no other shot in its beat the film is held, and the '
  + 'director must change something', async () => {
  const dir = tmp();
  const no = (f) => /-s3\.mp4$/.test(f);
  await mended(dir, PLAIN, no, () => ({}));
  const r = await mended(dir, PLAIN, no, (n) => ({ scene: `a door, ${n}` }));
  assert.match(r.got.error, /no other planned shot serves its beat/);
  const other = tmp();
  await mended(other, PLAIN, no, () => ({}));
  assert.match((await mended(other, PLAIN, no, () => ({}))).got.error,
    /changed nothing/);
});

test('5av: the director may only pick the other model', async () => {
  const dir = tmp();
  await mended(dir, PLAIN, s2, () => ({}));
  const r = await mended(dir, PLAIN, s2, () => ({ model: 'sora' }));
  assert.match(r.got.error, /not allowed: sora/);
});

test('4zj: the real director is told the faults and answers in JSON',
  async () => {
    const { directDoor } = await import('./lib/social-genfilm-mend.mjs');
    let task = '';
    const door = directDoor({ model: 'm', ask: async (a) => { task = a.task;
      return { text: 'ok {"scene":"b","why":"w"}' }; } });
    assert.deepEqual(await door({ shot: 's1', scene: 'a', model: 'happy_wan',
      faults: ['waxy skin', 'dead eyes'], models: ['happy_wan'] }),
    { scene: 'b', why: 'w' });
    assert.match(task, /- waxy skin\n- dead eyes/);
  });

test('4zj: a remade take with the very same bytes still counts as the '
  + 'second', async () => {
  const dir = tmp();
  const log = [];
  const same = async () => {
    const d = doors(log, [], ['s2']);
    return makeGenFilm({ w: { film: PLAIN }, plate: Buffer.from('p'),
      id: 'p1', dir, d: { ...d, shot: async (a) => { log.push({
        name: 'shot', arg: a });
      return { costUsd: 0.2, bytes: Buffer.from(`mp4 ${a.shot}`) }; } } });
  };
  for (let i = 0; i < 8; i++) await same();
  assert.equal(log.filter((l) => l.name === 'shot'
    && l.arg?.shot === 's2').length, 2);
});
