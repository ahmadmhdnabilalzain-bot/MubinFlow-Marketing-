// `visual-flow.mjs cards <order.json> --preflight | --rehearse | --paid`
// (LEDGER 4yg, stage 1): the card path's command. --preflight prints
// what a run is expected to cost, with no call. --rehearse runs the
// whole path on recorded stand-ins at USD 0. --paid asks the models
// (the one place this path reaches the network) and needs a job number;
// nothing paid runs without it. `--out <file>` files the record.
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { standInAsk } from './cards-standin.mjs';
import { preflight, runCards } from './cards-run.mjs';
import { papersUnread } from './needed-file.mjs';

const RUNTIME = JSON.parse(fs.readFileSync(new URL(
  '../../org/runtime.json', import.meta.url), 'utf8')).models;

/** The two models of the card path: the creative director's seat, from
 * org/runtime.json, and the loop's Sonnet draft model (4ty, 5dh). */
export const modelsOf = () => ({ cd: RUNTIME['creative-director'],
  sonnet: loopModels(loopConfig()).draft });

/** Whether `out` holds a paid record, or one that cannot be read. */
const holdsPaid = (out) => {
  if (!out || !fs.existsSync(out)) return false;
  try {
    return JSON.parse(fs.readFileSync(out, 'utf8')).mode === 'paid';
  } catch { return true; }
};

const file = (out, rec) => {
  if (!out) return;
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(rec, null, 2)}\n`);
};

const brief = (r) => `${r.status.toUpperCase()}: ${r.kept.length} cards `
  + `kept of ${r.drafted} drafted in ${r.rounds} round(s); shown ${
    r.shown.join(', ')}; spare ${r.spare}; sheet ${r.sheetBytes} bytes; `
  + `cost USD ${r.costUsd}`;

/** The command. `io`: { read } (the order's reader). */
export async function cardsCommand(orderFile, opts, io) {
  const order = io.read(orderFile);
  const models = modelsOf();
  if ((opts.preflight || opts.paid !== true) && holdsPaid(opts.out)) {
    console.log('REFUSED: --out holds a paid record; name another file');
    process.exitCode = 1;
    return;
  }
  if (opts.preflight) {
    const p = preflight(order, models);
    file(opts.out, p);
    console.log(JSON.stringify(p, null, 2));
    return;
  }
  const paid = opts.paid === true;
  if (!opts.rehearse && !paid) {
    console.log('usage: node tools/visual-flow.mjs cards <order.json> '
      + '--preflight | --rehearse | --paid --job-number <n> [--out f]');
    process.exitCode = 1;
    return;
  }
  if (paid && !opts['job-number']) {
    console.log('REFUSED: a paid run needs --job-number (its spend line)');
    process.exitCode = 1;
    return;
  }
  // nothing is asked for money on papers that cannot all be read
  const unread = paid ? papersUnread(orderFile, opts['job-number']) : [];
  if (unread.length) {
    console.log(`REFUSED: ${unread.join('; ')}`);
    process.exitCode = 1;
    return;
  }
  const d = { models, job: opts['job-number'] ?? 'rehearsal',
    // the rule read files its talks: without a jobs root, by the order
    jobsRoot: process.env.MF_JOBS_ROOT
      ?? path.join(path.dirname(orderFile), 'jobs'),
    ask: paid ? claudeAsk : standInAsk(order) };
  const rec = await runCards(order, d);
  file(opts.out, { mode: paid ? 'paid' : 'rehearsal', ...rec });
  console.log(brief(rec));
  if (rec.status === 'held') {
    console.log(`HELD: ${rec.reasons.join(' | ')}`);
    process.exitCode = 1;
  }
}
