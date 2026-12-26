// The roads of held-roads-testkit.mjs that run a whole loop: the build
// talks and the interaction trial.
import fs from 'node:fs';
import path from 'node:path';
import { page as buildPage, world } from './build-match-testkit.mjs';
import { buildRuled, buildTalks } from './build-talk.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { had, ruled } from './had-testkit.mjs';
import { put, rowsAt, tmp } from './held-roads-testkit.mjs';
import { trialOf } from './interaction-trial.mjs';

/** The maker is faulted on one build after another: the ruling stops the
 * build, a later build answers it, and a later one is stopped again. */
function build() {
  const w = world();
  let answers = false;
  const ask = async ({ task }) => ({ model: 'claude-opus-5-6', costUsd: 0,
    text: task.includes('"stands"') ? ruled('It does not stand.', false)
      : task.includes('this ruling') ? had('I have it.')
        : JSON.stringify({ settled: answers, words: 'Look again.' }) });
  const ctx = { file: w.file, jobNumber: 'J1',
    deps: { ask, jobsRoot: w.dir } };
  let n = 0;
  const built = async (why) => {
    put(path.join(w.dir, 'build', 'index.html'), buildPage(n += 1));
    const order = JSON.parse(fs.readFileSync(w.file, 'utf8'));
    order.records[0].finished = `r${n}`;
    put(w.file, order);
    await buildTalks(ctx, 'build-match', { record: `r|build|${n}`,
      holds: 'It matches now.', blame: why ? { 'web-developer': why } : {} });
  };
  return { hold: async () => {
    answers = false;
    await built('The headline differs.');
    await buildRuled(ctx, 'build-match', 'No build is left.');
  }, close: async () => {
    answers = true;
    await built();
  }, rows: () => rowsAt(w.file) };
}

function trial() {
  const dir = tmp();
  const file = put(path.join(dir, 'order.json'), { jobNumber: 'J1' });
  const built = path.join(dir, 'build', 'index.html');
  let score = 70;
  let n = 0;
  const show = () => put(built, '<!doctype html><html lang="en" dir="ltr">'
    + '<head><title>x</title></head><body><button id="s" style="width:'
    + `300px;height:200px;background:#12${n += 1}" onclick="this.style.`
    + "background='#f7c948'\">lamp</button></body></html>");
  const config = loopConfig();
  const deps = { loop: { ...config, reviewHold: { ...config.reviewHold,
    held: false, lifts: [] } }, ask: async (c) => ({ costUsd: 0,
    text: c.files ? JSON.stringify({ score, adjustments: score > 90 ? []
      : [{ what: 'ordinary', where: 'press', rule: 'the idea' }] })
      : c.task.startsWith('Rule on') ? ruled('Make it new.', false)
        : had('I have it.') }) };
  const plan = { picked: 'i1', ideas: [{ id: 'i1' }], plan: {},
    behaviours: [{ id: 'o', trigger: 'press', target: '#s' }] };
  let check;
  return { hold: async () => {
    // an acted ruling ends a trial's talk: held again is a new round
    fs.rmSync(path.join(dir, 'interaction-trial'),
      { recursive: true, force: true });
    score = 70;
    show();
    check = trialOf({ jobNumber: 'J1', order: {}, file }, deps, plan);
    await check(built);
    await check.close('it is ordinary');
  }, close: async () => {
    score = 95;
    show();
    await check(built);
  }, rows: () => rowsAt(file) };
}

export const LOOPS = { build, trial };
