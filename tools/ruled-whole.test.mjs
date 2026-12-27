// Three roads run whole, in English and in Arabic: a page, a film script
// and a picture. After "does not stand" the maker's seat is read at its
// call: the manager's words whole and the refused work, its first, middle
// and last line.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { trialOf } from './lib/interaction-trial.mjs';
import { settleScript } from './lib/social-film-talk.mjs';
import { fileBeat } from './templates-beat.mjs';

const LANGS = {
  en: { lines: ['FIRST line of the work.', 'MIDDLE line of the work.',
    'LAST line of the work.'], ruling: 'Do not let it stand. '
    + `${'One point of the ruling. '.repeat(100)}THE-LAST-SENTENCE.` },
  ar: { lines: ['السطر الأول من العمل.', 'السطر الأوسط من العمل.',
    'السطر الأخير من العمل.'], ruling: 'لا يبقى العمل كما هو. '
    + `${'نقطة من نقاط الحكم. '.repeat(100)}هذه هي الجملة الأخيرة.` },
};

const temp = (t, name) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), name));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

/** Every one of `parts` is in `got`, and `got` is there at all. */
const whole = (got, parts) => {
  assert.ok(got, 'no maker was asked after the ruling');
  for (const p of parts) assert.ok(got.includes(p), `missing: ${p}`);
};

/** The trial's director: every page is faulted, the ruling is against. */
const director = (ruling) => async (q) => ({ costUsd: 0, text: q.files
  ? '{"score":60,"adjustments":[{"what":"flat","where":"press",'
    + '"rule":"idea"}]}'
  : q.task.startsWith('Rule on') ? ruled(ruling, false) : had('I have it') });

async function page(t, { lines, ruling }) {
  const dir = temp(t, 'whole-page-');
  const frame = path.join(dir, 'f.png');
  fs.writeFileSync(frame, 'x');
  const c = loopConfig();
  const check = trialOf({ jobNumber: 'INT-w', order: {} }, {
    jobsRoot: dir, film: async () => [frame], ask: director(ruling),
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } } },
  { plan: {}, behaviours: [] });
  const file = path.join(dir, 'build', 'index.html');
  fs.mkdirSync(path.dirname(file));
  let faults = [];
  const asked = [];
  // as the build loop does: the next page is asked with the last faults
  for (let n = 1; n <= 4; n += 1) {
    asked.push(`Make the page. ${faults.join('; ')}`);
    fs.writeFileSync(file, `<p>page ${n}</p>\n${lines.join('\n')}`);
    faults = await check(file);
  }
  return asked[3];
}

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves by six' }] },
  facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const script = ([first, middle, last]) => ({ caption: first,
  motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot({ happens: middle }), shot(),
    shot({ motif: false }), shot({ motif: false, seconds: 4, sound: last,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const READING = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: false, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' };

async function film(t, { lines, ruling }) {
  const made = script(lines);
  const ask = async ({ task }) => {
    if (task.includes('you have this ruling')) return { text: had('Yes.') };
    if (task.includes('did not agree')) {
      return { text: ruled(ruling, false) };
    }
    if (task.includes('Confirm or not')) {
      return { text: '{"settled":false,"words":"Not yet."}' };
    }
    return { text: task.startsWith('You are the buyer')
      ? JSON.stringify(READING) : 'Keep the last line as it is.' };
  };
  const asked = [];
  const write = async (task) => {
    asked.push(task);
    return JSON.stringify(made);
  };
  await settleScript({ ask, write, brief: BRIEF,
    got: { script: made, base: '', reading: READING } }).catch(() => {});
  return asked.find((x) => x.includes('the manager ruled'));
}

/** The three stills of our piece: the first, the middle and the last. */
const STILLS = ['first', 'middle', 'last'].map((n, i) =>
  ({ name: `ours-${n}.png`, bytes: new Uint8Array([i + 1]) }));

async function picture(t, { ruling }) {
  const file = path.join(temp(t, 'whole-pic-'), 'v.json');
  process.env.MF_JOBS_ROOT = temp(t, 'whole-jobs-');
  const asked = [];
  const say = async (who, c) => {
    if (c.task.startsWith('The manager ruled')) {
      asked.push(c);
      return '{"takes":true,"words":"I will move it."}';
    }
    if (c.task.startsWith('Rule on')) return ruled(ruling, false);
    return c.task.includes('"settled"')
      ? '{"settled":true,"words":"Right."}' : had('I have it');
  };
  for (let n = 1; n <= 4; n += 1) {
    await fileBeat(file, { template: 't', round: n, rival: { slug: 'r' },
      outcome: 'lose', reasons: { verdict: ['weak type'] } }, say, STILLS);
  }
  process.exitCode = 0;
  return asked[0];
}

for (const [lang, work] of Object.entries(LANGS)) {
  test(`a page, ${lang}: the next build is told all of it`, async (t) => {
    whole(await page(t, work), [work.ruling, '<p>page 3</p>', ...work.lines]);
  });

  test(`a film script, ${lang}: the writer is told all of it`, async (t) => {
    whole(await film(t, work), [work.ruling, ...work.lines]);
  });

  test(`a picture, ${lang}: the maker has all of it`, async (t) => {
    const got = await picture(t, work);
    whole(got?.task, [work.ruling, 'weak type']);
    assert.deepEqual(got.files.map((f) => f.name), STILLS.map((s) => s.name));
    assert.deepEqual(got.files.map((f) => f.bytes), STILLS.map((s) =>
      s.bytes));
  });
}
