// A pose is the angle of every joint at one frame. Tracks give the
// angles by key; a spring joint then lags its parent's turning and
// settles. Every frame is computed from the tracks alone, so frame 50
// is the same whether or not frame 12 was drawn first.
import { EASE_NAMES, ease, type EaseName } from '../../easing';
import { clampAngle, type Joint, type Rig } from './rig';

export interface Key {
  f: number;
  a: number;
  ease?: EaseName;
}
export interface Track {
  joint: string;
  keys: Key[];
}

/** Why the tracks cannot be used, as sentences. */
export function validateTracks(raw: unknown, rig: Rig): string[] {
  const out: string[] = [];
  if (!Array.isArray(raw)) return ['tracks must be a list of tracks'];
  for (const t of raw) {
    if (!rig.joints.some((j) => j.id === t?.joint)) {
      out.push(`track joint "${t?.joint}" is no joint of this rig`);
      continue;
    }
    const keys = Array.isArray(t.keys) ? t.keys : [];
    if (keys.length === 0) out.push(`track "${t.joint}" has no keys`);
    keys.forEach((k: Key, i: number) => {
      if (!Number.isFinite(k?.f) || !Number.isFinite(k?.a)) {
        out.push(`track "${t.joint}": key ${i + 1} needs f and a numbers`);
      } else if (i > 0 && k.f <= keys[i - 1].f) {
        out.push(`track "${t.joint}": key frames must rise, key ${i + 1} `
          + `is at ${k.f} after ${keys[i - 1].f}`);
      }
      if (k?.ease && !EASE_NAMES.includes(k.ease)) {
        out.push(`track "${t.joint}": ease "${k.ease}" is not known`);
      }
    });
  }
  return out;
}

export function parseTracks(text: string, rig: Rig): Track[] {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch (e) {
    throw new Error(`tracks are not valid JSON (${(e as Error).message})`);
  }
  const why = validateTracks(raw, rig);
  if (why.length) throw new Error(why.join('; '));
  return raw as Track[];
}

/** Angle a track gives at a (fractional) frame; holds beyond the ends. */
export function valueAt(t: Track, frame: number): number {
  const k = t.keys;
  if (frame <= k[0]!.f) return k[0]!.a;
  const last = k[k.length - 1]!;
  if (frame >= last.f) return last.a;
  let i = 0;
  while ((k[i + 1] as Key).f < frame) i++;
  const a = k[i] as Key;
  const b = k[i + 1] as Key;
  const e = ease(a.ease ?? 'sineInOut', (frame - a.f) / (b.f - a.f));
  return a.a + (b.a - a.a) * e;
}

function driven(
  rig: Rig, tracks: readonly Track[], j: Joint, frame: number,
): number {
  const own = tracks.filter((t) => t.joint === j.id)
    .reduce((s, t) => s + valueAt(t, frame), 0);
  return clampAngle(j, j.rest + own);
}

function worldAngle(
  rig: Rig, tracks: readonly Track[], j: Joint, frame: number,
): number {
  let sum = 0;
  let at: Joint | undefined = j;
  while (at) {
    sum += driven(rig, tracks, at, frame);
    at = rig.joints.find((o) => o.id === at?.parent);
  }
  return sum;
}

const SUB = 8;

/** Relative angle of a spring joint at `frame`: it lags the turning of
 * its parent chain (phi'' = -k phi - c phi' - parent''). */
function springAngle(
  rig: Rig, tracks: readonly Track[], j: Joint, frame: number, fps: number,
): number {
  const sp = j.spring as NonNullable<Joint['spring']>;
  const parent = rig.joints.find((o) => o.id === j.parent) as Joint;
  const h = 1 / (fps * SUB);
  const w = (t: number) => worldAngle(rig, tracks, parent, t * fps);
  let phi = 0;
  let vel = 0;
  for (let n = 0; n < Math.ceil(frame * SUB); n++) {
    const t = n * h;
    const acc = (w(t + h) - 2 * w(t) + w(t - h)) / (h * h);
    vel += (-sp.stiffness * phi - sp.damping * vel - acc) * h;
    phi += vel * h;
  }
  return phi;
}

/** Total angle of every joint at a frame, limits applied. */
export function anglesAt(
  rig: Rig, tracks: readonly Track[], frame: number, fps: number,
): Record<string, number> {
  const out: Record<string, number> = Object.create(null);
  for (const j of rig.joints) {
    const base = driven(rig, tracks, j, frame);
    out[j.id] = j.spring
      ? clampAngle(j, base + springAngle(rig, tracks, j, frame, fps))
      : base;
  }
  return out;
}

const REQUIRES: Record<string, string[]> = {
  wave: ['shoulder', 'elbow'], nod: ['neck'],
  'wave-nod': ['shoulder', 'elbow', 'neck'], still: [],
};
export const PRESETS = Object.keys(REQUIRES);

export function missingFor(name: string, rig: Rig): string[] {
  return (REQUIRES[name] ?? []).filter((id) =>
    !rig.joints.some((j) => j.id === id));
}

function waveTracks(len: number): Track[] {
  const up = 8;
  const down = len - 14;
  const swing: Key[] = [];
  for (let f = up, s = 1; f < down; f += 6, s = -s) {
    swing.push({ f, a: 28 * s, ease: 'sineInOut' });
  }
  return [{ joint: 'shoulder', keys: [{ f: 0, a: 0 }, { f: up, a: -150,
    ease: 'standard' }, { f: down, a: -150 }, { f: len - 1, a: 0 }] },
  { joint: 'elbow', keys: [{ f: 0, a: 0 }, ...swing, { f: len - 1, a: 0 }] }];
}

function nodTracks(len: number): Track[] {
  const keys: Key[] = [{ f: 0, a: 0 }];
  for (let f = 20, d = 1; f < len - 14; f += 10, d = -d) {
    keys.push({ f, a: d === 1 ? 14 : -2, ease: 'sineInOut' });
  }
  keys.push({ f: len - 14, a: 0 }, { f: len - 1, a: 0 });
  return [{ joint: 'neck', keys }];
}

export function presetTracks(name: string, rig: Rig, len: number): Track[] {
  const why = missingFor(name, rig);
  if (why.length) {
    throw new Error(`motion "${name}" needs a joint named "${why[0]}"`);
  }
  const wave = name === 'wave' || name === 'wave-nod';
  const nod = name === 'nod' || name === 'wave-nod';
  return [...(wave ? waveTracks(len) : []), ...(nod ? nodTracks(len) : [])];
}
