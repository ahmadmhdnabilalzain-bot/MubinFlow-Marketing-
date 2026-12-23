// The last door before a client (LEDGER 4zd): a figure or a rank nothing
// on file proves, and a thing the client refused, never pass. Nothing
// stops and nobody is waited for: the offending sentence is taken out;
// where that leaves no piece, a plain one is written from filed facts
// only and checked by the same code. A video is never made a post: it
// is held for our team instead.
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

const ASK = { en: 'Message us to ask.', ar: 'راسلنا للاستفسار.' };
const PICTURES = ['A calm plain ground in soft daylight, no people, no '
  + 'objects', 'A plain single colour', ''];

// only the trade name, one filed line of the offer and an invitation
function plain(w, brief, opts) {
  const passes = (s) => s && !hardFaults({ caption: { en: s } }, brief,
    opts).length;
  const line = [brief.offer, brief.sector].map((x) => String(x ?? '')
    .split(';')[0].trim()).find(passes) ?? '';
  const name = String(brief.business ?? '');
  const copy = Object.fromEntries(opts.langs.map((l) => [l, {
    headline: name, ...(l === 'en' && line ? { body: line } : {}),
    cta: ASK[l] }]));
  const caption = Object.fromEntries(opts.langs.map((l) => [l,
    [`${name}.`, l === 'en' && line ? `${line}.` : '', ASK[l]]
      .filter(Boolean).join(' ')]));
  const picture = PICTURES.find((s) => !hardFaults({ picture: s }, brief,
    opts).length) ?? '';
  // what is no word of the piece stays: its day, its hashtags
  const { film, motion, adScript, script, hook, ...rest } = w;
  const tags = rest.hashtags?.filter((t) => !hardFaults({ caption: {
    en: t } }, brief, opts).length);
  return { ...rest, seat: 'code', unproven: w, kind: 'post', picture, caption,
    design: { copy },
    ...(tags ? { hashtags: tags } : {}),
    ...(w.campaign ? { campaign: { ...w.campaign, things: [] } } : {}) };
}

// a line of the video that the cut left with nothing
const emptied = (a, b) => (typeof a === 'string'
  ? a.trim() !== '' && !b?.trim()
  : Object.entries(a ?? {}).some(([k, v]) => emptied(v, b?.[k])));
const VIDEO = ['reel', 'story'];
const video = (w) => [w.motion, w.film, w.adScript];

/** `{ w, way, faults }`: the piece a client may be shown. A video that
 * cannot lose the words is `held`: never turned into a plain post. */
export function safe(w, brief, { things = [], passed = [],
  langs = ['en'] } = {}) {
  const opts = { things, passed, langs };
  const faults = hardFaults(w, brief, opts);
  if (!faults.length) return { w, way: 'as written', faults };
  const trimmed = cut(w, brief, opts);
  const isVideo = VIDEO.includes(w.kind);
  if (whole(trimmed, langs) && !hardFaults(trimmed, brief, opts).length
    && !(isVideo && emptied(video(w), video(trimmed)))) {
    return { w: trimmed, way: 'sentences removed', faults };
  }
  if (isVideo) return { w, way: 'held', faults };
  return { w: plain(w, brief, opts), way: 'plain from filed facts', faults };
}
