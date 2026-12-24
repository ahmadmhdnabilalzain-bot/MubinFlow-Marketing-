// The pages of a task, chosen by meaning BEFORE the door is entered
// (w-meaning-search): the reader runs once per task, and its picks are
// kept by the task's words and the index's hash, so another call of the
// same task costs nothing.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { denseKit } from './hybrid.mjs';
import { REPO, sha16 } from './knowledge-pool.mjs';
import { meaningFind } from './meaning-pick.mjs';
import { allowedFiles } from './pool-retrieve.mjs';
import { TASK_PICKS } from './reader-prompts.mjs';
import { loadCorpus } from './retrieval-corpus.mjs';
import { indexOf } from './retrieval-set.mjs';
import { poolHash } from './search-index-keep.mjs';

const MAX_CHARS = 24_000;
const TASK_CHARS = 4000;

const keyOf = (o) => createHash('sha256').update(JSON.stringify([o.query,
  o.role, o.services, o.kind, o.opened?.actions,
  o.opened && [...o.opened.packs].sort(), poolHash(o.root)]))
  .digest('hex').slice(0, 32);

/** The hits as the passages a call carries, within the door's size. */
function asPassages(hits, files) {
  const out = [];
  let chars = 0;
  for (const { doc } of hits.slice(0, TASK_PICKS)) {
    const text = doc.text.trim();
    if (chars + text.length > MAX_CHARS) continue;
    chars += text.length;
    const file = `skills/${doc.path}`;
    out.push({ id: `${file}#L${doc.start}-${doc.end}`, sha: sha16(text),
      path: file, segment: files.get(file).seg, text, score: 0, ev: 0 });
  }
  return out;
}

async function choose(o) {
  const files = allowedFiles(o);
  const docs = loadCorpus(o.root).filter((d) => files.has(`skills/${d.path}`));
  const net = { docs, bm: indexOf(docs, { label: true }),
    kit: denseKit(o.root), cache: new Map() };
  const task = o.query.slice(0, TASK_CHARS);
  let fault;
  for (let go = 0; go < 2; go += 1) {
    try {
      const hits = await meaningFind(task, net, o.reader, TASK_PICKS);
      return asPassages(hits, files);
    } catch (e) { fault = e; }
  }
  throw new Error(`the task's pages could not be chosen: ${fault.message}`);
}

/** `o`: { query, role, services, kind, opened, reader, root, cacheDir }.
 * Throws when the reader cannot be had: no quiet fall-back to words. */
export async function pickedPages(o) {
  const root = o.root ?? REPO;
  const dir = o.cacheDir ?? path.join(root, '.cache', 'picked');
  const file = path.join(dir, `${keyOf({ ...o, root })}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const passages = await choose({ ...o, root });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(passages));
  return passages;
}
