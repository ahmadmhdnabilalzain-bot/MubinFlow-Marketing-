// A film that fails the bar goes back to its makers in the judge's words.
// The editor changes what exists and costs nothing: the order of the shots,
// a shorter cut, the music, the captions. Where only a new picture meets a
// line, the generation specialist writes that shot again, inside its two
// paid takes over all runs. What they changed is kept in the bar record as
// `recut`, so a later run assembles the same film.
import { withActions } from './actions.mjs';
import { paidCalls } from './social-genfilm-calls.mjs';
import { lookOf, lookRefusal } from './social-genfilm-look.mjs';
import { sceneFaults } from './social-people.mjs';
import { TAKES } from './people-takes.mjs';
import { mostMakes } from './make-count.mjs';

export const EDITOR = 'film-editor';
export const PAINTER = 'generation-specialist';

/** Paid takes of one shot over all runs, from the film's call record. */
export const takesOf = (dir, id, shot) => paidCalls(dir, id)
  .filter((c) => c.what === `shot ${shot}`).length;

const listed = (shots) => shots.map((s) => `- ${s.id}: ${s.seconds} s, `
  + `${s.takes} of ${TAKES} paid takes: ${s.scene}`).join('\n');

const EDIT = (points, shots, recut) => 'The finished film fails these lines '
  + `of the bar:\n${points}\n\nTHE SHOTS:\n${listed(shots)}\n\nCHANGED `
  + `SO FAR: ${JSON.stringify(recut)}\n\nSay in your own words what you `
  + 'change. Free: "order" (shot ids), "seconds" (a shorter cut by id), '
  + '"music":"none", "captions":true|false. Nothing else can be changed for '
  + 'free. A line only a new picture can meet: name the shot in "reshoot". '
  + 'Change nothing only if nothing would help. Answer one JSON object '
  + 'only: {"words":"...","order"?,"seconds"?,"music"?,"captions"?,'
  + '"reshoot"?}';

const SHOOT = (points, s) => 'The finished film fails these lines of the '
  + `bar:\n${points}\n\nShot ${s.id} is made once more. It was: ${s.scene}`
  + '\nWrite its scene again (same beat, English, no text on screen). '
  + 'Answer one JSON object only: {"words":"...","scene":"..."}';

const parsed = (text) => {
  try {
    return JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);
  } catch {
    return {};
  }
};

/** The editor's free changes that are real and new, over `recut`. */
function freeOf(got, shots, recut) {
  const ids = shots.map((s) => s.id);
  const out = {};
  if (Array.isArray(got.order) && got.order.length === ids.length
    && ids.every((i) => got.order.includes(i))) out.order = got.order;
  const secs = Object.entries(got.seconds ?? {}).filter(([i, n]) =>
    n > 0 && n < shots.find((s) => s.id === i)?.seconds);
  if (secs.length) {
    out.seconds = { ...recut.seconds, ...Object.fromEntries(secs) };
  }
  if (got.music === 'none') out.music = 'none';
  if (typeof got.captions === 'boolean') out.captions = got.captions;
  const was = JSON.stringify;
  return Object.fromEntries(Object.entries(out).filter(([k, v]) =>
    was(v) !== was(k === 'order' ? recut.order ?? ids : recut[k])));
}

async function reshot({ points, shots, asked, say, most }) {
  const scenes = {};
  const words = [];
  for (const s of shots.filter((x) => asked.includes(x.id)
    && x.takes < most)) {
    const got = parsed(await withActions({ pieceId: s.id },
      () => say(PAINTER, 'shot', SHOOT(points, s))));
    const scene = got.scene?.trim();
    if (!scene || scene === s.scene
      || sceneFaults(scene).length || lookRefusal(scene).length) continue;
    scenes[s.id] = scene;
    words.push(String(got.words ?? '').trim());
  }
  return { scenes, words: words.filter(Boolean) };
}

/** What the makers say to `points`, and the new recut where they change
 * something. */
export async function remade({ points, shots, recut, say, talk }) {
  const got = parsed(await say(EDITOR, 'answer', EDIT(points, shots, recut)));
  const free = freeOf(got, shots, recut);
  const asked = [got.reshoot ?? []].flat();
  // a release of a ruling against the film buys a shot one more take
  const shot = await reshot({ points, shots, asked, say,
    most: mostMakes(talk, TAKES) });
  const scenes = Object.keys(shot.scenes);
  const words = [String(got.words ?? '').trim(), ...shot.words]
    .filter(Boolean).join(' ');
  if (!Object.keys(free).length && !scenes.length) return { words };
  return { words, recut: { ...recut, ...free, ...(scenes.length
    ? { scenes: { ...recut.scenes, ...shot.scenes } } : {}) },
  what: [...Object.keys(free), ...scenes.map((i) => `new shot ${i}`)] };
}

/** The film and plan as the recut has them, before any shot is made. */
export function recutFilm({ film, plan, recut }) {
  const at = (i) => recut.scenes?.[`s${i + 1}`];
  const planned = plan.shots.map((s) => (recut.scenes?.[s.id] ? { ...s,
    scene: lookOf(recut.scenes[s.id], { spoken: s.spoken,
      seconds: s.seconds, extend: s.extends === true }).text } : s));
  return { plan: { ...plan, shots: planned }, film: { ...film,
    ...(recut.music === 'none' ? { music: 'none', score: undefined } : {}),
    ...(recut.captions === undefined ? {}
      : { captions: recut.captions }),
    shots: film.shots.map((s, i) => (at(i) ? { ...s, scene: at(i) } : s)) } };
}

/** The made shots as the recut cuts them: shorter, and in its order. */
export function recutMade(made, recut) {
  const cut = made.map((m) => {
    const n = recut.seconds?.[m.id];
    return n < m.seconds ? { ...m, seconds: n,
      handle: (m.handle ?? 0) + m.seconds - n } : m;
  });
  const at = (m) => (recut.order ?? []).indexOf(m.id);
  return recut.order ? [...cut].sort((a, b) => at(a) - at(b)) : cut;
}
