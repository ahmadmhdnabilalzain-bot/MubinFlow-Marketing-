// Unused and not decided files the lead has not yet read:
// org/file-map-pending.json.
// A file with no proven user that is not on it fails the build (LEDGER 5dr).
import path from 'node:path';

export const WAITING = 'org/file-map-pending.json';

export function waitingOf(text) {
  const dirs = text ? JSON.parse(text).dirs : [];
  return new Set(dirs.flatMap(([dir, ...names]) =>
    names.map((n) => path.posix.join([dir].flat().join(''),
      [n].flat().join('')))));
}

/** The tool's own report: written for the lead, loaded by nothing. */
const MADE = 'docs/verification/file-map/';

export const newlyUnused = (unused, waiting) =>
  unused.filter((p) => !waiting.has(p) && !p.startsWith(MADE));
