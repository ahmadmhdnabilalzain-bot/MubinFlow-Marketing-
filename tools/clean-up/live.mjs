// What still does part of a removed proof today: the row names that file,
// says which part, and keeps its mark down, as no live file does the
// whole of any of these rows. A removed name with no line here stays
// named as removed.
import path from 'node:path';

const E = 'tools/gates';
const G = `${E}/dialect-markers.mjs`;
const H = [`${E}/text-hygiene.mjs`, 'digits and text hygiene'];
const P = `${E}/promise-check.mjs`;
const C = ['tools/cost-report.mjs', 'our own run cost only'];
const W = ['tools/lib/lettering-weight.mjs', 'the pairing of two faces only'];
const A = ['packages/marketing/src/marketing/services/asset-rights.ts',
  'the licence line of an asset only'];
const S = ['packages/host-prod/src/search-facts.ts',
  'whether an answer names the brand, not the trend'];
const D = [G, 'the dialect word list only'];
const T = ['tools/gates/check-tracking-plan.mjs', 'a tracking plan only'];
const R = ['apps/web/src/server/site-reports.ts',
  'the reports of a site we made only'];

/** gone file name -> [live file, the part it does] */
export const LIVE = {
  'licences.ts': A, 'rights-gate.ts': A,
  'print-cmyk.ts': ['tools/lib/card-ban-pair.mjs',
    'one CMYK value a colour across a card'],
  'print-preflight.ts': ['tools/lib/logo-kit.mjs',
    'the card bans, not ppi or bleed of a finished file'],
  'captions-check.ts': ['tools/lib/captions-cues.mjs',
    'caption lines and reading speed as they are cut'],
  'ai-answer-read.ts': S, 'ai-answer-run.ts': S,
  'arabic-copy-check.ts': H, 'arabic-copy-numerals.ts': H,
  'arabic-copy-punct.ts': H,
  'feed-check.ts': ['packages/worker-service/src/ads-commerce.ts',
    'a catalogue plan from the shop\'s products only'],
  'gulf-calendar-check.ts': ['packages/worker-service/src/social-work-days.ts',
    'public holidays for deadlines only'],
  'lexicon-check.ts': D, 'lexicon-match.ts': D, 'lexicon-attest.ts': D,
  'preflight-claims.ts': ['tools/lib/social-claims.mjs',
    'figures and best-of claims in social pieces'],
  'preflight-words.ts': [P, 'absolute promises in page text only'],
  'rates-table.ts': C, 'run-costs.mjs': C,
  'taste-lint.ts': [`${E}/translated-tells.mjs`, 'Arabic tells only'],
  'audit-llms.ts': ['tools/lib/seo-geo-g-reach.mjs',
    'the llms files of a site we build only'],
  'audit-run.ts': R, 'browse.ts': R,
  'tags-inspect.ts': T, 'tags-rules.ts': T,
  'offset.ts': W, 'optical.ts': W, 'weight.ts': W,
};

const SAID = /Removed, as no flow called it: ([^;]*?)\.(?= |$)/;

/** The Gap's removed sentence, split into what has a live part and what
 *  has none, and the live files to add to the row's proofs. */
export function nameLive(gap) {
  const said = SAID.exec(gap);
  if (!said) return { gap, files: [] };
  const names = said[1].split(', ').map((n) => path.basename(n));
  const held = names.filter((n) => LIVE[n]);
  if (!held.length) return { gap, files: [] };
  const parts = new Map();
  for (const n of held) parts.set(LIVE[n][0], LIVE[n][1]);
  const files = [...parts.keys()];
  const now = [...parts].map(([f, does]) => `${path.basename(f)} does ${
    does}`).join('; ');
  const none = names.filter((n) => !LIVE[n]);
  const text = [`In place of ${held.join(', ')}: ${now}.`,
    none.length ? `Removed, as no flow called it: ${none.join(', ')}.` : '']
    .filter(Boolean).join(' ');
  return { gap: gap.replace(SAID, () => text), files };
}
