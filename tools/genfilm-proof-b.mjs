// The free proofs of parity-film-b (f-takes, f-finish, f-record): run
// the generated film's maker with fake doors that return real lavfi
// clips and print what it did. Run under tsx:
//   node --import tsx tools/genfilm-proof-b.mjs takes|finish|record
// No fal call, no key, no order: nothing leaves this machine.
import fs from 'node:fs';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { SPOKEN } from './lib/genfilm-fakes.mjs';
import { clip, proofPorts, tmpdir } from './lib/genfilm-proof-doors.mjs';
import { nextStep } from '../packages/media-gen/src/index.ts';

const say = (...a) => console.log(...a);
const ladder = (t) => nextStep(t, { total: 1, unit: 'usd' });

async function takes() {
  const log = []; const dir = tmpdir('takes-');
  // take 1 of the spoken shot is 8 s long where 4 s were asked
  const shot = (a, n) => clip({ secs: n === 1 ? 8 : a.seconds });
  const d = { ...proofPorts(log, { shot }), ladder };
  const film = { ...SPOKEN, retry: true };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d });
  if (r.error) throw new Error(r.error);
  say('film ask: spoken shot s1 (4 s asked), silent shot s2, retry:true');
  say('calls:', log.map((l) => l.name).join(' '));
  say('shot prompts:');
  for (const l of log.filter((x) => x.name === 'shot')) {
    say(`  ${l.arg.seconds} s: ...${l.arg.prompt.slice(0, 120)}`);
  }
  say('shots:', JSON.stringify(r.shots, null, 1));
  say('files kept:', fs.readdirSync(dir).sort().join(' '));
  say('more (zip):', JSON.stringify(r.more));
  say('spend USD:', r.spendUsd);
}

const which = { takes };
const f = which[process.argv[2]];
if (!f) { console.error('takes|finish|record'); process.exit(2); }
await f();
export { say, path };
