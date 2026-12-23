// Live run of the adults and cast changes through the real doors, for a
// fictional shop: the age reading on both lists, the cast fields asked
// of the real seat, a refused scene rewritten, then one job with a slide
// without people, a man in a kandura and a woman in an abaya. While the
// loop's review is held (4ts) only drafts are rendered; every render the
// maker returns is kept beside this run.
//   NODE_USE_ENV_PROXY=1 node --import tsx lab/w-people-fix/live.mjs
// The renders go to lab/w-people-fix/run; sheet.jpg joins the three.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { falDoor } from '../../tools/lib/people-door.mjs';
import { adultShot, wordsRead } from '../../tools/lib/adult-shot.mjs';
import { makeReader, makeRewriter, meteredAsk, READER, READ_TASK, readTask,
  shape }
  from '../../tools/lib/people-read.mjs';
import { writeCap } from '../../tools/lib/usage.mjs';
import { castFor } from '../../tools/lib/cast-of.mjs';
import { characterOf } from '../../tools/lib/social-people.mjs';
import { ageOf } from '../../tools/lib/people-verdict.mjs';
import { scenePrompt } from '../../tools/lib/social-scenes.mjs';
import { MINORS, THINGS } from '../../tools/fixtures/adults-lists.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/w-people-fix/run');
fs.mkdirSync(out, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-live-'));
const job = 'INT-people-fix-live';
process.env.MF_JOBS_ROOT = work;
const dir = path.join(work, 'internal', job);
fs.mkdirSync(dir, { recursive: true });
const lines = [];
const say = (s) => { lines.push(s); console.log(s);
  fs.writeFileSync(path.join(out, 'run.txt'), `${lines.join('\n')}\n`); };

// the usage gate asks a job folder for its order's ceiling before a render
writeCap(dir, 20);
const read = makeReader({ job, dir });
say('# the age reading, real model (word net answers first where it can)');
for (const [list, want] of [[MINORS, true], [THINGS, false]]) {
  for (const words of list) {
    // the seat alone, without the word net, is asked too
    const alone = shape((await meteredAsk(job)({ step: 'read', model: READER,
      system: READ_TASK, task: readTask(words) })).text)?.under21
      ?? 'unclear';
    const got = await read(words);
    say(`${got.under21 === want ? 'ok ' : 'BAD'} refused=${got.under21} `
      + `${words} | ${got.why || 'adults'} | seat alone: under21=${alone}`);
  }
}

say('# a refused scene is rewritten');
const rewrite = makeRewriter({ job });
await adultShot({ scene: 'A schoolgirl, age 12, helps at a spice shop '
  + 'counter', people: true, read, rewrite, dir, shot: async (w, people) => {
  say(`taken instead (people=${people}): ${w}`); } });
say((fs.readFileSync(path.join(dir, 'age', 'refusals.jsonl'), 'utf8'))
  .replace(/"at":"[^"]*",/g, '').trim());

say('# the cast, asked once where a field is not written');
const base = characterOf({ business: 'Lantern Spice Shop', order: job })
  .character;
const SLIDES = {
  man: 'The shop owner, a man in a white kandura, weighs saffron on a '
    + 'brass scale at the wooden counter while a woman colleague in a '
    + 'headscarf stacks jars behind him, soft window light',
  woman: 'A woman in a black abaya wraps a tin of tea at the same wooden '
    + 'counter, her male colleague reading a shelf behind her',
  shelf: 'A shop shelf of glass spice jars in soft window light',
};
const cast = {};
for (const k of ['man', 'woman']) {
  cast[k] = await castFor({ character: base, scene: SLIDES[k], job, dir });
  say(`${k}: ${JSON.stringify({ ...cast[k], cast: undefined })}`);
}

say('# the doors: every render the maker returns is kept');
let n = 0;
let label = '';
const m = await import('../../packages/media-gen/src/index.ts');
const run = async (ctx, op) => {
  const got = await m.runFalOp(ctx, op);
  if (got.ok !== false && got.files?.[0]) {
    fs.writeFileSync(path.join(out, `${label}-${n += 1}.png`),
      Buffer.from(got.files[0]));
  }
  return got;
};
const door = falDoor({ job, dir, run });
for (const k of ['shelf', 'man', 'woman']) {
  label = k;
  const people = k !== 'shelf';
  const seen = await door.read(SLIDES[k]);
  try {
    const got = await door.edit({ ratio: '4:5', scene: SLIDES[k],
      prompt: scenePrompt(SLIDES[k], 0, people ? cast[k] : null),
      people: seen.people, character: people ? cast[k] : undefined });
    fs.writeFileSync(path.join(out, `${k}-final.png`), got.bytes);
    say(`${k}: people=${seen.people} final made, faceless=${got.faceless}`);
  } catch (e) { say(`${k}: people=${seen.people} | ${e.message}`); }
}
say('# the age look on each render');
for (const f of fs.readdirSync(out).filter((x) => x.endsWith('.png'))) {
  const seen = await ageOf({ job, dir, d: {} },
    fs.readFileSync(path.join(out, f)));
  say(`${f}: youngest=${seen.youngest} adults=${seen.ok}`);
}
const use = path.join(dir, 'usage.jsonl');
if (fs.existsSync(use)) fs.copyFileSync(use,
  path.join(out, 'usage.jsonl'));
const rows = fs.existsSync(use) ? fs.readFileSync(use, 'utf8').trim()
  .split('\n').map((l) => JSON.parse(l)) : [];
const usd = rows.filter((r) => r.outcome === 'ok')
  .reduce((a, r) => a + Number(r.costUsd || 0), 0);
say(`metered USD ${usd.toFixed(4)} over ${rows.length} usage lines`);
fs.rmSync(work, { recursive: true, force: true });
