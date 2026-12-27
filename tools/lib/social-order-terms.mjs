// The owner's terms on every word the social writer gives back (4sv,
// 4kl): a product name written in Arabic is put right by code, for free;
// any other fault goes back to the writer with its reason, twice at
// most. Before 22 December one such word threw a whole paid post away.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { OwnerTermsRefusal } from './owner-terms-gate.mjs';
import { gateCopy } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';

const TRIES = 2;
const LIST = JSON.parse(fs.readFileSync(
  new URL('../../org/product-names.json', import.meta.url), 'utf8'));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FORMS = Object.entries(LIST.arabicNames).map(([ar, en]) =>
  [new RegExp(`${LIST.brand}\\s*[-–—:]?\\s*(?:ل)?${esc(ar)}`
    + '(?![\\u0621-\\u065F])', 'g'), `${LIST.brand}${LIST.separator}${en}`]);

/** Every text of `value` with our product names in their one form. */
export function latinNames(value) {
  if (typeof value === 'string') {
    return FORMS.reduce((t, [re, name]) => t.replace(re, name), value);
  }
  if (Array.isArray(value)) return value.map(latinNames);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) =>
    [k, latinNames(v)]));
}

/** The refusal of one piece, or null; another error is thrown. */
function refusal(w, langs) {
  try { gateCopy(w, langs); return null; } catch (e) {
    if (e instanceof OwnerTermsRefusal) return e;
    throw e;
  }
}

/** The agents, each answer in the owner's terms or refused in words. */
export function inTerms(agents) {
  if (!agents.repair) return agents;
  const passed = async (brief, given, catalogue) => {
    let w = latinNames(given);
    for (let tries = 0; ; tries++) {
      const why = refusal(w, languagesOf(brief));
      if (!why) return w;
      if (tries === TRIES) throw why;
      w = latinNames(await agents.repair(brief, w,
        why.faults.map((x) => `words: ${x.term}: "${x.line}"`), catalogue));
    }
  };
  return { ...agents,
    ...(agents.write ? { write: async (b, days, p, cat, ...rest) =>
      Promise.all((await agents.write(b, days, p, cat, ...rest))
        .map((w) => passed(b, w, cat))) } : {}),
    repair: async (b, w, why, cat) =>
      passed(b, await agents.repair(b, w, why, cat), cat),
    ...(agents.revise ? { revise: async (b, w, ...rest) =>
      passed(b, await agents.revise(b, w, ...rest)) } : {}) };
}

// once: the job stops after three tries, and one must ask for new words
const USES = 1;
const keyOf = (asked) => createHash('sha256')
  .update(JSON.stringify(asked)).digest('hex').slice(0, 16);

/** `make()`, or its answer kept from a run that stopped later on: words
 * already paid for are used again, once, so an answer that can
 * never pass is not kept for ever. `asked` is all it depends on. */
export async function keptAnswer(file, asked, make, uses = USES) {
  const key = keyOf(asked);
  let was = null;
  try { was = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* new */ }
  const good = was?.key === key && was.uses < uses;
  // `open`: this reading has not yet been answered for (noTry)
  const now = good ? { ...was, uses: was.uses + 1, open: true }
    : { key, uses: 0, answer: await make() };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(now, null, 1));
  return now.answer;
}

/** A seat gave no answer after the words were taken: that was no try on
 * them, so the answers kept in `dir` and just read get their use back. */
export function noTry(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const file = path.join(dir, name);
    let was;
    try { was = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { continue; }
    if (!was.open) continue;
    fs.writeFileSync(file, JSON.stringify({ ...was, open: false,
      uses: Math.max(0, was.uses - 1) }, null, 1));
  }
}
