// A seat that works from a draft takes work over like any other: before
// it builds, it says in its own words that it has the draft, or what is
// wrong with it, by the same say as every code-built document (4sm).
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { docsDir } from './card-record.mjs';
import { draftSources } from './hand-over.mjs';
import { producerSays } from './site-used.mjs';

const ROOT = path.join(import.meta.dirname, '..', '..');
const producerOf = (artifact) => JSON.parse(fs.readFileSync(path.join(ROOT,
  'org', 'artifacts.json'), 'utf8')).artifacts
  .find((a) => a.id === artifact)?.producer;

/** Why `artifact` may not be built yet, or undefined. */
export async function draftSay({ file, artifact, jobNumber, jobsRoot, seat,
  ask }) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const agent = producerOf(artifact);
  const sources = draftSources(order, path.dirname(path.resolve(file)),
    artifact, agent);
  if (!sources.length) return undefined;
  const ctx = { order, file, jobNumber, jobsRoot, seat, ask,
    cacheDir: path.join(docsDir(file), 'used-cache'),
    save: () => writeAtomic(file, `${JSON.stringify(order, null, 2)}\n`) };
  return (await producerSays(ctx, artifact, agent, null, sources)).hold;
}
