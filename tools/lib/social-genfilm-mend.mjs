// A shot the realism judge refuses (LEDGER 4zj) is made once more on the
// same inputs, in the judge's words: two takes in all (4k). Refused again,
// another planned shot of the same beat serves it, or the film is held and
// the Account Manager told. One release on record (people-takes.mjs) buys
// one more take, rewritten by the director's seat (5av) under the manager's
// ruling. What was said and decided is kept beside the paid answers, so a
// rerun takes the same road and buys nothing.
import { goesOn } from './talk-state.mjs';
import { heldError } from './held-row.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { sceneFaults } from './social-people.mjs';
import { lookOf, lookRefusal } from './social-genfilm-look.mjs';
import { shotsLookMade } from './social-genfilm-people.mjs';
import { TAKES } from './people-takes.mjs';
import { pictureKey } from './picture-identity.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';

export const MODELS = ['muse_video_2_0', 'happy_wan'];

const sha = (x) => createHash('sha256').update(x).digest('hex').slice(0, 24);

/** What a shot is asked with: the writer's words, model and pictures. A
 * change in any of them starts its history again. */
function baseKey(s, model, dir) {
  const sheets = (s.bound?.sheets ?? []).filter(Boolean)
    .map((f) => sha(fs.readFileSync(path.join(dir, f))));
  return `${s.id}:${sha(JSON.stringify([s.scene, model, sheets]))}`;
}

/** The film and plan with each shot as the director last wrote it. */
function directed({ film, plan, keys, memo }) {
  const shots = [...film.shots];
  const planned = plan.shots.map((s) => {
    const last = memo.mended(keys.get(s.id)).at(-1);
    if (!last) return s;
    const i = Number(s.id.slice(1)) - 1;
    shots[i] = { ...shots[i], ...(last.scene ? { scene: last.scene } : {}) };
    // the new words are completed by the look as the writer's were
    return { ...s, ...(last.scene ? { scene: lookOf(last.scene,
      { spoken: s.spoken, seconds: s.seconds,
        extend: s.extends === true }).text } : {}),
      ...(last.model ? { model: last.model, modelReason: last.why } : {}),
      ...(last.release && { release: last.release }) };
  });
  return { film: { ...film, shots }, plan: { ...plan, shots: planned } };
}

const held = (why) => Object.assign(new Error(`${why} (LEDGER 4zj), so the `
  + 'film is not shown'), { unprepared: true });

/** Another planned shot of the same act of the beat sheet, or nothing. */
function sameBeat({ film, made, id }) {
  const act = (film.prepared?.beatSheet?.acts ?? [])
    .find((a) => a?.shots?.includes(id));
  return made.find((m) => m.id !== id && !m.absorbed
    && act?.shots.includes(m.id));
}

/** The director's new words for a refused shot, checked. */
async function rewrite({ s, now, faults, d }) {
  if (!d.direct) throw held(`shot ${s.id} is released and this host `
    + 'has no director seat to rewrite it');
  const got = await d.direct({ shot: s.id, scene: now.scene,
    model: now.model, faults, models: MODELS });
  const scene = got?.scene?.trim(), model = got?.model;
  if (model !== undefined && !MODELS.includes(model)) {
    throw held(`the director named a model that is not allowed: ${model}`);
  }
  if ((!scene || scene === now.scene) && (!model || model === now.model)) {
    throw held(`the director changed nothing in shot ${s.id}`);
  }
  const wrong = scene ? [...sceneFaults(scene), ...lookRefusal(scene)] : [];
  if (wrong.length) throw held(`the director's scene for shot ${s.id}: `
    + wrong.join('; '));
  return { ...(scene && scene !== now.scene ? { scene } : {}),
    ...(model && model !== now.model ? { model } : {}),
    why: `director: ${String(got.why ?? 'rewritten after the judge refused')
    }` };
}

/** The next step for one refused shot: 'remake', 'again' (rewritten now,
 * on a release) or 'replaced'. Throws where nothing is left. */
