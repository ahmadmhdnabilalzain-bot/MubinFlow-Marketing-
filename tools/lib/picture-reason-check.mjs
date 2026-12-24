// The reason of a piece, filed before its direction (LEDGER 5cm): whom it
// is for, what they think now, what it must change, the documents it comes
// from (each quoted word for word), three ideas weighed, where it is seen
// and what the viewer does next, and the judge's yes that it would not fit
// any firm of the trade. Structure and provenance only: the meaning is the
// judge's (picture-reason.mjs). Light: the gateway loads this.
import fs from 'node:fs';

export const LINKS = ['strategy', 'pillar', 'scenario', 'words'];
export const FIELDS = ['who', 'thinksNow', 'mustChange', 'whySo', 'seen',
  'next'];

const said = (v) => typeof v === 'string' && v.trim().length >= 12;
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();

/** A link holds only when its filed document holds its quote. */
function linkFaults(name, link) {
  if (!link?.file || !said(link?.quote)) {
    return [`no filed ${name} to point at`];
  }
  if (!fs.existsSync(link.file)) return [`the ${name} document is not filed`];
  return flat(fs.readFileSync(link.file, 'utf8')).includes(flat(link.quote))
    ? [] : [`the ${name} quote is not in its document`];
}

function ideaFaults(r) {
  const ideas = Array.isArray(r.ideas) ? r.ideas : [];
  const out = ideas.length >= 3 && ideas.every((i) => said(i?.idea)
    && said(i?.why)) ? [] : ['three ideas, each weighed, are needed'];
  if (new Set(ideas.map((i) => flat(i?.idea).toLowerCase())).size
    < ideas.length) out.push('two ideas are the same');
  if (!ideas[r.chosen]) out.push('the chosen idea is not one of them');
  return out;
}

/** What is wrong with the chain itself, before the judge. */
export const chainFaults = (r) => [...FIELDS.filter((k) => !said(r?.[k]))
  .map((k) => `${k} is not said`),
...LINKS.flatMap((k) => linkFaults(k, r?.[k])), ...ideaFaults(r ?? {})];

/** Why a paid picture may not rest on this reason; [] when it may.
 * `lines`: the job's usage lines, where the judge's call was answered. */
export function reasonFaults(reason, lines) {
  if (!reason) return ['the piece has no filed reason (5cm)'];
  const out = chainFaults(reason);
  const j = reason.judged;
  if (j?.passed !== true || !lines.some((l) => l.callId === j.callId
    && l.outcome === 'ok')) {
    out.push('no judge has passed the reason as this business\'s own');
  }
  return out;
}
