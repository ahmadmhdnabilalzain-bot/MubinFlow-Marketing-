// What the gateway writes on a rule reading of a set of prompts (4tz,
// 5bq): whose owner rules it was sent whole, and which
// texts it read and passed. A set writer's call carries no rules, so a
// render on it needs such a reading of the very words it sends.
import crypto from 'node:crypto';
import { ROOT } from './craft-handover.mjs';
<<<<<<< HEAD
import { aloneOf } from './strict-answer.mjs';
import { loadMap } from './pool-map.mjs';
||||||| merged common ancestors
import { jsonOf } from './gen-loop-record.mjs';
import { loadMap } from './pool-map.mjs';
=======
import { jsonOf } from './gen-loop-record.mjs';
import { servicesOf } from './model-door.mjs';
>>>>>>> origin/claude/w-fourth-join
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

/** The services whose owner rules the system text holds whole, under
 * whichever of its names a service was read. */
export function rulesCarried(system) {
  const named = [...String(system).matchAll(/^### owner-rules\/(\S+)$/gm)]
    .map((m) => m[1]);
  const whole = named.filter((s) => sectionsOf(s, { root: ROOT })
    .every((x) => x.files.every((f) => system.includes(blockOf(f)))));
  return whole.length
    ? servicesOf(whole, ROOT).map((s) => `${s}/rules`) : [];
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
