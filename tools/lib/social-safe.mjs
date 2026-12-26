// The last door before a client (LEDGER 4zd): a figure or a rank nothing
// on file proves, and a thing the client refused, never pass. The
// offending sentence is taken out; where that leaves no piece, it is
// `held`: the finding is its writer's to mend. Code writes no words of
// its own.
import { textClaims, withoutSentences } from './social-claims.mjs';
import { claimFaults } from './social-positioning.mjs';
import { refusedFaults } from './social-refused.mjs';

/** The faults that are never a matter of taste. */
export const hardFaults = (w, brief, { things = [], passed = [] } = {}) => [
  ...claimFaults(w, brief.positioning, brief),
  ...refusedFaults(things, w, passed)];

// a text the reader must have is still there
const whole = (w, langs) => langs.every((l) => (!w.caption
  || w.caption[l]?.trim()) && (!w.design?.copy?.[l]
  || w.design.copy[l].headline?.trim()));

function cut(w, brief, { things }) {
  const refused = (s) => refusedFaults(things, { picture: s }).length > 0;
  const bad = (s) => refused(s)
    || textClaims(s, brief.positioning, brief).length > 0;
  const out = withoutSentences(w, bad, { pictures: things.length > 0 });
  if (!out.campaign?.things) return out;
  return { ...out, campaign: { ...out.campaign, things: out.campaign.things
    .filter((x) => !refused(String(x?.thing))) } };
}

// a line of the video that the cut left with nothing
const emptied = (a, b) => (typeof a === 'string'
  ? a.trim() !== '' && !b?.trim()
  : Object.entries(a ?? {}).some(([k, v]) => emptied(v, b?.[k])));
const VIDEO = ['reel', 'story'];
const video = (w) => [w.motion, w.film, w.adScript];

/** `{ w, way, faults }`: the piece a client may be shown. One that
 * cannot lose the words is `held`, as it was; a video is never turned
 * into a plain post. */
export function safe(w, brief, { things = [], passed = [],
  langs = ['en'] } = {}) {
  const opts = { things, passed };
  const faults = hardFaults(w, brief, opts);
  if (!faults.length) return { w, way: 'as written', faults };
  const trimmed = cut(w, brief, opts);
  const lost = VIDEO.includes(w.kind) && emptied(video(w), video(trimmed));
  if (whole(trimmed, langs) && !hardFaults(trimmed, brief, opts).length
    && !lost) {
    return { w: trimmed, way: 'sentences removed', faults };
  }
  return { w, way: 'held', faults };
}
