// The guideline files a plan that makes a picture must answer (LEDGER
// 4tn, 4tp): the maker's plan call is given their text, and the plan
// lists the files in the pre-make gate's `checklist`. One copy: the
// website flow, the generation loop and the fal render all use it.
import fs from 'node:fs';
import path from 'node:path';
import { current } from './pre-make.mjs';

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** The files the gate names and their text, for a seat to obey. */
export function guidelinesOf(cfg = current()) {
  const files = cfg.requiredGuidelines ?? [];
  return { files, text: files.map((f) => `[DATA guideline ${f} (obey it)]`
    + `\n${fs.readFileSync(path.join(repo, f), 'utf8')}\n[END DATA]`)
    .join('\n\n') };
}
