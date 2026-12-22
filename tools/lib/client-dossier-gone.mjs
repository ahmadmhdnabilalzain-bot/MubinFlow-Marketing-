// What a client removed or changed on their profile (LEDGER 4zq) is not
// read from any older record either: a signed brief, a form or a chat
// written before still holds the words, so they are taken out of what a
// seat is given.
import {
  marketingDossierLive,
} from '../../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingWords,
} from '../../packages/contract/src/marketing-dossier-words.ts';

// shorter than this, a line's words are too common to take out
const LEAST = 8;

/** The words of the lines that no longer stand. A line retired by a
 * newer copy of its document is gone too. */
export function goneLines(dossier) {
  const live = new Set(dossier.facts.filter(marketingDossierLive)
    .map((f) => marketingWords(f.say)));
  return [...new Set(dossier.facts.filter((f) => !marketingDossierLive(f))
    .map((f) => f.say.trim()).filter((s) => s.length >= LEAST
      && !live.has(marketingWords(s))))];
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// the line in any case and spacing, with the stop that closed it
const pattern = (line) => new RegExp(`(?<![\\p{L}\\p{N}])${line
  .replace(/[.;,!?]+$/, '').split(/\s+/).map(escape).join('\\s+')}`
  + '(?![\\p{L}\\p{N}])[.;,!?]*', 'giu');

function scrub(value, patterns) {
  if (typeof value === 'string') {
    const out = patterns.reduce((s, p) => s.replace(p, ''), value);
    return out === value ? value
      : out.replace(/\s{2,}/g, ' ').replace(/^[\s;,]+|[\s;,]+$/g, '');
  }
  if (Array.isArray(value)) {
    return value.map((v) => scrub(v, patterns))
      .filter((v) => v !== '' && !(v && typeof v === 'object'
        && v.say === ''));
  }
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .map(([k, v]) => [k, scrub(v, patterns)]));
}

/** `value` (a brief, a list of facts) with the gone lines taken out. */
export function withoutGone(dossier, value) {
  const patterns = goneLines(dossier).map(pattern);
  return patterns.length ? scrub(value, patterns) : value;
}
