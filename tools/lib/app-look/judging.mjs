// Step 7: the creative director's review of the finished screens, group
// by group. A faulted group is made again and checked again; then the
// pictures the owner will see are kept with the order.
import fs from 'node:fs';
import path from 'node:path';
import { shotFiles } from './brief.mjs';
import { GROUPS, cssOf, lookShas, makePart, PARTS } from './build.mjs';
import { captureShots, screenList, shotsOf } from './capture.mjs';
import { clearCarried, heldFaults } from './carried.mjs';
import { baselineOf, faultsOf, measure, returnsOf } from './checks.mjs';
import { directionsOf } from './directions.mjs';
import { dirOf, fileRecord, guideFaults, lastOf, load } from './order.mjs';
import { readOf, workOf, worldsOf } from './read.mjs';
import { directorReview, pointsOf, ROUNDS } from './review.mjs';
import { forget } from './seat.mjs';

const seen = (rows) => ({ screens: rows.map((r) => ({ ...r,
  file: r.file })) });

function picturesOf(ctx, rows, ids) {
  const read = seen(rows.map((r) => ({ ...r,
    file: path.relative(dirOf(ctx.file), r.file) })));
  return [{ theme: 'light' }, { theme: 'dark' }, { lang: 'ar' },
    { width: 1440 }].flatMap((o) => shotFiles(ctx.file, read, ids, o));
}

async function approved(ctx, rows) {
  const d = directionsOf(ctx.file).find((x) => x.id
    === lastOf(load(ctx.file), 'app-pick').pick);
  const returned = []; const left = [];
  for (const [part, ids] of Object.entries(GROUPS)) {
    let now = rows;
    for (let round = 1; round <= ROUNDS + 1; round += 1) {
      const faults = await directorReview(ctx, {
        step: `app-judging-${part}-${round}`, ids,
        files: picturesOf(ctx, now, ids),
        what: `Finished screens of our client app (${ids.join(', ')}): `
          + 'light, dark, Arabic and desktop.',
        ask: `The approved direction: ${d.name}. ${d.idea} Are these true `
          + 'to it and fit for release?' });
      const list = Object.values(faults).flat();
      if (!list.length) break;
      if (!returned.includes(part)) returned.push(part);
      if (round > ROUNDS) { left.push(part); break; }
      await makePart(ctx, part, list);
      const again = await measure(ctx, { screens: ids, log: ctx.log });
      const back = returnsOf(faultsOf([...again.rows, ...again.probed],
        baselineOf(readOf(ctx.file)), again.today));
      if (back[part]) await makePart(ctx, part, back[part]);
      now = (await measure(ctx, { screens: ids, log: ctx.log })).rows;
    }
  }
  return pointsOf(returned, left);
}

/** Every screen at phone width, English, light and dark, as it is now. */
async function nowShots(ctx) {
  const rows = await captureShots({ worlds: worldsOf(ctx.file),
    css: cssOf(ctx.file), outDir: workOf(ctx.file, 'held'), log: ctx.log,
    shots: shotsOf(screenList(), { ...ctx.only, langs: ['en'],
      widths: [390] }) });
  return rows.map((r) => ({ name: `${r.name}.jpg`,
    bytes: fs.readFileSync(r.file) }));
}

/** The faults held on the direction, mended in the screens or no pass. */
async function mended(ctx) {
  let round = 0;
  const look = async (held) => {
    round += 1;
    const ids = held.map((_, i) => `f${i + 1}`);
    const said = await directorReview(ctx, {
      step: `app-judging-held-${round}`, ids, files: await nowShots(ctx),
      what: 'Finished screens of our client app. Earlier faults of the '
        + `direction they follow:\n${held.map((f, i) => `f${i + 1}: ${f}`)
          .join('\n')}`,
      ask: 'For each earlier fault, list what of it still stands in these '
        + 'screens; an empty list means it is mended.' });
    return held.filter((_, i) => said[`f${i + 1}`].length);
  };
  try {
    return await clearCarried(heldFaults(ctx.file), { look,
      remake: (list) => makePart(ctx, 'system', list) });
  } catch (e) {
    for (let n = 1; n <= round; n += 1) forget(ctx, `app-judging-held-${n}`);
    throw e;
  }
}

function keepShown(ctx, rows) {
  const dir = path.join(dirOf(ctx.file), 'shown');
  fs.mkdirSync(dir, { recursive: true });
  const want = (r) => (r.width === 390 && (r.lang === 'en'
    || r.theme === 'light')) || (r.width === 1440 && r.lang === 'en'
    && r.theme === 'light');
  return rows.filter(want).map((r) => {
    fs.copyFileSync(r.file, path.join(dir, `${r.name}.jpg`));
    return { file: `shown/${r.name}.jpg`, label: `${r.screen}, ${
      r.lang === 'ar' ? 'Arabic' : 'English'}, ${r.theme}, ${r.width}` };
  });
}

export async function judgeScreens(ctx) {
  const first = await measure(ctx, { log: ctx.log });
  const points = [...await approved(ctx, first.rows), ...await mended(ctx)];
  // a stylesheet made again is checked again over the whole app
  const last = points.length ? await measure(ctx, { log: ctx.log }) : first;
  const open = returnsOf(faultsOf([...last.rows, ...last.probed],
    baselineOf(readOf(ctx.file)), last.today));
  if (Object.keys(open).length) {
    throw new Error(`checks fail after the judging in: ${Object.keys(open)
      .join(', ')}`);
  }
  const { rows } = last;
  const bare = guideFaults(ctx.file, load(ctx.file), 'app-judging');
  if (bare.length) throw new Error(bare.join('; '));
  const shown = keepShown(ctx, rows);
  fileRecord(ctx.file, { artifact: 'app-judging', role: 'creative-director',
    kind: 'review', points, shown, sha256s: lookShas(ctx.file),
    parts: PARTS, costUsd: ctx.spent.usd, scripted: ctx.scripted });
}
