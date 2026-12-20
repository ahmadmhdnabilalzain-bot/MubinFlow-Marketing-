// The floor-guidelines step as a maker (LEDGER 4mj, 4kg): its preflight
// is free and prints the worst case of the live run; the maker refuses
// when that is above the cap it was given, and only a live maker whose
// worst case fits the cap runs the paid step. Nothing here is a model
// call: the CLI's own gate does its calls through the metered door.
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

/** The maker of the step: estimates first, refuses above `capUsd`,
 * runs the paid step only when `live` and within the cap. */
export function floorMaker({ live = false, capUsd, run = runFloor,
  extra = [] } = {}) {
  const go = (args) => run([...args, ...extra]);
  return async (ctx) => {
    const pre = await floorPreflight(ctx.jobNumber, go);
    if (!pre.ok) return { ok: false, code: 'not-connected',
      message: `floor-guidelines: ${pre.why}` };
    if (typeof capUsd !== 'number' || pre.worstUsd > capUsd) {
      return { ok: false, code: 'not-connected', message: 'floor-'
        + `guidelines: its worst case USD ${pre.worstUsd.toFixed(2)} is `
        + `above the cap${typeof capUsd === 'number' ? ` USD ${capUsd}`
          : ' (none given)'}; not run` };
    }
    if (!live) return { ok: false, code: 'not-connected', message:
      `floor-guidelines: dry; worst case USD ${pre.worstUsd.toFixed(2)} `
      + 'fits the cap, live is off' };
    const r = await go(['--job', ctx.jobNumber]);
    return r.code === 0 ? { ok: true } : { ok: false, code: 'failed',
      message: `floor-guidelines: the run did not finish: ${r.out
        .slice(-300)}` };
  };
}
