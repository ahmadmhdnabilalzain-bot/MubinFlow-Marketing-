// Steps 4 and 5: the design system of the picked direction, then the
// screens, group by group, as stylesheets over the app's real screens.
import fs from 'node:fs';
import path from 'node:path';
import { heldFaults } from './carried.mjs';
import { data, OWNER_BAR, screenText, shotFiles }
  from './brief.mjs';
import { ROOT } from './capture.mjs';
import { cssFaults } from './css.mjs';
import { directionsOf } from './directions.mjs';
import { pieceLines } from './library.mjs';
import { dirOf, fileRecord, guideFaults, lastOf, load, sha } from './order.mjs';
import { readOf } from './read.mjs';
import { ROUNDS } from './review.mjs';
import { askSeat, forget, MAKER, unfence } from './seat.mjs';

/** A fault in one group goes back for that group alone. */
export const GROUPS = {
  shell: ['home'], entry: ['sign-in', 'sign-up'], chat: ['chat'],
  review: ['piece-review'], money: ['plan', 'checkout'],
  work: ['work-in-progress', 'delivery'], numbers: ['figures', 'settings'],
  states: ['states'],
};
export const PARTS = ['system', ...Object.keys(GROUPS)];

export const lookDir = (file) => path.join(dirOf(file), 'look');
export const partFile = (file, part) => path.join(lookDir(file),
  `${String(PARTS.indexOf(part)).padStart(2, '0')}-${part}.css`);
export const cssOf = (file) => PARTS.map((p) => partFile(file, p))
  .filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n');
export const lookShas = (file) => PARTS.map((p) => partFile(file, p))
  .filter((f) => fs.existsSync(f)).map((f) => sha(fs.readFileSync(f)));
/** The version of the screens a talk is about: every file the maker may
 * change is one of these stylesheets (a font or picture it brings is
 * written into them; loading from outside is refused), and nothing the
 * capture makes counts. */
// one hash of them all: a talk names a version by its first characters
export const screensVersion = (file) => sha(lookShas(file).join());

const SYSTEM = 'You are the agency\'s senior product and motion designer, '
  + 'writing production CSS for an app that already works (Tailwind 4 '
  + 'utility classes over CSS variables). You change its look only: no '
  + 'content, nothing hidden that a person needs. Answer with one CSS '
  + 'stylesheet and nothing else.';

const RULES = 'Rules: plain CSS; no @import and nothing from outside; '
  + 'logical properties (margin-inline, inset-inline) so right to left '
  + 'works; light and dark, by prefers-color-scheme and '
  + ':root[data-theme="dark"]; every control at least 44 px; text contrast '
  + '4.5:1; nothing wider than the screen at 390 px; focus always visible; '
  + 'animate only transform, opacity and filter, at 60 frames a second, '
  + 'and stop it all under @media (prefers-reduced-motion: reduce). Moving '
  + 'layers, depth, glass and 3D are built with pseudo-elements, gradients, '
  + 'inline SVG data URIs and transforms. Keep it under 250 lines.';

function picked(file) {
  const id = lastOf(load(file), 'app-pick').pick;
  const d = directionsOf(file).find((x) => x.id === id);
  return { ...d, html: fs.readFileSync(path.join(dirOf(file), d.file),
    'utf8') };
}

const tokensNow = () => fs.readFileSync(path.join(ROOT,
  'apps/web/src/styles/app-tokens.css'), 'utf8');

// a stylesheet mounts no component: the maker rebuilds a piece's idea
const offered = async () => `${data('our library of web blocks, 3D, motion '
  + 'and shaders', await pieceLines())}\nA stylesheet cannot mount one: take `
  + 'the ideas, build them in CSS, and name in a comment the ids you drew on.';

const mend = (held) => (held.length ? `\n\n${data('faults the creative '
  + 'director still holds on this direction: mend every one', held.join('\n'))}`
  : '');

