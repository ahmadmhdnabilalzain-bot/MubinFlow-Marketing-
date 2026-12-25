// What the one reading of a set of prompts holds (5br, 5bq): the
// service's whole rules, the refusals no prompt may ask for, and the
// picked maker's guide pages, each file whole and numbered.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './craft-handover.mjs';
import { sha16 } from './knowledge-pool.mjs';
import { requiredGuides } from './prompt-record.mjs';
import { RULE_SEGMENTS, sectionsOf } from './rule-sections.mjs';

export const REFUSALS = 'docs/standards/maker-refusals.md';

const whole = (file) => {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  return { path: file, sha: sha16(text), text,
    lines: text.split('\n').length };
};
const section = (id, files) => ({ id, files, listed: files.map((f) =>
  f.path), sha: sha16(files.map((f) => f.sha).join('')) });

export const readingSections = (services, maker) => [
  ...sectionsOf(services, { root: ROOT }).filter((s) => RULE_SEGMENTS
    .some((seg) => s.id.endsWith(`/${seg}`))),
  section('refusals', [whole(REFUSALS)]),
  section('maker-guides', requiredGuides(maker).map(whole))];

/** What a record says the reading held. */
export function rulesHeld(sections) {
  const files = [...new Map(sections.flatMap((s) => s.files)
    .map((f) => [f.path, f])).values()];
  return { files: files.length,
    lines: files.reduce((n, f) => n + f.lines, 0),
    sections: sections.map((s) => ({ id: s.id, sha: s.sha })) };
}
