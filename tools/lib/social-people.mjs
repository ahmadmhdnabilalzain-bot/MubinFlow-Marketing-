// People in a social picture (LEDGER 4vy, unit cm-ss-picture-pipe): the
// prompt of an AI character, never a real person, and one character
// kept across a set. The first frame is made from the character sheet;
// every later frame goes through the `/edit` function of Nano Banana 3
// with the first frame as its reference, so the face and the build hold.
// Dress is modest (UAE audience). Refusals come back in words, before
// any call is made. Every part that reaches fal is replaceable (`d`).
import { createHash } from 'node:crypto';
import { standInPng } from './social-pictures.mjs';

export const DRESS = {
  'smart-modest': 'a smart long-sleeved top and trousers, modest cut',
  'casual-modest': 'a relaxed long-sleeved shirt and long trousers',
  abaya: 'a plain, well-cut abaya and a matching headscarf',
  kandura: 'a crisp white kandura and a ghutra',
  apron: 'a plain work apron over a long-sleeved top',
};
const BUILDS = ['slim', 'medium build', 'broad-shouldered'];
const HAIR = ['short dark hair', 'dark hair tied back', 'short grey-flecked'
  + ' hair', 'neat dark hair'];
const AGES = ['in their late twenties', 'in their thirties',
  'in their early forties'];

/** The tail of every people prompt. */
export const TAIL = ' Editorial photograph, natural light, no text, no'
  + ' letters, no logos, no watermark. The person is an invented AI'
  + ' character who looks like nobody real.';

const CUE = new RegExp('\\b(?:named|called|starring|featuring|'
  + 'resembling|lookalike of|likeness of|version of)\\s+(?:the\\s+)?'
  + '[A-Z][a-z]+(?:\\s+[A-Z][a-z]+)+');
const REAL = new RegExp('\\b(?:looks? like|look-?alike|likeness|resembl'
  + '\\w*|celebrit\\w*|famous|influencer|footballer|actor|actress|'
  + 'singer|politician|president|minister|sheikh|sheikha|ruler|royal|'
  + 'police|soldier|uniform|passport|id card)\\b', 'i');
const MINOR = new RegExp('\\b(?:child|children|kid|kids|baby|babies|boy|'
  + 'girl|toddler|teen\\w*|minor|infant|schoolchild\\w*|student)\\b',
'i');
const IMMODEST = new RegExp('\\b(?:swimwear|swimsuit|bikini|lingerie|'
  + 'underwear|shirtless|topless|low-cut|cleavage|sleeveless|shorts|'
  + 'miniskirt)\\b', 'i');

/** The faults of a scene's words; [] when it may be made. */
export function sceneFaults(scene) {
  const out = [];
  if (typeof scene !== 'string' || !scene.trim()) {
    return ['the scene is empty'];
  }
  if (CUE.test(scene) || REAL.test(scene)) out.push('the scene names or '
    + 'imitates a real person; a people picture shows an invented AI '
    + 'character only');
  if (MINOR.test(scene)) out.push('a people picture shows adults only');
  if (IMMODEST.test(scene)) out.push('dress stays modest: the scene asks '
    + 'for dress the audience would not expect');
  return out;
}

/** The AI character of an order: the same id and sheet every time for
 * the same business, order and dress. `brief.person` or any named person
 * is refused: the character is invented from a hash, never from a face. */
export function characterOf(brief) {
  if (brief?.person || brief?.likeness || brief?.photo) return { ok: false,
    why: 'a real person cannot be the character: the character is '
      + 'invented (no name, likeness or photograph is taken)' };
  const dress = brief?.dress ?? 'smart-modest';
  if (!(dress in DRESS)) return { ok: false, why: `dress "${dress}" is not`
    + ` one of ${Object.keys(DRESS).join(', ')}` };
  const h = createHash('sha256').update(`${brief?.business ?? ''}|${
    brief?.order ?? ''}|${dress}`).digest();
  const sheet = `One adult AI character, ${AGES[h[0] % AGES.length]}, `
    + `${BUILDS[h[1] % BUILDS.length]}, ${HAIR[h[2] % HAIR.length]}, `
    + `wearing ${DRESS[dress]}.`;
  return { ok: true, character: { id: `char-${h.toString('hex')
    .slice(0, 8)}`, dress, sheet } };
}

/** The prompt of one frame, or the reason it is refused. Frame 0 is made
 * from the sheet; a later frame says to keep the person of the reference. */
export function peoplePrompt({ character, scene, frame = 0 }) {
  const faults = sceneFaults(scene);
  if (faults.length) return { ok: false, why: faults.join('; ') };
  const keep = frame > 0 ? 'Keep the same person as in the reference '
    + 'picture: the same face, hair, build and dress. New scene: ' : '';
  return { ok: true, prompt: `${keep}${character.sheet} ${scene.trim()}`
    + TAIL };
}

/** A set of people frames with one character. `make({ prompt, ratio })`
 * and `edit({ prompt, ratio, refs })` return `{ bytes, standIn?, costUsd }`
 * or throw. Nothing is made when any scene is refused. Frames after a
 * stand-in first frame are stand-ins (no reference to keep). */
