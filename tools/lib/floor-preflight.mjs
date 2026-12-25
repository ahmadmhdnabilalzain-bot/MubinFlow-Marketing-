// The floor-guidelines step as a maker (LEDGER 4mj, 4kg): its preflight
// is free and prints the worst case of the live run, which stops nothing
// (4ys); only a live maker runs the paid step. Nothing here is a model
// call: the CLI's own gate does its calls through the metered door.
import { HELD_EXIT } from './website-order-step.mjs';
import { spawn } from 'node:child_process';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const WORST = /worst case USD ([0-9]+(?:\.[0-9]+)?)/;

/** Runs the floor-guidelines CLI; { code, out }. */
export function runFloor(args) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, ['--import', 'tsx',
      path.join(root, 'tools', 'floor-guidelines.mjs'), ...args],
    { cwd: root });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => resolve({ code, out }));
  });
}

/** The preflight: { ok, worstUsd } or { ok: false, why }. */
export async function floorPreflight(job, run = runFloor) {
  const r = await run(['--preflight', '--job', job]);
  const m = WORST.exec(r.out);
  if (r.code !== 0 || !m) return { ok: false, why: `the preflight did `
    + `not pass: ${r.out.split('\n').filter((l) => /REFUSED/.test(l))
      .join('; ') || `exit ${r.code}`}` };
  return { ok: true, worstUsd: Number(m[1]) };
}

/** A held study is a hold to the job, with the gate's finding whole. */
function holdOf(r) {
  const code = Object.keys(HELD_EXIT).find((k) => HELD_EXIT[k] === r.code);
  if (!code) return null;
  return { ok: false, code: code === 'seat' ? 'held' : code,
    message: `floor-guidelines: ${r.out.slice(r.out.lastIndexOf('HELD ('))
      .trim()}` };
}

/** The maker of the step: estimates first and says the worst case, which
 * stops nothing (4ys); runs the paid step only when `live`. */
export function floorMaker({ live = false, run = runFloor, extra = [] } = {}) {
  const go = (args) => run([...args, ...extra]);
  return async (ctx) => {
    const pre = await floorPreflight(ctx.jobNumber, go);
    if (!pre.ok) return { ok: false, code: 'not-connected',
      message: `floor-guidelines: ${pre.why}` };
    if (!live) return { ok: false, code: 'not-connected', message:
      `floor-guidelines: dry; worst case USD ${pre.worstUsd.toFixed(2)} `
      + 'and live is off' };
    const r = await go(['--job', ctx.jobNumber]);
    const hold = holdOf(r);
    if (hold) return hold;
    return r.code === 0 ? { ok: true } : { ok: false, code: 'failed',
      message: `floor-guidelines: the run did not finish: ${r.out
        .slice(-300)}` };
  };
}
