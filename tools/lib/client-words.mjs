// What a client may never read: ledger ids, role ids, and the words of
// our own process. `clientWordProblems(text)` lists what a line breaks.
import { readdirSync } from 'node:fs';

const AGENTS = new URL('../../agents/', import.meta.url);

/** The agents' ids, as the roles are named in code. */
export const roleIds = () => readdirSync(AGENTS, { withFileTypes: true })
  .filter((d) => d.isDirectory()).map((d) => d.name);

const WORDS = [
  [/LEDGER/i, 'a ledger mention'],
  [/\(\s*\d[a-z]{1,3}\s*\)/i, 'a ledger id in brackets'],
  [/\boperator/i, 'the word operator'],
  [/\bgates?\b/i, 'the word gate'],
  [/\bseats?\b/i, 'the word seat'],
  [/\bartefacts?\b|\bartifacts?\b/i, 'the word artefact'],
  [/\bAI\b/, 'the word AI'],
];
// Only for the refusal and status lines: the wizard's own "steps" are
// the client's own words there, so the wide scan leaves this one out.
const STEP = [/\bsteps?\b/i, 'the word step'];

/** What the text breaks; [] when a client may read it. `strict` adds
 * the word step (for refusal and status lines). */
export function clientWordProblems(text, { strict = false } = {}) {
  const out = [...WORDS, ...(strict ? [STEP] : [])]
    .filter(([re]) => re.test(text)).map(([, why]) => why);
  for (const id of roleIds()) {
    if (text.toLowerCase().includes(id)) out.push(`the role id ${id}`);
  }
  return out;
}
