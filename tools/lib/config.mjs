// Reads org/packs.json and applies defaults.
import fs from 'node:fs';
import path from 'node:path';
import { UsageError } from './util.mjs';

export const DEFAULTS = {
  minPlaybooks: 5,
  minFrameworks: 4,
  minExamples: 2,
  minSources: 20,
  templates: [],
  minTopicFiles: 5,
  minQuestions: 15,
};

export function loadPacks(root) {
  const file = path.join(root, 'org', 'packs.json');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    throw new UsageError(`cannot read ${file}: ${err.message}`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new UsageError(`${file} is not valid JSON: ${err.message}`);
  }
  if (!data || typeof data.packs !== 'object' || data.packs === null) {
    throw new UsageError(`${file} must hold an object "packs"`);
  }
  return data.packs;
}

// Returns the pack's settings with defaults, or null if unknown.
export function packConfig(packs, id) {
  const entry = Object.hasOwn(packs, id) ? packs[id] : null;
  if (!entry) return null;
  if (entry.kind !== 'role' && entry.kind !== 'shared') {
    throw new UsageError(`pack ${id}: kind must be "role" or "shared"`);
  }
  return { ...DEFAULTS, ...entry };
}
