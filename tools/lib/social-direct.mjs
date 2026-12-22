// The pictures of a piece directed again, its words untouched (LEDGER
// 4zd): a review of what is seen is answered by new scenes, by what each
// photographed monitor shows and by the element that carries over the
// frames. A generation like any other: it runs the loop (4ty).
import fs from 'node:fs';
import path from 'node:path';
import { sceneProblems } from './social-design-spec.mjs';
import { MOST, monitorFaults } from './social-monitors.mjs';
import { STYLES } from './social-monitor-forms.mjs';

const root = path.resolve(import.meta.dirname, '../..');
export const THREADS = ['walk'];
export const TRIES = 3;

/** The client's filed desktop screens, for monitors, by absolute path. */
export const desktopOf = (brand) => (brand?.desktop ?? []).map((s) => ({
  ...s, file: path.resolve(root, s.file) }));

const MEND = 'The last reference picture is the chosen take of this very '
  + 'scene: keep its composition, its aisle, desks and colleagues, and '
  + 'change what the description says. The main person is the person of '
  + 'the first two references, not the one in the chosen take. ';

const TAKE = /^[0-9a-f]{12}$/;
const NONE = { words: '', refs: [] };

/** A take the direction chose to mend: it rides with the cover's next
 * take as its composition. `dir` is the job's folder. An id that is not
 * a take's, or a picture that is not there, is no chosen take: a fresh
 * picture is made and the reason logged; the order never stops on it. */
export function mendOf(w, dir, log = console.warn) {
  const id = w.design?.base;
  if (id === undefined) return NONE;
  const file = typeof id === 'string' && TAKE.test(id)
    && path.join(dir, 'people', `${id}.png`);
  if (!file || !fs.existsSync(file)) {
    log(`no chosen take (${JSON.stringify(id)}): ${file
      ? 'its picture is not there' : 'not a take id'}; a new one is made`);
    return NONE;
  }
  return { words: MEND, refs: [{ label: 'chosen-take',
    bytes: fs.readFileSync(file) }] };
}

/** What the picture step needs for monitors: the screens and the seer. */
export const monitorsOf = ({ brandFor, seeScreens, door }) =>
  async (c, o) => ({ desktop: desktopOf(await brandFor(c, o)),
    see: seeScreens && ((bytes, n) => door('social-monitors',
      'creative-director', c, o, () => seeScreens(bytes, n))) });

const TASK = (w, review, desktop, business) => 'You direct the pictures of '
  + 'one social carousel again. The words are accepted and stay exactly as '
  + 'they are. Answer one JSON object only: {"picture":"the cover scene",'
  + '"monitors":[...],"thread":"walk"|null,"slides":{"4":{"picture":"the '
  + 'scene","monitors":[...]}}}. Give only the frames that have a photograph '
  + '(a frame with "screen" shows our product and takes none). A scene is '
  + 'English words for a photographer: place, person, action, light, lens '
  + 'and where the calm space for the headline is; no lettering, logo or '
  + 'paper to read. Name the main person\'s age once ("aged 44"); leave '
  + 'their face and hair to the casting. Say the main person\'s sex once; '
  + 'the cover scene calls nobody by the other sex\'s words (the cast is '
  + 'read from them). `monitors` (leave out when no '
  + 'screen faces the camera) '
  + `lists up to ${MOST} monitors left to right, each {"screen":id} of our `
  + `product (${desktop.map((d) => `${d.id}: ${d.shows}`).join('; ')
    || 'none filed'}) or {"form":{"style","title","fields":[[name,value]],`
  + `"rows":[...]}} of another, invented system (style one of ${
    Object.keys(STYLES).join(', ')}, never twice; no real brand or `
  + 'person). Say in the scene where each of those monitors stands. '
  + '`thread` "walk" draws one line that runs from the cover across every '
  + 'frame and ends in a chair.\n\n'
  + `Business: ${business}\nThe frames as they stand: ${JSON.stringify({
    cover: { words: w.design.copy, picture: w.picture,
      monitors: w.design.monitors },
    slides: (w.design.slides ?? []).map((s, i) => ({ frame: i + 2, ...s })),
  })}\n\nThe review to answer:\n${review}`;

