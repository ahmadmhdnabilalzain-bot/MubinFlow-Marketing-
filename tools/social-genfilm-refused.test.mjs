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

const BOUGHT = ['speech', 'shot', 'music', 'dubRelip'];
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

test('4zj: a silent shot refused twice is bought anew each time, alone',
  async () => {
    const film = { shots: [{ scene: 'a baker lifts a tray', seconds: 3 },
      { scene: 'a tray of loaves', seconds: 3 },
      { scene: 'a shop door opens', seconds: 3 }] };
    const dir = tmp();
    assert.deepEqual((await run(dir, ['s2'], film)).names,
      ['s1', 's2', 's3']);
    assert.deepEqual((await run(dir, ['s2'], film)).names, ['s2']);
    const last = await run(dir, [], film);
    assert.deepEqual(last.names, ['s2']);
    assert.equal(last.got.error, undefined);
  });
