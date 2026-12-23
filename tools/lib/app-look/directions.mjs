// Step 2: three directions from the design seat. Each is a moving page
// of the app's own screens and words; each is checked, reviewed by the
// creative director, and only a faulted one is made again.
import fs from 'node:fs';
import path from 'node:path';
import { arabicSample, brandLines, data, OWNER_BAR, screenText, shotFiles }
  from './brief.mjs';
import { keepHeld } from './carried.mjs';
import { checkComp } from './comp-checks.mjs';
import { shaderLines } from './library.mjs';
import { dirOf, fileRecord, guideFaults, load, sha } from './order.mjs';
import { readOf } from './read.mjs';
import { directorReview, pointsOf, ROUNDS } from './review.mjs';
import { askJson, askSeat, MAKER, unfence } from './seat.mjs';

export const IDS = ['a', 'b', 'c'];
const SHOWN = ['home', 'chat', 'piece-review', 'figures'];

const SYSTEM = 'You are the agency\'s senior product and motion designer. '
  + 'You design the look of the client app (a phone-first web app where a '
  + 'UAE business owner follows the work our agency makes for them). Keep '
  + 'every label and number as the app has them; invent no figure, claim '
  + 'or Arabic wording. British spelling. No claim of compliance.';

const seatInput = (file, read) => [`The owner's words:\n${OWNER_BAR}`,
  data('the brand', brandLines()), screenText(read, SHOWN),
  data('Arabic strings of the app', arabicSample())].join('\n\n');

function threeOf(out) {
  const list = out.directions ?? [];
  if (IDS.some((id, i) => list[i]?.id !== id || !list[i].name
    || !list[i].idea)) throw new Error('the seat gave no three directions');
}

export async function directionBriefs(ctx) {
  const read = readOf(ctx.file);
  const out = await askJson(ctx, { step: 'app-directions-brief', role: MAKER,
    system: SYSTEM, files: shotFiles(ctx.file, read, SHOWN),
    task: `${seatInput(ctx.file, read)}\n\nThe pictures are the app today. `
    + 'The owner rejected every earlier look. Set out THREE directions for '
    + 'the whole app, each clearly unlike the other two in space, material, '
    + 'light, type and movement (not three colourings of one layout), each '
    + 'able to carry light and dark, English and Arabic.\n\n'
    + `${data('library shaders you may use', await shaderLines())}\n\n`
    + 'Answer one JSON object {"directions": [{"id": "a", "name": "", '
    + '"idea": "one plain sentence for the owner", "material": "", "type": '
    + '"", "movement": "", "palette": {"light": {}, "dark": {}}, "shader": '
    + 'null}, ... "b", "c"]}.' }, threeOf);
  return out.directions.slice(0, 3);
}

const PAGE_RULES = 'Answer with ONE whole HTML document and nothing else. '
  + 'It is a moving design of the app at phone width (390 px), built from '
  + 'the app\'s real words: first the home screen, then the piece review '
  + '(its picture drawn in CSS or SVG), then the figures with a chart, '
  + 'then one Arabic panel (dir="rtl" lang="ar") using only the strings '
  + 'given. The html element has lang="en". One <main>. Rules: no outside '
  + 'file, font or script (nothing from http); inline CSS and SVG; JS only '
  + 'if movement needs it. Tokens as CSS variables on :root, with dark ones '
  + 'under :root[data-theme="dark"]. Real 3D movement in CSS or canvas, '
  + 'animating only transform and opacity, smooth at 60 frames a second; '
  + '@media (prefers-reduced-motion: reduce) stops every animation. Every '
  + 'button and link at least 44 px high and wide. Text contrast at least '
  + '4.5:1. Nothing wider than the screen: clip decoration with overflow '
  + 'hidden. To use a library shader write <canvas data-lib-shader="ID" '
  + 'data-colours="#rrggbb,#rrggbb,#rrggbb,#rrggbb,#rrggbb"></canvas> and '
  + 'size it in CSS; the code supplies the shader. Keep it under 700 lines.';

/** One direction's page; `faults` sends that one back to its maker. */
async function pageOf(ctx, d, others, faults, last) {
  const read = readOf(ctx.file);
  const again = faults.length ? `\n\nYour page was returned. Fix these and `
    + `change nothing else:\n${faults.map((f) => `- ${f}`).join('\n')}\n`
    + 'Mend them within your own stated idea; borrow nothing of the other '
    + 'two directions.\n\n'
    + `${data('your page', last)}` : '';
  const text = await askSeat(ctx, { step: `app-directions-${d.id}${
    faults.length ? '-repair' : ''}`, role: MAKER, system: SYSTEM,
  files: shotFiles(ctx.file, read, ['home']),
  task: `${seatInput(ctx.file, read)}\n\nYour direction:\n`
    + `${JSON.stringify(d)}\n\nThe other two, which yours must not `
    + `resemble: ${others}\n\n${PAGE_RULES}${again}` });
  return unfence(text);
}