async function taskOf(ctx, part, faults) {
  const d = picked(ctx.file);
  const head = `The owner's words:\n${OWNER_BAR}\n\nThe direction he picked: `
    + `${d.name}. ${d.idea}\n\n${data('the approved design page', d.html)}`
    + `\n\n${await offered()}${mend(heldFaults(ctx.file))}`;
  const again = faults.length ? `\n\nYour stylesheet was returned. Fix `
    + `these:\n${faults.map((f) => `- ${f}`).join('\n')}\n\n${data(
      'your stylesheet', fs.readFileSync(partFile(ctx.file, part), 'utf8'))}`
    : '';
  if (part === 'system') {
    return `${head}\n\n${data('the app\'s tokens today', tokensNow())}\n\n`
      + 'Write the DESIGN SYSTEM: the same --app- variables overridden for '
      + 'light and dark, the page\'s depth and backdrop, type, shared '
      + 'movement (entrances, sheen, rings) and the base look of cards, '
      + `buttons, fields, tabs and the bottom bar. ${RULES}${again}`;
  }
  const read = readOf(ctx.file);
  const ids = GROUPS[part];
  const outlines = ids.map((id) => data(`parts of the screen "${id}"`,
    read.screens.find((r) => r.screen === id && r.outline)?.outline ?? ''));
  return `${head}\n\n${data('the design system already in force',
    fs.readFileSync(partFile(ctx.file, 'system'), 'utf8'))}\n\n`
    + `${outlines.join('\n\n')}\n\n${screenText(read, ids)}\n\n`
    + `${data('faults these screens have today: mend them', todays(read, ids)
      || 'none found')}\n\n`
    + `Write the stylesheet for these screens only: ${ids.join(', ')}, with `
    + 'their empty, loading and error states. Reach them by the classes and '
    + 'attributes shown, scoped so no other screen changes. '
    + `${RULES}${again}`;
}

/** The faults these screens have today, each once: told to the maker. */
export function todays(read, ids) {
  const lines = read.screens.filter((r) => ids.includes(r.screen))
    .flatMap((r) => r.findings.filter((f) => /^(contrast|tap|overflow|rtl)$/
      .test(f.id)).map((f) => `${r.screen} ${r.lang}: ${f.id} ${f.where}: ${
      f.note}`));
  return [...new Set(lines)].join('\n');
}

/** Makes (or, told faults, remakes) one part until code finds no fault. */
export async function makePart(ctx, part, told = []) {
  let faults = told;
  for (let round = 0; round <= ROUNDS; round += 1) {
    const read = readOf(ctx.file);
    const step = part === 'system' ? 'app-system' : `app-screens-${part}`;
    const css = `${unfence(await askSeat(ctx, { step, role: MAKER,
      system: SYSTEM, task: await taskOf(ctx, part, faults), files: shotFiles(
        ctx.file, read, GROUPS[part] ?? ['home', 'chat']) }))}\n`;
    fs.mkdirSync(lookDir(ctx.file), { recursive: true });
    fs.writeFileSync(partFile(ctx.file, part), css);
    faults = cssFaults(css);
    if (!faults.length) return;
  }
  forget(ctx, part === 'system' ? 'app-system' : `app-screens-${part}`);
  throw new Error(`${part}: still faulted after ${ROUNDS} returns: `
    + faults.join('; '));
}

function filed(ctx, artifact, parts) {
  const bare = guideFaults(ctx.file, load(ctx.file), artifact);
  if (bare.length) throw new Error(bare.join('; '));
  fileRecord(ctx.file, { artifact, role: MAKER, kind: 'make',
    files: parts.map((p) => path.relative(dirOf(ctx.file),
      partFile(ctx.file, p))),
    sha256s: parts.map((p) => sha(fs.readFileSync(partFile(ctx.file, p)))),
    costUsd: ctx.spent.usd, scripted: ctx.scripted });
}

export async function makeSystem(ctx) {
  await makePart(ctx, 'system');
  filed(ctx, 'app-system', ['system']);
}

export async function makeScreens(ctx) {
  for (const part of Object.keys(GROUPS)) await makePart(ctx, part);
  filed(ctx, 'app-screens', Object.keys(GROUPS));
}