/** Why the answer cannot be taken. */
const bothSexes = (s) => /\b(woman|she|her)\b/i.test(s)
  && /\b(man|he|his)\b/i.test(s);

export function directionFaults(a, w, desktop) {
  const out = [];
  const people = !!w.design.people;
  const scene = (text, at) => {
    if (typeof text !== 'string' || text.trim().length < 40) {
      out.push(`${at} needs a whole scene`);
    } else if (people) out.push(...sceneProblems(text)
      .map((x) => `${at}: ${x}`));
  };
  scene(a?.picture, 'picture');
  if (people && bothSexes(String(a?.picture ?? ''))) out.push('picture: '
    + 'the cast is read from these words, so name only the main person by '
    + 'sex (colleagues: "the colleague", "their")');
  out.push(...monitorFaults(a?.monitors ?? undefined, desktop));
  if (a?.thread && !THREADS.includes(a.thread)) out.push('thread is "walk" '
    + 'or null');
  for (const [n, s] of Object.entries(a?.slides ?? {})) {
    const had = w.design.slides?.[n - 2];
    if (!had || had.screen) {
      out.push(`slides.${n} is no photographed frame`);
      continue;
    }
    scene(s?.picture, `slides.${n}.picture`);
    out.push(...monitorFaults(s?.monitors ?? undefined, desktop,
      `slides.${n}.monitors`));
  }
  return out;
}

/** `w` with the new scenes, monitors and thread; the words as they were. */
export function directed(w, a, base) {
  const clean = ({ monitors: _m, ...rest }) => rest;
  const slides = (w.design.slides ?? []).map((s, i) => {
    const next = a.slides?.[i + 2];
    return next ? { ...clean(s), picture: next.picture,
      ...(next.monitors ? { monitors: next.monitors } : {}) } : s;
  });
  const { thread: _t, base: _b, ...design } = clean(w.design);
  return { ...w, picture: a.picture, design: { ...design, slides,
    ...(a.monitors ? { monitors: a.monitors } : {}),
    ...(a.thread ? { thread: a.thread } : {}),
    ...(base ? { base } : {}) } };
}

const json = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]); } catch {
    return null;
  }
};

async function seatAsk() {
  const { claudeAsk } = await import('./claude-ask.mjs');
  return claudeAsk;
}

/** The piece with its pictures directed to `review`; throws when the
 * review of the loop is held or no sound answer comes. */
export async function directStep({ w, review, brief, brand, door, c, o, id,
  ask, base }) {
  if (base && !TAKE.test(base)) throw new Error('a chosen '
    + 'take is named by its id');
  if (!review?.trim()) throw new Error('a direction needs its review');
  if (!w.design?.copy) throw new Error(`${id} has no kept design`);
  const desktop = desktopOf(brand);
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const own = ask ?? await seatAsk();
  let faults = [];
  for (let n = 0; n < TRIES; n++) {
    const r = await generateWith({ id: `${o}:direct:${id}`, kind: 'social',
      service: 'social', madeBy: 'gateway', task: `${TASK(w, review, desktop,
        brief.business)}${faults.length ? `\n\nYour last answer was refused:`
        + ` ${faults.join('; ')}` : ''}` },
    (a) => door('social-direct', 'creative-director', c, o, () => own(a)));
    if (r.held) throw new Error('review held (4ts): the direction waits');
    const a = json(r.content);
    faults = a ? directionFaults(a, w, desktop) : ['answer one JSON object'];
    if (!faults.length) return directed(w, a, base);
  }
  throw new Error(`${id}: the pictures were not directed: ${
    faults.join('; ')}`);
}