export async function makePeopleSet({ character, scenes, ratio = '4:5',
  make, edit }) {
  const prompts = scenes.map((scene, frame) => peoplePrompt({ character,
    scene, frame }));
  const bad = prompts.find((p) => !p.ok);
  if (bad) return { ok: false, why: bad.why };
  const frames = [];
  for (const [i, p] of prompts.entries()) {
    let got;
    try {
      got = i === 0 ? await make({ prompt: p.prompt, ratio })
        : frames[0].standIn ? { standIn: true, bytes: frames[0].bytes }
          : await edit({ prompt: p.prompt, ratio, refs: [{
            label: 'character-frame', bytes: frames[0].bytes }] });
    } catch (e) {
      got = { standIn: true, bytes: frames[0]?.bytes ?? standInPng(),
        why: String(e?.message ?? e).slice(0, 200) };
    }
    frames.push({ id: `${character.id}-f${i + 1}`, characterId: character.id,
      bytes: got.bytes, standIn: !!got.standIn, costUsd: got.costUsd ?? 0,
      why: got.why });
  }
  return { ok: true, character, frames };
}

const MAKE = 'google/nano-banana-3';
const EDIT = 'google/nano-banana-3/edit';
const here = new URL('../../', import.meta.url);

/** The real door: one frame through the five-step loop (LEDGER 4ty).
 * Sonnet writes the frame's prompt, the typed fal path of
 * packages/media-gen renders it (the plan is checked and priced first,
 * the call is metered and capped by the usage gateway), Opus reviews
 * the render, Sonnet adjusts, the final render is made. While the
 * review is held (4ts) nothing is final and the frame is a stand-in.
 * `job` and `dir` are the order's; `d.run` and `d.http` replace the
 * network, `d.media` the media-gen module and `d.ask` the seat
 * (tests). Returns `{ make, edit }` for
 * `makePeopleSet`. */
export function falDoor({ job, dir, planId, ...d }) {
  const render = async (endpoint, ratio, uploads, plan, stage, pid) => {
    const u = await import('./usage.mjs');
    // the order's own cap, or none where the owner's rule says none; a
    // door that is told nothing leaves what the order has set
    if (d.capUsd !== undefined) u.setCap(dir, d.capUsd);
    const m = d.media ?? await import(new URL(
      'packages/media-gen/src/index.ts', here).href);
    const check = d.check ?? await (await import(new URL(
      'packages/host-prod/src/note-source.ts', here).href))
      .motionNoteCheck()('agency');
    if (!check) throw new Error('the reference notes are not on disk');
    const ups = uploads.map((r) => m.makeUpload('image_urls', r.label,
      r.bytes));
    const badUp = ups.find((x) => x.ok === false);
    if (badUp) throw new Error(`reference refused: ${badUp.message}`);
    const op = m.planFalEndpoint(endpoint, { prompt: plan,
      aspect_ratio: ratio, resolution: '1K', num_images: 1,
      output_format: 'png' },
    { check, uploads: ups, facts: { inputPictures: ups.length } });
    if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
    const files = d.checklist ?? (await import('./plan-guidelines.mjs'))
      .guidelinesOf(d.premake).files;
    const ctx = { client: 'agency', key: 'x', http: d.http ?? u.gatedHttp,
      timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      references: [], planId: pid ?? planId, checklist: files };
    const got = await u.withUsage({ job, step: `social-people-${stage}`,
      role: 'media-generation', service: 'social-content',
      planId: pid ?? planId, checklist: files },
    () => (d.run ?? m.runFalOp)(ctx, op));
    if (got.ok === false) throw new Error(got.message);
    if (!got.files?.[0]) throw new Error('no picture came back');
    const bytes = Buffer.from(got.files[0]);
    return { content: bytes, files: [{ name: 'picture.png', bytes }],
      note: 'the picture', costUsd: got.cost / 1e6,
      model: 'nano_banana_3', route: 'fal' };
  };
  const call = async (endpoint, prompt, ratio, uploads) => {
    const { generateWith } = await import('./gen-loop-ports.mjs');
    const { withUsage } = await import('./usage.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    const ask = d.ask ?? ((c) => withUsage({ job, step: `social-people-${
      c.step}`, role: 'media-generation', service: 'social-content' },
    () => claudeAsk(c)));
    const r = await generateWith({ id: `${job}:people`, kind: 'picture',
      service: 'social', madeBy: 'gateway',
      premakeConfig: d.premake, task: 'Write the full prompt '
        + 'of one picture of a person. Answer with the prompt only.\n\n'
        + prompt }, ask, { config: d.config, render: ({ plan, stage,
      planId: pid }) => render(endpoint, ratio, uploads, plan, stage,
      pid) });
    if (r.held) throw new Error('review held (4ts): the frame is a stand-in');
    return { bytes: r.content, costUsd: r.costUsd };
  };
  return {
    make: ({ prompt, ratio }) => call(MAKE, prompt, ratio, []),
    edit: ({ prompt, ratio, refs }) => call(EDIT, prompt, ratio, refs),
  };
}
