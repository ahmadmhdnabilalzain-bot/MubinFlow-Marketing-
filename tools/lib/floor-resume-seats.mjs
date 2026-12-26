// Stand-in seats for floor-guidelines-resume.test.mjs: no model. The
// checker refuses one guideline once, and says nothing after that while
// FLOOR_QUIET is set. Each call leaves a line in FLOOR_LOG.
import fs from 'node:fs';
import {
  MARKETING_FLOOR_POINTS as POINTS,
} from '../../packages/contract/src/index.ts';
import {
  MARKETING_FLOOR_CHECKER_MODEL as CHECKER,
  MARKETING_FLOOR_WRITER_MODEL as WRITER, marketingReadFloorStudy,
} from '../../packages/marketing/src/marketing/index.ts';

/** A draft that passes the gates: one guideline a point, one a sector. */
function goodDraft(sites) {
  const g = (id, point, n) => ({ id, point, check: 'picture',
    sentence: `The page passes guideline number ${n} on ${point}.`,
    sites: [sites[n % sites.length].id, sites[(n + 3) % sites.length].id] });
  const sectors = [...new Set(sites.map((x) => x.sector))];
  return { general: POINTS.map((p, n) => g(`general-${p}`, p, n)),
    sectors: sectors.map((sector, n) => ({ sector, guidelines: [{
      ...g(`${sector}-first-screen`, 'layout', n),
      sites: [sites.find((x) => x.sector === sector).id] }] })) };
}

function verdicts(prompt, refuse) {
  const json = /GUIDELINES:\n(\{.*\})\n/.exec(prompt)?.[1] ?? '{}';
  return JSON.stringify({ verdicts: (JSON.parse(json).guidelines ?? [])
    .map(({ id }) => {
      const why = refuse[id.split('@')[0]];
      return why ? { id, ok: false, why } : { id, ok: true, why: 'backed' };
    }) });
}

const said = (who) => fs.appendFileSync(process.env.FLOOR_LOG, `${who}\n`);
const seat = (id, model, say) => ({ id, vendor: 'anthropic', model,
  ask: async (a) => ({ text: say(a.prompt), costUsd: 0.5 }) });

export function floorSeats() {
  const draft = goodDraft(
    marketingReadFloorStudy(process.env.FLOOR_ROOT).sites);
  const writer = seat('w', WRITER, (prompt) => {
    said('writer');
    return JSON.stringify(/\nRound 2: /.test(prompt)
      ? { ...draft, words: 'I named the number.' } : draft);
  });
  const checker = seat('c', CHECKER, (prompt) => {
    // only the first check of a draft carries every guideline
    const first = prompt.includes('general-colour');
    if (!first && process.env.FLOOR_QUIET) {
      said('silent');
      return '';
    }
    said('checker');
    return verdicts(prompt,
      first ? { 'general-type': 'no site shows that size' } : {});
  });
  return { writer, checker, ruler: seat('r', CHECKER, () => '') };
}