async function step({ x, s, now, film, made, keys, memo, d }) {
  const key = keys.get(x.id);
  const takes = memo.refusedTakes(key);
  if (takes.length < TAKES) return 'remake';
  const { talk } = x;
  const mends = memo.mended(key);
  const carried = await d.talk?.spent({ key: talk });
  // one released take each time the last one bought was refused as well
  if (mends.length < (d.talk?.gate(talk).releases ?? 0)
    && takes.length >= TAKES + mends.length) {
    const faults = carried ? [...takes, `The manager ruled: ${carried}`]
      : takes;
    const change = await rewrite({ s, now, faults, d });
    // the release is spent where every release is, once
    const slot = `mend-${mends.length}`;
    const release = d.talk.spend(talk, slot);
    if (release) {
      memo.mend(key, x.id, { ...change, release, talk, slot,
        ...(carried && { carried }) });
      return 'again';
    }
  }
  const other = !s.spoken && sameBeat({ film, made, id: x.id });
  if (!other) {
    const why = `shot ${x.id} is still refused after its ${takes.length} `
      + 'takes and no other planned shot serves its beat'
      + (carried ? `; the manager ruled: ${carried}` : '');
    const row = d.talk?.told({ key: talk, why });
    throw row ? heldError(row) : held(why);
  }
  memo.replace(key, other.id);
  return 'replaced';
}

/** The refused shot's talk is told it is left out; a talk a side has not
 * confirmed holds the film, with its one row. */
async function leftOut(d, x, memo, keys) {
  const key = x.talk;
  const talk = await d.talk?.replaced({ key,
    by: `shot ${memo.replacedBy(keys.get(x.id))}` });
  if (!talk || goesOn(talk)) return;
  const why = `shot ${x.id} is left out, but its talk is not confirmed`;
  const row = d.talk.told({ key, why });
  throw row ? heldError(row) : held(why);
}

/** The shots made and every one believed, mended where they were not.
 * `make(plan, film)` makes them; kept answers are not bought again. */
export async function lookedShots({ plan, film, dir, d, make }) {
  const memo = d.refusals;
  const keys = new Map(plan.shots.map((s) => [s.id,
    baseKey(s, s.model, dir)]));
  for (;;) {
    const cur = directed({ film, plan, keys, memo });
    const made = await make(cur.plan, cur.film);
    for (const m of made) {
      const by = memo.replacedBy(keys.get(m.id));
      if (by) Object.assign(m, { absorbed: true, replaced: by });
      // its talk is this film's own: no other film's shot shares it
      const model = plan.shots.find((s) => s.id === m.id)?.model;
      m.talk = `film shot ${pictureKey({ piece: memo.film, who: m.id,
        model: model ?? MODELS[0], ratio: shapeOfFilm(film).made,
        words: keys.get(m.id) })}`;
      d.talk?.formerly?.(m.talk, `film ${m.id}`);
      // the take made after a release was written under its ruling
      m.carried = memo.mended(keys.get(m.id)).at(-1)?.carried ?? null;
    }
    let again = false;
    const why = await shotsLookMade(made, d, (x, say) => {
      memo.refuse(keys.get(x.id), x.id, sha(fs.readFileSync(
        made.find((m) => m.id === x.id).file)), say);
      return memo.refusedTakes(keys.get(x.id)).length >= TAKES;
    });
    if (!why) return made;
    // a talk still open on a shot holds the film, with nothing to mend
    if (typeof why === 'string') throw held(why);
    const no = why.no;
    for (const x of no) {
      const now = cur.plan.shots.find((s) => s.id === x.id);
      const next = await step({ x, s: plan.shots.find((s) => s.id === x.id),
        now: { model: now.model, scene: cur.film.shots[
          Number(x.id.slice(1)) - 1].scene }, film, made, keys, memo, d });
      if (next === 'replaced') await leftOut(d, x, memo, keys);
      if (next === 'remake') throw held(why.text);
      again = true;
    }
    if (!again) return made;
  }
}

/** The real director seat: the faults in words, its answer as JSON. */
export const directDoor = ({ ask, model }) => async ({ shot, scene,
  model: was, faults, models }) => {
  const task = 'You direct a short film. A judge refused every take of a '
    + 'shot as looking made. Change the shot so the next take '
    + 'has none of those faults: rewrite its scene (same beat, English, no '
    + 'text on screen), or keep the scene and name the other video model. '
    + `Shot ${shot}, model ${was}, one of ${models.join(' or ')}.\nSCENE: `
    + `${scene}\nFAULTS:\n${faults.map((f) => `- ${f}`).join('\n')}\n`
    + 'Answer with JSON only: {"scene"?:"...","model"?:"...","why":"..."}';
  const r = await ask({ work: 'generation-plan',
    step: 'direct', model, task, files: [] });
  return JSON.parse(/\{[\s\S]*\}/.exec(String(r.text))[0]);
};
