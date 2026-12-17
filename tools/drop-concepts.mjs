// The owner drops concepts after seeing the five (LEDGER 4ld, 4lb): the
// concepts stay in the job record as dropped, with the owner's reason, and
// each feeds the existing lessons loop as a candidate (proposed by the
// account manager). No hand edit of the document or the lessons.
//   node --import tsx tools/drop-concepts.mjs <document.json> --client <id>
//     --order <job number> --ids a,b,c --reason "<the owner's reason>"
//     --out <dir>
// Writes <dir>/document.json (dropped, owner comments),
// <dir>/lessons.json (the candidates, ready for lesson_decide) and
// <dir>/shown-options.json (every concept the owner was shown, kept as
// a showing: LEDGER 4nz).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marketingConceptLessons, marketingOwnerDrop }
  from '../packages/marketing/src/marketing/services/lesson-concept.ts';
import { marketingMemoryLessonStore }
  from '../packages/marketing/src/marketing/services/lesson-store.ts';
import { marketingShownOptions }
  from '../packages/marketing/src/marketing/services/shown-options.ts';

/** The document with the named concepts dropped, and the lessons filed. */
export function dropConcepts(doc, { client, ids, reason, at, order }) {
  const body = doc.body;
  const dropped = marketingOwnerDrop(body.landingConcepts,
    body.conceptComments ?? [], ids, reason, order);
  const store = marketingMemoryLessonStore();
  const lessons = marketingConceptLessons(store, client, dropped.list,
    dropped.comments, at);
  const filed = [...new Map(lessons.map((l) => [l.id, l])).values()];
  const out = { ...doc, body: { ...body, landingConcepts: dropped.list,
    conceptComments: dropped.comments } };
  const shown = dropped.shown && marketingShownOptions(client,
    dropped.shown, at);
  return { doc: out, lessons: filed, shown };
}

function args(argv) {
  const o = {};
  for (let i = 1; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`unexpected ${argv[i]}`);
    o[argv[i].slice(2)] = argv[i + 1];
  }
  for (const k of ['client', 'order', 'ids', 'reason', 'out']) {
    if (!o[k]) throw new Error(`--${k} is required`);
  }
  return o;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const o = args(process.argv.slice(2));
    const doc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    const r = dropConcepts(doc, { client: o.client, reason: o.reason,
      order: o.order,
      ids: o.ids.split(',').filter(Boolean), at: new Date().toISOString() });
    fs.mkdirSync(o.out, { recursive: true });
    const w = (f, v) => fs.writeFileSync(path.join(o.out, f),
      JSON.stringify(v, null, 2) + '\n');
    w('document.json', r.doc);
    w('lessons.json', r.lessons);
    w('shown-options.json', r.shown);
    console.log(`dropped ${o.ids.split(',').length}; `
      + `${r.lessons.length} lesson candidate(s) filed`);
  } catch (err) {
    console.error(`REFUSED ${err.message}`);
    process.exitCode = 1;
  }
}
