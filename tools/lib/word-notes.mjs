// Word hits found by code in a draft (LEDGER 5br). A hit is a note for
// the rule reader, never a drop: the reader says whether the words break
// a rule by their meaning. Only the checks moved here are listed; the
// rest still on the make road are in docs/verification/meaning-check.md.
import { LATER } from "./live-only.mjs";
import { copyWordHits } from "./site-copy-gates.mjs";
import { readinessFaults } from "./readiness-mark.mjs";
import { bannedIn } from "./social-genfilm-look.mjs";
import { standInHits } from "./social-piece-faults.mjs";
import { rankHits } from "./social-claims.mjs";
import { clicheHits } from "./logo-symbol.mjs";
import { guardrailHits, sizeHits } from "./ambition-gate.mjs";
import { shotNotes } from "./shot-notes.mjs";

const LIVE = /(?<![\p{L}-])live(?![\p{L}-])/iu;
const SOCIAL = /social|ugc|photo|video/;
const LOGO = /logo/;

const first = (re, text) => {
  const m = re.exec(text);
  return m ? m[0] : null;
};
const note = (word, why, where) => ({ word, why, ...(where ? { where }
  : {}) });

/** The notes of `draft` for the reader: [{ word, why, where? }]. */
export function wordNotes(draft, services = []) {
  const text = String(draft ?? "");
  const all = [].concat(services).join(" ");
  const out = [];
  const live = first(LIVE, text);
  if (live) out.push(note(live, "no product carries a readiness mark "
    + "(5bk): is this a mark on a product, or another meaning?"));
  const later = first(LATER, text);
  if (later) out.push(note(later, "does this show a later product on a "
    + "site of ready products only (4ya)?"));
  out.push(...sizeHits(text).map((h) => note(h.word, "does it frame the "
    + "client or the work as small or lower the bar (4rb)?")));
  out.push(...guardrailHits(text).map((l) => note(l.trim().slice(0, 80),
    "a guardrail line where a vision should stand (4rb)?")));
  out.push(...rankHits(text).map((w) => note(w, "a claim to be the best, "
    + "first or only: is it a claim, and does a filed proof hold it?")));
  if (/website|seo/.test(all) && readinessFaults(text).length) {
    out.push(note("live / coming soon", "does this mark a product as live "
      + "or coming soon (5bk), or mean something else?"));
  }
  if (/website|seo/.test(all)) out.push(...copyWordHits(text)
    .map((h) => note(h.word, h.why)));
  if (SOCIAL.test(all)) {
    out.push(...bannedIn(text).map((b) => note(b.word, `a ${b.kind} word `
      + "in a scene: does it stand in for a real field?")));
    out.push(...standInHits(text).map((w) => note(w, "a stand-in object "
      + "(4zd): does the picture show it only to mean something else?")));
  }
  if (SOCIAL.test(all)) out.push(...shotNotes(text));
  if (/website|seo/.test(all)) {
    const every = first(/\beverything\b/i, text);
    if (every) out.push(note(every, "does the page name what the product "
      + "covers, or claim all?"));
  }
  if (LOGO.test(all)) out.push(...clicheHits(text).map((c) => note(c.tag,
    `logo ban ${c.ban}: is the symbol's subject this cliche?`)));
  return out;
}