/** Makes or remakes the page of `d` until the free checks pass. */
async function made(ctx, d, others, told = [], last = '') {
  let faults = told; let html = last;
  for (let round = 0; round <= ROUNDS; round += 1) {
    html = await pageOf(ctx, d, others, faults, html);
    const c = await checkComp(html);
    if (!c.faults.length || round === ROUNDS) return { html, ...c };
    faults = c.faults;
  }
  return null;
}

const pictures = (work) => IDS.flatMap((id) => ['light', 'dark'].map((t) => (
  { name: `direction-${id}-${t}.jpg`, bytes: work[id].shots[t] })))
  .filter((f) => f.bytes);

/** Each direction is judged against its own idea, not the others'. */
export const reviewAsk = (briefs) => 'Judge each direction against its own '
  + 'stated idea, never by the material or movement of another:\n'
  + `${briefs.map((d) => `"${d.id}": ${d.idea}`).join('\n')}\nFor each: `
  + 'does the picture show that idea, would a top product company release '
  + 'it, is it unlike the other two, is anything cut off, unreadable or '
  + 'generic? Under "shows" give each one plain sentence for the owner '
  + 'saying only what its picture shows.';

const review = (ctx, briefs, work, round) => directorReview(ctx, {
  step: `app-directions-review-${round}`, ids: IDS, files: pictures(work),
  what: 'Three directions for the look of our client app, each shown in '
    + 'light and dark at phone width.', ask: reviewAsk(briefs),
  describe: true });

/** The creative director's rounds over the three. */
async function judged(ctx, briefs, work) {
  const returned = new Set();
  let left = [];
  let said;
  for (let round = 1; round <= ROUNDS + 1; round += 1) {
    said = await review(ctx, briefs, work, round);
    left = IDS.filter((id) => said.faults[id].length);
    if (!left.length || round > ROUNDS) break;
    for (const id of left) {
      returned.add(id);
      const d = briefs.find((b) => b.id === id);
      work[id] = await made(ctx, d, othersOf(briefs, id), said.faults[id],
        work[id].html);
    }
  }
  keepHeld(ctx.file, said.faults);
  return { points: pointsOf([...returned], left),
    shown: published(briefs, [...returned], said.shows) };
}

/** A direction made again is described by what its picture now shows. */
export function published(briefs, returned, shows) {
  return briefs.map((d) => {
    if (!returned.includes(d.id)) return d;
    const idea = String(shows[d.id] ?? '').trim();
    if (!idea) throw new Error(`the director says nothing of ${d.id}`);
    return { ...d, idea };
  });
}

const othersOf = (briefs, id) => briefs.filter((b) => b.id !== id)
  .map((b) => `${b.name}: ${b.idea}`).join(' | ');

function keep(file, briefs, work) {
  const dir = path.join(dirOf(file), 'directions');
  fs.mkdirSync(dir, { recursive: true });
  return briefs.map((d) => {
    const at = path.join(dir, `${d.id}.html`);
    fs.writeFileSync(at, work[d.id].html);
    return { ...d, file: `directions/${d.id}.html`,
      sha256: sha(work[d.id].html), openChecks: work[d.id].faults.length };
  });
}

export async function makeDirections(ctx) {
  const briefs = await directionBriefs(ctx);
  const work = {};
  for (const d of briefs) {
    work[d.id] = await made(ctx, d, othersOf(briefs, d.id));
    ctx.log(`direction ${d.id}: ${work[d.id].faults.length} check faults`);
  }
  const { points, shown } = await judged(ctx, briefs, work);
  const kept = keep(ctx.file, shown, work);
  fs.writeFileSync(path.join(dirOf(ctx.file), 'docs', 'app-directions.json'),
    `${JSON.stringify({ directions: kept }, null, 1)}\n`);
  const bare = guideFaults(ctx.file, load(ctx.file), 'app-directions');
  if (bare.length) throw new Error(bare.join('; '));
  fileRecord(ctx.file, { artifact: 'app-directions', role: MAKER,
    kind: 'make', points, files: kept.map((d) => d.file),
    sha256s: kept.map((d) => d.sha256), costUsd: ctx.spent.usd,
    scripted: ctx.scripted });
  return kept;
}

export const directionsOf = (file) => JSON.parse(fs.readFileSync(path.join(
  dirOf(file), 'docs', 'app-directions.json'), 'utf8')).directions;
