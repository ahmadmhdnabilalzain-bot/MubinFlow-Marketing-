// The design step inside the social order (LEDGER 4vy, cap map group
// social-static): the order's seams hand a written post to these doors.
// The words drawn in a picture are client text and pass the owner terms
// gate like a caption; the layout is tried on a stand-in picture before
// any picture is paid for, so a headline that spills goes back to the
// writer, not to the client; a post that cannot be designed after two
// tries stays a plain picture and says why (the order never stops).
import { writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateClientText } from './owner-terms-gate.mjs';
import { makeDesign } from './social-design.mjs';
import { designFaults, familyOffered, sceneProblems }
  from './social-design-spec.mjs';
import { standInPng } from './social-pictures.mjs';
import { characterOf, makePeopleSet, falDoor }
  from './social-people.mjs';
import { usesLayout } from './social-layout.mjs';
import { boughtBytes, keepBought } from './needed-file.mjs';

/** What the designer is told of a new round: what the client asked and
 * what our director faulted, neither pushing the other out. */
export const designerNotes = (faults = [], request) => [
  ...(request ? [`the client asked: ${request}`] : []),
  ...(faults.length ? [`our creative director returned it: ${
    faults.join('; ')}`] : [])].join('. ');

const strs = (x) => typeof x === 'string' ? [x] : x && typeof x === 'object'
  ? Object.values(x).filter((v) => typeof v === 'string') : [];

/** Every text of a design a client could read (a line given in two
 * languages counts in both). */
export function designTexts(d) {
  if (!d) return [];
  const own = ['en', 'ar'].flatMap((l) => Object.values(d.copy?.[l] ?? {}));
  const tr = ['en', 'ar'].flatMap((l) => [d.trend?.reply?.[l],
    ...(d.trend?.labels?.[l] ?? [])]);
  const frames = (d.slides ?? []).flatMap((s) => ['en', 'ar'].flatMap(
    (l) => Object.values(s?.[l] ?? {})));
  return [...own, ...frames, ...tr, ...strs(d.loop?.line),
    ...(d.variants?.hooks ?? []).flatMap(strs),
    ...(d.variants?.ctas ?? []).flatMap(strs)]
    .filter((x) => typeof x === 'string');
}

/** The owner terms gate on the words of a design (post-copy). */
export function gateDesign(d) {
  for (const t of designTexts(d)) gateClientText(t, 'post-copy');
}

/** Faults of a post's design in words, before any picture is made: the
 * spec, the people scene, and a trial layout on a stand-in picture. */
