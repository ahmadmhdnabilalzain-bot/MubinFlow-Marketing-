// What the gateway writes on a rule reading of a set of prompts (4tz,
// 5bq): which of the pool's rule sections it was sent whole, and which
// texts it read and passed. A set writer's call carries no pool, so a
// render on it needs such a reading of the very words it sends.
import crypto from 'node:crypto';
import { ROOT } from './craft-handover.mjs';
import { aloneOf } from './strict-answer.mjs';
import { loadMap } from './pool-map.mjs';
import { blockOf, sectionsOf } from './rule-sections.mjs';

export const textSha = (s) => crypto.createHash('sha256')
  .update(String(s).trim()).digest('hex');

const PROMPT = '\nPrompt: ';
const AFTER = /\n\n--- (notes from code|your earlier findings)/;

/** The prompts a reading's task holds: [{ id, sha }]. */
export function promptsRead(task) {
  const parts = String(task).split(/^--- (the draft|draft \S+) ---\n/m);
  const out = [];
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1].split(AFTER)[0];
    const at = body.indexOf(PROMPT);
    if (at >= 0) {
      out.push({ id: parts[i].replace(/^(the )?draft ?/, ''),
        sha: textSha(body.slice(at + PROMPT.length)) });
    }
  }
  return out;
}

/** The pool's `rules` sections the system text holds whole. */
export function rulesCarried(system) {
  return Object.keys(loadMap(ROOT).services).flatMap((s) => sectionsOf(
    [s], { root: ROOT })).filter((s) => s.id.endsWith('/rules')
    && s.files.length && s.files.every((f) => system.includes(blockOf(f))))
    .map((s) => s.id);
}

/** The marks of the texts the answer passed: no finding, not set aside,
 * no note that says it breaks a rule. */
export function passedOf(task, answer) {
  const read = promptsRead(task);
  const got = aloneOf(answer);
  if (!got) return [];
  const rowOf = (p) => (read.length === 1 && !got.drafts ? got
    : got.drafts?.find((x) => String(x?.id) === p.id));
  return read.filter((p) => {
    const row = rowOf(p);
    return Array.isArray(row?.findings) && !row.findings.length
      && !row.setAside && !(row.notes ?? []).some((n) => n.breaks);
  }).map((p) => p.sha);
}
