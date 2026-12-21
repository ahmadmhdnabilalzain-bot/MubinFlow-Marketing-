// Stand-in records and documents for the rehearsal (LEDGER 4sm): no
// model, no money. They prove the wiring and the gates, not the work.
import fs from 'node:fs';
import path from 'node:path';

export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const write = (f, v) => fs.writeFileSync(f,
  `${JSON.stringify(v, null, 2)}\n`);

const FIXTURE = 'packages/contract/tests/fixtures/marketing/'
  + 'website-concept-pictures.json';

/** The contract fixture with its `$lines` prose joined. */
export async function packDoc() {
  const kit = await import('../../packages/contract/tests/'
    + 'marketing-fixture.ts');
  return kit.joinParts((({ _from, ...d }) => d)(read(FIXTURE)));
}

/** The pictures document: the pack's five, or cut to `concept`. */
export async function picturesDoc(concept) {
  const doc = await packDoc();
  const b = doc.body;
  if (!concept) {
    delete b.clientPick;
    delete b.shortlist;
    return doc;
  }
  const from = b.concepts[0].id;
  const mine = (rows) => rows.filter((r) => r.concept === from)
    .map((r) => ({ ...r, concept: concept.id }));
  b.concepts = [{ id: concept.id, centralIdea: concept.centralIdea,
    headline: concept.headline, layout: concept.layout,
    palette: concept.palette, ...(concept.logo
      ? { logo: concept.logo } : {}) }];
  for (const k of ['pictures', 'promptReview', 'ranking']) b[k] = mine(b[k]);
  b.ranking[0] = { ...b.ranking[0], rank: 1, bar: 'premium' };
  b.choice.winner = concept.id;
  delete b.clientPick;
  delete b.shortlist;
  b.cardPick = { id: concept.id };
  return doc;
}

/** A sign-off record as the flow files it, a stand-in review on file. */
export const signOff = (order, artifact, extra = {}) => ({ artifact,
  role: 'creative-director', kind: 'sign-off', done: true, points: [],
  orderFileVersion: order.orderVersion, findings: 0, returns: 0,
  round: 1, reviewFile: 'lab/w-claude-only/fixtures/review.md', ...extra });

/** Puts the approval trail and floor verdicts a sign-off needs on the
 * copy (stand-ins: nothing was judged). */
export async function standInVerdicts(file, artifact, ids) {
  const kit = await import('../../tools/lib/floor-testkit.mjs');
  const o = read(file);
  o.approvals = [...(o.approvals ?? []), { kind: 'approval', artifact,
    seat: 'creative-director' }];
  if (ids.length > 0) {
    kit.evidenceFile(path.dirname(file), ['concept']);
    o.floor = ids.map((c) => kit.passRow('pictures', c));
    o.visualFloor = ids.map((c) => kit.passVisualRow('concept', c));
  }
  write(file, o);
}

const P = 'MubinFlow - Marketing is a software maker in Dubai that serves businesses '
  + 'across the UAE. Each system covers the whole of a company\'s work, '
  + 'and the team shows each piece to the client for approval before '
  + 'anything is published, with the scope written down first.';
const WHO = 'MubinFlow - Marketing';
const WORDS = ('broker ledger clinic stock kitchen lease payroll fleet tutor '
  + 'garage salon bakery studio depot harbour market tailor florist printer '
  + 'joiner plumber painter roofer mason glazier cobbler jeweller').split(' ');
// distinct word pairs, so no phrase repeats (the SEO gate reads them)
const NOTES = WORDS.map((w, i) => `<p>${w}, ${WORDS[(i + 7) % 27]}, ${
  WORDS[(i + 13) % 27]} ${w}s.</p>`).join('');
export const PAGE = `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><title>${WHO}
</title><meta name="viewport" content="width=device-width">
<style>body{font:18px/1.5 sans-serif;margin:16px;color:#111;
background:#fff}</style></head><body><header>${WHO}</header><main>
<h1>Systems for your work</h1><p>${P}</p>
<h2>Products</h2><p>${P}</p><h2>How it runs</h2><p>${P}</p>
<h2>Contact</h2><p>${P}</p>${NOTES}</main><footer>${WHO}</footer></body></html>`;
