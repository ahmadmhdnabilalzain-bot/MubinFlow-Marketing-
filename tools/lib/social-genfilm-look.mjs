// The look of a generated film's shots (LEDGER 4vy, capability reach
// f-grammar, row T01): a shot made from words must name its camera.
// The scene the writer gives is checked and completed with the three
// things the film grammar asks of every shot (packages/media-gen
// prompt-grammar-film, lint-film): one camera move, a lens and the
// light. A hollow word (a genre word, a quality booster, a request
// for words on screen) is refused in words before any call. What the
// writer already named is never overwritten. Free: no call, no file.
// A shot that shows an effect also names the craft lines it used
// (social-genfilm-craft.mjs). The word lists are the ones packages/
// media-gen holds, copied so a plain node test can read them;
// tools/lib/social-genfilm-cases.mjs (run under tsx) fails if one
// drifts from its source.

import { craftOf, craftRefusal } from './social-genfilm-craft.mjs';

/** Words refused in a scene, by kind. */
export const WORDS = {
  filler: ['cinematic', 'epic', 'dynamic', 'beautiful', 'perfect',
    'realistic', 'high quality'],
  booster: ['8k', '4k', 'masterpiece', 'award-winning',
    'trending on artstation', 'unreal engine', 'ultra-realistic',
    'hyper-detailed', 'stunning', 'breathtaking', 'best quality',
    'highly detailed'],
  screen: ['subtitle', 'subtitles', 'caption', 'captions', 'lower third',
    'title card', 'logo text', 'text overlay', 'on-screen text',
    'written on', 'the words', 'lettering', 'slogan on'],
  label: ['power shift', 'hidden want', 'subtext', 'dramatic function',
    'felt_intent', 'prompt_carriers'],
};
const WHY = {
  filler: 'a genre word stands in for a field: name the lens, the light '
    + 'or the one move instead',
  booster: 'a keyword, not a fact: say what is seen instead',
  screen: 'words on screen are laid by the renderer, never asked of the '
    + 'model',
  label: 'a planning word must not reach a model',
};

const has = (t, w) => new RegExp(`(^|[^\\p{L}\\p{N}])${w}($|[^\\p{L}\\p{N}])`,
  'iu').test(t);

/** `[{ kind, word }]`: each banned word the scene holds. */
export function bannedIn(scene) {
  return Object.entries(WORDS).flatMap(([kind, ws]) => ws
    .filter((w) => has(String(scene ?? ''), w)).map((word) => ({ kind,
      word })));
}

/** The reasons a scene cannot be sent, in words; [] when it can. */
export const lookRefusal = (scene) => [...bannedIn(scene).map((b) => `the `
  + `scene holds "${b.word}": ${WHY[b.kind]}`), ...craftRefusal(scene)];

export const MOVE = new RegExp(
  '\\b(push(es|ing)?[- ]in|pull(s|ing)?[- ](out|back)'
  + '|dolly|zoom(s|ing)? (in|out)|pan(s|ning)? (left|right|across|up|down'
  + '|over|along|to)|(slow|smooth|gentle|whip) pan|tilt(s|ing)? (up|down)'
  + '|tracking (shot|camera|move)|track(s|ing)? (left|right|alongside)'
  + '|orbit(s|ing)?|arc(s|ing)? around|crane|boom(s)? up|hand-?held'
  + '|locked[- ]off|static camera|rack focus|camera (does not|doesn\'t) '
  + 'move)\\b', 'i');
export const LENS =
  /\b\d{2,3}\s?mm\b|\b(wide|telephoto|macro|anamorphic) lens\b/i;
export const LIGHT = new RegExp('\\b(light|lighting|lit|lamps?|sun|sunlight'
  + '|sunrise|sunset|dawn|dusk|daylight|golden hour|window|overcast|neon'
  + '|candle(light)?|glow|shadows?)\\b', 'i');
const TIGHT = /\b(close-?up|detail|macro|hands?|fingers|steam|crumbs?)\b/i;
const WIDE = new RegExp('\\b(wide|establishing|whole|street|shopfront'
  + '|interior|room|skyline)\\b', 'i');

function lensFor(scene, spoken) {
  if (spoken) return '50 mm lens, natural depth';
  if (TIGHT.test(scene)) return '85 mm lens, shallow depth';
  if (WIDE.test(scene)) return '24 mm lens, deep focus';
  return '35 mm lens, natural depth';
}

/** A face holds still; a silent shot moves once, with where it stops. */
const moveFor = (spoken, seconds) => spoken
  ? 'locked-off, the frame does not move'
  : `slow push-in, about 1 metre over ${seconds} seconds, until the `
    + 'subject fills the frame';

const stop = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

/** The scene completed: `{ text, added }`, `added` naming what was
 * missing ("move", "lens", "light"). Words already there stay. */
export function lookOf(scene, { spoken = false, seconds = 4,
  extend = false } = {}) {
  const base = String(scene).trim();
  const add = [];
  const as = (say) => (extend ? 'as in the shot before' : say);
  if (!MOVE.test(base)) add.push(['move', `Camera: ${extend ? 'the move '
    + 'of the shot before carries on' : moveFor(spoken, seconds)}.`]);
  if (!LENS.test(base)) add.push(['lens', `Lens: ${as(lensFor(base,
    spoken))}.`]);
  if (!LIGHT.test(base)) add.push(['light', `Light: ${as('soft window '
    + 'light')}.`]);
  return { text: [stop(base), ...add.map((a) => a[1])].join(' '),
    added: add.map((a) => a[0]) };
}

/** Every planned shot's scene checked and completed, in place, before
 * any call is paid for. `d.look(scene, { seconds })` (the real one
 * reads the scene through the media-gen film lint) throws when the
 * text is refused and answers `{ faults: [codes] }` otherwise; a host
 * with no `look` door keeps the plain completion. Each shot gains
 * `look: { asked, added, faults? }`. */
export async function looksOf({ plan, d }) {
  for (const s of plan.shots) {
    const lk = lookOf(s.scene, { spoken: s.spoken, seconds: s.seconds,
      extend: s.extends === true });
    const check = d.look ? await d.look(lk.text, { seconds: s.seconds })
      : undefined;
    s.look = { asked: s.scene, added: lk.added,
      ...(check?.faults?.length ? { faults: check.faults } : {}) };
    const craft = craftOf(s.scene);
    if (craft) s.look.craft = craft;
    s.scene = lk.text;
  }
  return plan;
}
