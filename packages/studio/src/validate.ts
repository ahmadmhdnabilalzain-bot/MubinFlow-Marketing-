// Validation: a composition is refused with reasons a writer can act
// on: which clip, which property, what is allowed.
import type { z } from 'zod';
import { drawnRefusal } from './drawn';
import { COMPONENTS, componentOf } from './registry';
import { resolveProps, schemaOf, type ComponentDef } from './component';
import { compositionSchema, type Composition } from './schema';
import { checkScene } from './validate-scene';
import { finishGaps } from './finish-gaps';
import { checkSources } from './validate-sources';

export interface Refusal {
  where: string;
  message: string;
}

export type Validation =
  | { ok: true; composition: Composition }
  | { ok: false; refusals: Refusal[] };

export const format = (r: Refusal): string => `${r.where}: ${r.message}`;

function issueText(i: z.core.$ZodIssue, allowed: string[]): string {
  const path = i.path.join('.');
  if (i.code === 'unrecognized_keys') {
    const keys = (i as { keys: string[] }).keys.join(', ');
    return `unknown property ${keys}; allowed: ${allowed.join(', ')}`;
  }
  if (i.code === 'invalid_type' && i.message.startsWith('Invalid input')) {
    return `property "${path}" is missing or has the wrong type`;
  }
  return path ? `property "${path}": ${i.message}` : i.message;
}

function topLevel(raw: unknown): Refusal[] | Composition {
  const r = compositionSchema.safeParse(raw);
  if (r.success) return r.data;
  return r.error.issues.map((i) => ({
    where: i.path.length ? i.path.join('.') : 'composition',
    message: i.message }));
}

function checkClip(
  c: Composition, clipIdx: [number, number], def: ComponentDef,
): Refusal[] {
  const clip = c.tracks[clipIdx[0]]?.clips[clipIdx[1]];
  if (!clip) return [];
  const where = `clip "${clip.id}" (${clip.component})`;
  const drawn = drawnRefusal(clip.component, clip.props);
  if (drawn) return [{ where, message: drawn }];
  const parsed = schemaOf(def).safeParse(resolveProps(def, clip.props));
  const allowed = def.props.map((s) => s.name);
  if (!parsed.success) {
    return parsed.error.issues.map((i) =>
      ({ where, message: issueText(i, allowed) }));
  }
  const props = parsed.data as Record<string, unknown>;
  const out: Refusal[] = [];
  for (const r of checkSources(c, def, props)) {
    out.push({ where, message: `property "${r.prop}": ${r.message}` });
  }
  const env = { fps: c.canvas.fps, canvas: c.canvas, safe: c.safe,
    clipFrames: clip.to - clip.from + 1 + clip.preroll };
  const extra = (def.check?.(props, env) ?? []).map((m) =>
    ({ where, message: m }));
  return [...out, ...extra];
}

function languages(value: unknown, into: Set<string>): void {
  if (Array.isArray(value)) value.forEach((v) => languages(v, into));
  else if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    if (typeof o.text === 'string' && typeof o.lang === 'string') {
      into.add(o.lang);
    }
    Object.values(o).forEach((v) => languages(v, into));
  }
}

function checkClips(c: Composition): Refusal[] {
  const out: Refusal[] = [];
  const seen = new Set<string>();
  c.tracks.forEach((t, ti) => t.clips.forEach((clip, ci) => {
    const where = `clip "${clip.id}"`;
    if (seen.has(clip.id)) {
      out.push({ where, message: 'clip ids must be unique' });
    }
    seen.add(clip.id);
    if (clip.to < clip.from || clip.to >= c.canvas.frames) {
      out.push({ where, message: `frames ${clip.from} to ${clip.to}: `
        + `"to" must be at least "from" and under ${c.canvas.frames}` });
    }
    const def = componentOf(clip.component);
    if (!def) {
      out.push({ where, message: `unknown component "${clip.component}"; `
        + `known: ${Object.keys(COMPONENTS).join(', ')}` });
      return;
    }
    out.push(...checkClip(c, [ti, ci], def));
    const langs = new Set<string>();
    languages(clip.props, langs);
    for (const l of langs) {
      if (!c.fonts.some((f) => f.lang === l)) {
        out.push({ where, message: `text in "${l}" but no font for "${l}" `
          + 'in "fonts"' });
      }
    }
  }));
  return out;
}

/** Least clearance between the text of two clips on screen together,
 * as a share of the frame height (48 px on 1920). */
export const MIN_CLEARANCE = 0.025;
/** Overlaps shorter than this are hand-overs, not co-existence. */
const HANDOVER = 6;

type AnyClip = Composition['tracks'][0]['clips'][0];

function bandOfClip(c: Composition, clip: AnyClip) {
  const def = componentOf(clip.component);
  if (!def?.band) return null;
  const props = resolveProps(def, clip.props);
  try {
    return def.band(props, { canvas: c.canvas, safe: c.safe });
  } catch {
    return null;
  }
}

/** Two pieces of text on screen together must not touch. */
function checkClearance(c: Composition): Refusal[] {
  const clips = c.tracks.flatMap((t) => t.clips);
  const out: Refusal[] = [];
  for (let i = 0; i < clips.length; i++) {
    for (let j = i + 1; j < clips.length; j++) {
      const a = clips[i] as typeof clips[0];
      const b = clips[j] as typeof clips[0];
      const shared = Math.min(a.to, b.to) - Math.max(a.from, b.from) + 1;
      if (shared < HANDOVER) continue;
      const ba = bandOfClip(c, a);
      const bb = bandOfClip(c, b);
      if (!ba || !bb) continue;
      const gap = Math.max(ba.i0 - bb.i1, bb.i0 - ba.i1) * c.canvas.height;
      const need = MIN_CLEARANCE * c.canvas.height;
      if (gap < need) {
        out.push({ where: `clips "${a.id}" and "${b.id}"`,
          message: `their text is ${Math.round(gap)} px apart for `
            + `${shared} frames; it needs at least ${Math.round(need)} px. `
            + 'Move one with "y", or change when each is on screen' });
      }
    }
  }
  return out;
}

function checkRest(c: Composition): Refusal[] {
  const out: Refusal[] = [];
  const { width, height } = c.canvas;
  if (c.safe.left + c.safe.right >= width
    || c.safe.top + c.safe.bottom >= height) {
    out.push({ where: 'safe', message: 'the safe zone leaves no room '
      + `inside the ${width} x ${height} canvas` });
  }
  for (const cue of c.cues) {
    const src = c.sources.find((s) => s.id === cue.source);
    if (!src || src.kind !== 'sound') {
      out.push({ where: `cue "${cue.id}"`, message: `source `
        + `"${cue.source}" is not a sound source of this composition` });
    }
    if (cue.at >= c.canvas.frames) {
      out.push({ where: `cue "${cue.id}"`, message: `"at" ${cue.at} is `
        + `after the last frame ${c.canvas.frames - 1}` });
    }
  }
  return out;
}

/** `finished`: also refuse a piece with no motion blur or no depth of
 * field (4ae). Off for drafts and tests of single features. */
export function validateComposition(raw: unknown,
  opts: { finished?: boolean } = {}): Validation {
  const top = topLevel(raw);
  if (Array.isArray(top)) return { ok: false, refusals: top };
  const refusals = [...checkClips(top), ...checkRest(top), ...checkScene(top),
    ...(opts.finished ? finishGaps(top) : [])];
  if (refusals.length === 0) refusals.push(...checkClearance(top));
  return refusals.length
    ? { ok: false, refusals } : { ok: true, composition: top };
}
