// The novelty gate (client memory, owner rule 4vc): each new concept or
// piece is compared with the client's past pieces. The same idea, hook,
// copy, visual world or hero device, or a picture within PICTURE_DISTANCE
// bits of an earlier one, is refused in words with the earlier piece
// named. A format that won may be used again; it is never compared.
// Pure: no model, no file.
import { norm, overlap } from './concept-breadth.mjs';
import { HERO_DEVICES, IDEA_SAME, VISUAL_WORLDS } from './concept-distinct.mjs';
import { hamming, PICTURE_DISTANCE } from './phash.mjs';
import { windowOf } from './client-record.mjs';

export const HOOK_SAME = 0.6;
export const COPY_SAME = 0.8;

/** A new item's fingerprint, from a concept (`distinct`, headline) or a
 * flat piece. */
export function printOf(c) {
  const d = c.distinct ?? {};
  return { id: c.id ?? d.name ?? '?', idea: c.idea ?? d.idea ?? '',
    hook: c.hook ?? c.headline ?? '', copy: c.copy ?? '',
    visualWorld: c.visualWorld ?? d.visualWorld,
    heroDevice: c.heroDevice ?? d.heroDevice,
    pictures: c.pictures ?? [] };
}

const same = (a, b, at) => norm(a) !== '' && (norm(a) === norm(b)
  || overlap(a, b) >= at);
const named = (p) => `the earlier piece ${p.id} (${p.date}, ${p.channel}: `
  + `"${p.idea}")`;

function textHits(n, p) {
  const out = [];
  if (same(n.idea, p.idea, IDEA_SAME)) out.push('the same big idea');
  if (same(n.hook, p.hook, HOOK_SAME)) out.push('the same hook');
  if (same(n.copy, p.copy ?? '', COPY_SAME)) out.push('the same copy');
  return out;
}

function lookHits(n, p) {
  const out = [];
  if (n.visualWorld && n.visualWorld === p.visualWorld) {
    out.push(`the same visual world "${p.visualWorld}"`);
  }
  if (n.heroDevice && n.heroDevice === p.heroDevice) {
    out.push(`the same hero device "${p.heroDevice}"`);
  }
  return out;
}

function pictureHits(n, p) {
  const out = [];
  for (const a of n.pictures) {
    for (const b of p.pictures ?? []) {
      const d = hamming(a.hash, b.hash);
      if (d <= PICTURE_DISTANCE) {
        out.push(`picture ${a.name ?? '?'} is near-identical to ${
          b.name ?? '?'} (${d} of 64 hash bits differ, at most ${
          PICTURE_DISTANCE} is the same picture)`);
      }
    }
  }
  return out;
}

/** Why the new items repeat the client's past work; [] when they do
 * not. Ideas, hooks and copy are compared with every past piece;
 * visual worlds, hero devices and pictures with the last 12 months. */
export function noveltyProblems(items, record, now, months) {
  const { recent } = windowOf(record, now, months);
  const out = [];
  for (const raw of items) {
    const n = printOf(raw);
    for (const p of record.pieces) {
      const hits = [...textHits(n, p), ...(recent.includes(p)
        ? [...lookHits(n, p), ...pictureHits(n, p)] : [])];
      if (hits.length > 0) {
        out.push(`concept ${n.id}: ${hits.join('; ')} as ${named(p)}: the `
          + 'idea, hook, visuals and copy never repeat for a returning '
          + 'client (a winning format may)');
      }
    }
  }
  return out;
}

/** The routes the client has never had: visual worlds and hero devices
 * no past piece used. */
export function neverHad(record) {
  const had = (k) => new Set(record.pieces.map((p) => p[k]));
  const w = had('visualWorld');
  const h = had('heroDevice');
  return { visualWorlds: VISUAL_WORLDS.filter((x) => !w.has(x)),
    heroDevices: HERO_DEVICES.filter((x) => !h.has(x)) };
}

/** One fresh angle per order (the brief names it): a route from the
 * record's never-had lists, rotated by the number of past pieces so
 * successive orders are pointed at different routes. */
export function freshAngle(record) {
  const { visualWorlds: w, heroDevices: h } = neverHad(record);
  const at = record.pieces.length;
  return { visualWorld: w.length ? w[at % w.length] : null,
    heroDevice: h.length ? h[at % h.length] : null };
}

/** Why the new set holds no route the client has never had, when one
 * is left to take; [] otherwise. */
export function freshProblems(items, record) {
  const { visualWorlds: w, heroDevices: h } = neverHad(record);
  if (record.pieces.length === 0 || (!w.length && !h.length)) return [];
  const ps = items.map(printOf);
  const hit = ps.some((p) => w.includes(p.visualWorld)
    || h.includes(p.heroDevice));
  return hit ? [] : ['no concept takes a route the client has never had '
    + `(visual worlds left: ${w.join(', ') || 'none'}; hero devices left: ${
      h.join(', ') || 'none'}): one fresh angle per order`];
}