export async function designReasons(w, { proof, brand, business, trial,
  languages }) {
  const d = w.design;
  // a carousel without its slides goes back, once a family can draw them
  const bare = w.kind === 'carousel' && !d?.slides;
  const missing = bare && await familyOffered(proof)
    ? ['a carousel needs design.slides: the frames after its cover'] : [];
  if (!d) return missing;
  const out = [...missing, ...await designFaults(d, { proof,
    languages })];
  if (d.people) out.push(...sceneProblems(w.picture));
  if (out.length) return out;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-trial-'));
  try {
    const t = await (trial ?? makeDesign)({ id: 'trial', d: { ...d,
      loop: undefined }, art: standInPng(64), standIn: true, dir, brand,
    proof, business, languages });
    return t.ok ? [] : t.reasons;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** The pictures of the post of this set that carry a person: one
 * invented character across the set (first frame text to image, later
 * frames edited from it), each through the generation loop, so every
 * render names the plan call that wrote its prompt. `door` replaces
 * the loop's fal door (a test). `skip(i)`: no frame for that post yet.
 * `first` is the set's first frame where it was made before: the others
 * are edited from it. Returns { index: { bytes, standIn } }. */
async function framesOf({ ws, business, order, job, dir, door,
  ratio = '4:5', skip = () => false, first }) {
  // a video is its script until approved: no frame is made for it
  const idx = ws.map((w, i) => w.design?.people && w.kind !== 'reel'
    && w.kind !== 'story' ? i : -1)
    .filter((i) => i >= 0);
  const want = idx.filter((i) => !skip(i));
  if (!want.length) return {};
  const c = characterOf({ business, order,
    dress: ws[idx[0]].design.people.dress });
  if (!c.ok) throw new Error(c.why);
  // a replaced person is cast anew, and no old frame stands for them
  const turn = replaced(dir, order);
  const who = turn ? { ...c.character, id: `${c.character.id}-${turn}` }
    : c.character;
  if (turn) first = undefined;
  // the written fields of the post's own person go to the casting
  const written = ws[idx[0]].design.people;
  const doors = door ?? falDoor({ job, dir });
  // the set's one person, on file from the first frame made of it
  const onFile = path.join(dir, `set-person-${order}.png`);
  // bought once: deleted, it is held as bought, never made anew
  const had = doors.person ? null
    : boughtBytes(onFile, 'set person picture', null);
  if (had) first = { bytes: had, standIn: false };
  const set = await makePeopleSet({ character: { ...who,
    ...(written.sex ? written : {}) }, ratio,
    // a first frame already in hand is not bought again
    scenes: [...(first ? [ws[idx[0]].picture] : []),
      ...want.map((i) => ws[i].picture)],
    pieces: [...(first ? [`p${idx[0] + 1} frame`] : []),
      ...want.map((i) => `p${i + 1} frame`)],
    ...doors, ...(first && { make: async () => first }) });
  if (!set.ok) throw new Error(set.why);
  const frames = set.frames.slice(first ? 1 : 0);
  if (!doors.person && !first && !frames[0].standIn) {
    keepBought(onFile, frames[0].bytes);
  }
  return Object.fromEntries(want.map((i, k) => [i, { bytes:
    frames[k].bytes, standIn: frames[k].standIn,
    character: set.character.id, why: frames[k].why }]));
}

const turnFile = (dir, order) => path.join(dir, `set-person-${order}.turn`);
const replaced = (dir, order) => (fs.existsSync(turnFile(dir, order))
  ? Number(fs.readFileSync(turnFile(dir, order), 'utf8')) : 0);

/** The set's person is not used again: the next frame makes another. */
export function replacePerson(dir, order) {
  fs.mkdirSync(dir, { recursive: true });
  writeAtomic(turnFile(dir, order), String(replaced(dir, order) + 1));
  for (const end of ['', '.bought', '.released']) {
    fs.rmSync(path.join(dir, `set-person-${order}.png${end}`),
      { force: true });
  }
}

// one set at a time: two late pieces make its person once
const turns = new Map();
export function peopleFrames(i) {
  const key = `${i.dir} ${i.order}`;
  const run = (turns.get(key) ?? Promise.resolve())
    .catch(() => {}).then(() => framesOf(i));
  turns.set(key, run);
  return run.finally(() => { if (turns.get(key) === run) turns.delete(key); });
}

// a design the order asks for that fails is a failure: tried again and
// then held, never sent as the plain picture
const failed = (why) => new Error(`the design asked for failed: ${why}`);
/** `make()`, whatever it throws said as a failed design; a file that
 * cannot be read, or gets no answer, keeps its own words and its row. */
const designed = async (make) => {
  try { return await make(); } catch (e) {
    // silence is no failed design: it is asked again by the clock
    if (e?.unreadable || e?.unprepared || e?.noAnswer) throw e;
    throw failed(String(e?.message ?? e));
  }
};

/** `make()`, a failed design tried twice more (its picture is kept, so a
 * retry buys nothing): `{ got }`, or `{ failed }` with why. Every road
 * that makes a piece asks through here, so the piece alone is held. */
export async function pieceMade(make, tries = 3) {
  try { return { got: await make() }; } catch (e) {
    if (!/^the design asked for failed/.test(e?.message)) throw e;
    return tries > 1 ? pieceMade(make, tries - 1) : { failed: e.message };
  }
}

/** A post's finished files: designed (through `draw`), or the plain
 * picture. Returns { files, design?, standIn }. */
export async function finishPost({ id, w, r, dir, draw, layout,
  ...ctx }) {
  const plain = () => { fs.writeFileSync(path.join(dir, `${id}.png`),
    r.bytes); return [`${id}.png`]; };
  if (!w.design) return { files: plain(), standIn: r.standIn,
      unsent: r.unsent };
  if (layout && usesLayout(w)) {
    const l = await designed(() => layout({ id, w, art: r.bytes,
      scenes: r.scenes, dir }));
    return { files: l.files, standIn: r.standIn, unsent: r.unsent,
      design: l.design };
  }
  const d = await designed(() => draw({ id, d: w.design, art: r.bytes,
    standIn: r.standIn, dir, ...ctx }));
  if (!d.ok) throw failed(d.reasons.join('; '));
  return { files: d.files, standIn: r.standIn, unsent: r.unsent, design: {
    ...d.design, ...(w.design.seed ? { seed: w.design.seed } : {}),
    ...(w.design.people ? { people: r.character ?? true } : {}) } };
}
