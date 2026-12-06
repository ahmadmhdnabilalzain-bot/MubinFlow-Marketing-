// Refusals for the scene-level kinds: joins, camera moves and finish
// steps. Each says which entry, which property and what to change.
import type { z } from 'zod';
import {
  FINISHES, JOINS, MOVES, finishOf, joinOf, moveOf,
} from './registry';
import { propsSchema, withDefaults, type PropSpec } from './props';
import type { Composition } from './schema';
import type { Refusal } from './validate';

interface Kindly {
  meta: { id: string };
  props: readonly PropSpec[];
}

function issues(i: z.core.$ZodIssue, allowed: string[]): string {
  const path = i.path.join('.');
  if (i.code === 'unrecognized_keys') {
    return `unknown property ${(i as { keys: string[] }).keys.join(', ')}; `
      + `allowed: ${allowed.join(', ')}`;
  }
  return path ? `property "${path}": ${i.message}` : i.message;
}

/** Parses props against a kind's specs; returns refusals or the props. */
function parse(
  where: string, def: Kindly, given: Record<string, unknown>,
): Refusal[] | Record<string, unknown> {
  const r = propsSchema(def.props).safeParse(withDefaults(def.props, given));
  if (r.success) return r.data as Record<string, unknown>;
  const allowed = def.props.map((s) => s.name);
  return r.error.issues.map((i) => ({ where, message: issues(i, allowed) }));
}

const known = (kinds: Record<string, unknown>) => Object.keys(kinds).join(', ');

function ends(c: Composition, id: string) {
  return c.tracks.flatMap((t) => t.clips).find((x) => x.id === id);
}

function checkJoin(c: Composition, j: Composition['joins'][0]): Refusal[] {
  const where = `join "${j.id}" (${j.kind})`;
  const def = joinOf(j.kind);
  if (!def) {
    return [{ where, message: `unknown join kind "${j.kind}"; known: `
      + `${known(JOINS) || 'none'}` }];
  }
  const out: Refusal[] = [];
  const last = j.at + j.frames - 1;
  if (last >= c.canvas.frames) {
    out.push({ where, message: `the window ${j.at} to ${last} ends after `
      + `the last frame ${c.canvas.frames - 1}; lower "at" or "frames"` });
  }
  for (const [role, id] of [['out', j.out], ['in', j.in]] as const) {
    const clip = ends(c, id);
    if (!clip) {
      out.push({ where, message: `"${role}" names clip "${id}", which is `
        + `not in this composition; clips are: ${c.tracks.flatMap((t) =>
          t.clips.map((x) => x.id)).join(', ')}` });
      continue;
    }
    if (clip.from > j.at) {
      out.push({ where, message: `clip "${id}" starts at ${clip.from} but `
        + `the window opens at ${j.at}: move its "from" back by `
        + `${clip.from - j.at} frames` });
    }
    if (clip.to < last) {
      out.push({ where, message: `clip "${id}" ends at ${clip.to} but the `
        + `window runs to ${last}: extend its "to" by ${last - clip.to} `
        + 'frames' });
    }
  }
  if (j.out === j.in) {
    out.push({ where, message: '"out" and "in" are the same clip' });
  }
  const props = parse(where, def, j.props);
  if (Array.isArray(props)) return [...out, ...props];
  const env = { fps: c.canvas.fps, canvas: c.canvas, safe: c.safe,
    frames: j.frames };
  return [...out, ...(def.check?.(props, env) ?? []).map((message) =>
    ({ where, message }))];
}

function checkMove(
  c: Composition, m: Composition['camera']['moves'][0],
): Refusal[] {
  const where = `camera move "${m.id}" (${m.kind})`;
  const def = moveOf(m.kind);
  if (!def) {
    return [{ where, message: `unknown move kind "${m.kind}"; known: `
      + `${known(MOVES) || 'none'}` }];
  }
  const out: Refusal[] = [];
  if (m.to <= m.from || m.to >= c.canvas.frames) {
    out.push({ where, message: `frames ${m.from} to ${m.to}: "to" must `
      + `be after "from" and under ${c.canvas.frames}` });
  }
  const props = parse(where, def, m.props);
  if (Array.isArray(props)) return [...out, ...props];
  const env = { fps: c.canvas.fps, canvas: c.canvas, safe: c.safe,
    frames: m.to - m.from + 1 };
  return [...out, ...(def.check?.(props, env) ?? []).map((message) =>
    ({ where, message }))];
}

function checkStep(
  c: Composition, f: Composition['finish'][0],
): Refusal[] {
  const where = `finish "${f.id}" (${f.kind})`;
  const def = finishOf(f.kind);
  if (!def) {
    return [{ where, message: `unknown finish kind "${f.kind}"; known: `
      + `${known(FINISHES) || 'none'}` }];
  }
  const out: Refusal[] = [];
  const from = f.from ?? 0;
  const to = f.to ?? c.canvas.frames - 1;
  if (to < from || to >= c.canvas.frames) {
    out.push({ where, message: `frames ${from} to ${to}: "to" must be at `
      + `least "from" and under ${c.canvas.frames}` });
  }
  const props = parse(where, def, f.props);
  if (Array.isArray(props)) return [...out, ...props];
  const env = { fps: c.canvas.fps, canvas: c.canvas };
  return [...out, ...(def.check?.(props, env) ?? []).map((message) =>
    ({ where, message }))];
}

function duplicates(what: string, ids: string[]): Refusal[] {
  return ids.filter((x, i) => ids.indexOf(x) !== i).map((id) => ({
    where: `${what} "${id}"`, message: `${what} ids must be unique` }));
}

export function checkScene(c: Composition): Refusal[] {
  const clips = new Set(c.tracks.flatMap((t) => t.clips.map((x) => x.id)));
  const clash = c.joins.filter((j) => clips.has(j.id)).map((j) => ({
    where: `join "${j.id}"`, message: 'a join id must differ from every '
      + 'clip id; rename the join' }));
  return [
    ...duplicates('join', c.joins.map((j) => j.id)), ...clash,
    ...duplicates('camera move', c.camera.moves.map((m) => m.id)),
    ...duplicates('finish', c.finish.map((f) => f.id)),
    ...c.joins.flatMap((j) => checkJoin(c, j)),
    ...c.camera.moves.flatMap((m) => checkMove(c, m)),
    ...c.finish.flatMap((f) => checkStep(c, f)),
  ];
}
