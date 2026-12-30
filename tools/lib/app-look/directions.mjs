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
<<<<<<< HEAD
import { markOf } from '../really-changed.mjs';
import { dirOf, fileRecord, guideFaults, load, sha } from './order.mjs';
||||||| merged common ancestors
import { dirOf, fileRecord, guideFaults, load, sha } from './order.mjs';
=======
import { dirOf, fileRecord, sha } from './order.mjs';
>>>>>>> origin/claude/w-fourth-join
import { readOf } from './read.mjs';
import { mendTalk, talksAt, wasRuled } from '../talk-seats.mjs';
import { asked, owedOn, passed } from './held-talk.mjs';
import { confirmedBy, directorReview, lookSeats, pointsOf, ROUNDS }
  from './review.mjs';
import { askJson, askSeat, DIRECTOR, MAKER, unfence } from './seat.mjs';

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

/** The director's reading of the three as they stand: one call a change
 * of the pictures, however many talks read it. */
function reader(ctx, briefs, work) {
  let round = 0;
  let seen;
  let said;
  return async () => {
    const now = sha(JSON.stringify(pictures(work).map((f) => sha(f.bytes))));
    if (now !== seen) {
      round += 1;
      said = await review(ctx, briefs, work, round);
      seen = now;
    }
    return said;
  };
}

/** The talk on one direction's faults (app-look): its maker mends, the
 * director reads it again and alone confirms. TalkHeld where it may not
 * go on. */
async function mendOne(ctx, { store, briefs, work, look, make },
  { id, points, spent }) {
  const d = briefs.find((b) => b.id === id);
  const o = talkOn(ctx, store, work, id);
  const talk = await mendTalk(store.talks,
    { id: owedOn(store.talks, o.matter)?.id
    ?? `${o.matter}/${sha(JSON.stringify(points)).slice(0, 8)}`,
  channel: 'app-look', opener: DIRECTOR, answerer: MAKER, points,
  material: () => work[id].html,
  look: async () => (await look()).faults[id],
  remake: async (list) => {
    work[id] = await make(ctx, d, othersOf(briefs, id), list, work[id].html);
    return { version: markOf(work[id].html), file: `direction-${id}` };
  }, spent, save: store.save, up: o.up });
  return passed(o, talk);
}

/** What holds or closes the talk of one direction. */
const talkOn = (ctx, store, work, id) => ({
  matter: `${ctx.order.job}/direction-${id}`, talks: store.talks,
  save: store.save, row: { file: ctx.file, order: ctx.order.job },
  up: lookSeats(ctx, () => pictures(work).filter((p) => p.name.startsWith(
    `direction-${id}-`))) });

/** The talks an earlier run left owing: asked, then taken up again, even
 * where the reading no longer faults the direction. */
async function owing(ctx, run) {
  const talks = new Map();
  for (const id of IDS) {
    await asked(talkOn(ctx, run.store, run.work, id));
    const owed = owedOn(run.store.talks,
      `${ctx.order.job}/direction-${id}`);
    if (!owed) continue;
    const { faults } = await run.look();
    talks.set(id, await mendOne(ctx, run, { id,
      points: faults[id].length ? faults[id] : [owed.question] }));
  }
  return talks;
}

const TALKS = 3;

/** A talk for each direction the reading faults, and a further one for a
 * new fault on it; the last allowed is ruled at once. `mend(id, faults,
 * spent)` gives the talk back. */
export async function talkFaults(look, mend, talks = new Map()) {
  const count = new Map();
  for (;;) {
    const { faults } = await look();
    const id = IDS.find((x) => faults[x].length && !wasRuled(talks.get(x)));
    if (!id) return talks;
    count.set(id, (count.get(id) ?? 0) + 1);
    talks.set(id, await mend(id, faults[id], count.get(id) >= TALKS));
  }
}

/** The creative director's talks over the three. */
export async function judged(ctx, briefs, work, make = made) {
  const store = talksAt(path.join(dirOf(ctx.file), 'docs',
    'app-directions-talks.json'));
  const look = reader(ctx, briefs, work);
  const run = { store, briefs, work, look, make };
  const talks = await talkFaults(look, (id, points, spent) => mendOne(ctx,
    run, { id, points, spent }), await owing(ctx, run));
  const said = await look();
  const returned = [...talks.keys()];
  // a ruled fault stays advisory: the owner judges by picking
  const left = returned.filter((id) => wasRuled(talks.get(id)));
  keepHeld(ctx.file, said.faults);
  const words = Object.fromEntries(returned.map((id) => [id,
    confirmedBy(talks.get(id))]));
  return { points: pointsOf(returned, left, words), talks: store.talks,
    shown: published(briefs, returned, said.shows) };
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
  const { points, shown, talks } = await judged(ctx, briefs, work);
  const kept = keep(ctx.file, shown, work);
  fs.writeFileSync(path.join(dirOf(ctx.file), 'docs', 'app-directions.json'),
    `${JSON.stringify({ directions: kept }, null, 1)}\n`);
  fileRecord(ctx.file, { artifact: 'app-directions', role: MAKER,
    kind: 'make', points, talks, files: kept.map((d) => d.file),
    sha256s: kept.map((d) => d.sha256), costUsd: ctx.spent.usd,
    scripted: ctx.scripted });
  return kept;
}

export const directionsOf = (file) => JSON.parse(fs.readFileSync(path.join(
  dirOf(file), 'docs', 'app-directions.json'), 'utf8')).directions;
