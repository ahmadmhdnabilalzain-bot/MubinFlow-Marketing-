// Reference pictures a source refuses to serve (LEDGER 4od): a bot
// check or a 403. A listed picture may be left out of a judging gate;
// the gate names each one. Any other gap still stops the run (4ny).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', 'org', 'refused-references.json');

/** The dated list; throws when a record lacks path, date or reason. */
export function readRefused(file = FILE) {
  const { refused } = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const r of refused ?? []) {
    for (const k of ['path', 'date', 'reason']) {
      if (!r?.[k]) throw new Error(`refused list ${file}: a record `
        + `lacks ${k}: ${JSON.stringify(r)}`);
    }
  }
  return refused ?? [];
}

/** Splits paths into those to reach and the refused records. */
export function splitRefused(paths, list = readRefused()) {
  const by = new Map(list.map((r) => [r.path, r]));
  return {
    reach: paths.filter((p) => !by.has(p)),
    refused: paths.filter((p) => by.has(p)).map((p) => by.get(p)),
  };
}
