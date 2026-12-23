// Step 6: the checks before any judge, on the app wearing the look: cut
// off, contrast, 44 px, right to left, keyboard path, reduced motion,
// frames a second and the weight added to the first load. A fault goes
// back to the maker of that screen's part only.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { cssOf, GROUPS, makePart } from './build.mjs';
import { captureShots, screenList, shotsOf } from './capture.mjs';
import { dirOf, fileRecord } from './order.mjs';
import { framesPerSecond, keyboard, moving } from './probes.mjs';
import { forget } from './seat.mjs';
import { readOf, workOf, worldsOf } from './read.mjs';
import { ROUNDS } from './review.mjs';

export const LIMITS = { fps: 55, weightKb: 60 };
const BLOCKS = /^(contrast|tap|overflow|rtl)$/;

/** The app judge lists five boxes that leave a screen: said, not hidden. */
const more = (r) => (r.findings.filter((f) => f.id === 'overflow'
  && f.where !== 'page').length >= 5
  ? ' (the check lists five such boxes; there may be more)' : '');
const isFault = (f) => BLOCKS.test(f.id)
  && (f.level === 'fail' || f.id === 'tap');
const key = (r, f) => `${r.screen}|${r.lang}|${r.width}|${f.id}|${f.where}`;

/** The faults the app has today: a part still carrying one is told but
 * does not stop the order; a new fault does. */
export const baselineOf = (read) => new Set(read.screens.flatMap((r) => r
  .findings.filter(isFault).map((f) => key(r, f))));

/** Slower than 55 frames a second and than the app is today on the same
 * machine (one with no graphics card draws every page slower). */
const slow = (r, today) => !!r.probe?.fps && r.probe.fps < Math.min(
  LIMITS.fps, (today[r.screen]?.fps ?? LIMITS.fps + 5) - 5);

/** [{ screen, fault, old }] of the judged rows. */
export function faultsOf(rows, base, today = {}) {
  return rows.flatMap((r) => [
    ...r.findings.filter(isFault).map((f) => ({ screen: r.screen,
      old: base.has(key(r, f)), fault: `${r.lang} ${r.theme} ${r.width}px: `
        + `${f.id} ${f.where}: ${f.note}`
        + (f.id === 'overflow' ? more(r) : '') })),
    ...(r.probe?.unseen ?? []).map((w) => ({ screen: r.screen,
      old: !!today[r.screen]?.unseen?.includes(w),
      fault: `keyboard: no visible focus on ${w}` })),
    ...(r.probe?.moving ? [{ screen: r.screen, fault: `${r.probe.moving} `
      + 'animations still run under reduced motion' }] : []),
    ...(slow(r, today) ? [{ screen: r.screen,
      fault: `${r.probe.fps} frames a second while moving` }] : []),
  ]);
}

export const weightKb = (css) => Math.ceil(gzipSync(css).length / 1024);

/** The full matrix, a reduced-motion pass and the running-page probes. */
export async function measure(ctx, { screens, log } = {}) {
  const only = screens ? { screens } : ctx.only;
  const spec = screenList();
  const shared = { worlds: worldsOf(ctx.file), css: cssOf(ctx.file),
    log };
  const rows = await captureShots({ ...shared, shots: shotsOf(spec, only),
    outDir: workOf(ctx.file, 'look') });
  const phone = { ...only, langs: ['en'], themes: ['light'], widths: [390] };
  const today = await captureShots({ ...shared, css: '',
    shots: shotsOf(spec, phone), outDir: workOf(ctx.file, 'today'),
    probe: async (page) => ({ fps: await framesPerSecond(page),
      unseen: (await keyboard(page)).unseen }) });
  const probed = await captureShots({ ...shared, shots: shotsOf(spec, phone),
    outDir: workOf(ctx.file, 'probe'), probe: async (page) => ({
      fps: await framesPerSecond(page),
      unseen: (await keyboard(page)).unseen }) });
  const still = await captureShots({ ...shared, shots: shotsOf(spec, phone),
    outDir: workOf(ctx.file, 'still'), reduced: true,
    probe: async (page) => ({ moving: await moving(page) }) });
  return { rows, probed: [...probed, ...still], today: Object.fromEntries(
    today.map((r) => [r.screen, r.probe])) };
}

const groupOf = (screen) => Object.keys(GROUPS)
  .find((g) => GROUPS[g].includes(screen));

/** { group: [fault] } of the faults that send work back. */
export function returnsOf(faults) {
  const out = {};
  for (const f of faults.filter((x) => !x.old)) {
    (out[groupOf(f.screen) ?? 'system'] ??= new Set()).add(f.fault);
  }
  return Object.fromEntries(Object.entries(out)
    .map(([g, set]) => [g, [...set]]));
}

export async function runChecks(ctx) {
  const base = baselineOf(readOf(ctx.file));
  const returned = new Set();
  let faults = [];
  let measured;
  for (let round = 0; ; round += 1) {
    measured = await measure(ctx, { log: ctx.log });
    faults = faultsOf([...measured.rows, ...measured.probed], base,
      measured.today);
    const back = returnsOf(faults);
    const kb = weightKb(cssOf(ctx.file));
    if (kb > LIMITS.weightKb) {
      (back.system ??= []).push(`the stylesheets weigh ${kb} KB zipped, `
        + `over ${LIMITS.weightKb}: cut inline art`);
    }
    if (!Object.keys(back).length) break;
    const told = workOf(ctx.file, `..`, 'private', `checks-${round}.json`);
    fs.mkdirSync(path.dirname(told), { recursive: true });
    fs.writeFileSync(told, JSON.stringify(back, null, 1));
    if (round >= ROUNDS) {
      // a restart asks the makers again instead of replaying the answers
      for (const part of Object.keys(back)) {
        forget(ctx, part === 'system' ? 'app-system' : `app-screens-${part}`);
      }
      throw new Error(`checks still fail after ${ROUNDS} returns in: ${
        Object.keys(back).join(', ')} (see ${told})`);
    }
    for (const [part, list] of Object.entries(back)) {
      returned.add(part);
      await makePart(ctx, part, list);
    }
  }
  const fps = measured.probed.map((r) => r.probe?.fps).filter(Boolean);
  const result = { shots: measured.rows.length, returned: [...returned],
    faultsAsBefore: faults.filter((f) => f.old).length,
    weightKb: weightKb(cssOf(ctx.file)), slowestFps: Math.min(...fps),
    slowestFpsToday: Math.min(...Object.values(measured.today)
      .map((t) => t.fps)) };
  fs.writeFileSync(path.join(dirOf(ctx.file), 'docs', 'app-checks.json'),
    `${JSON.stringify(result, null, 1)}\n`);
  fileRecord(ctx.file, { artifact: 'app-checks', role: 'code', kind: 'check',
    files: ['docs/app-checks.json'], ...result, scripted: ctx.scripted });
  return result;
}
