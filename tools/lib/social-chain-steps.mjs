// The social order's chain (LEDGER 5cm): filed strategy, month plan,
// scenario, then words, judged, and a block before any picture or film.
// Kept under the order's pieces folder and, per piece, under the job
// folder, where the usage gateway reads it. Built over the closure of
// socialSeams (social-order-seams.mjs). Without `chain` (a test's own
// writer asks no seat) every door here does nothing.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { jobDir } from './social-pictures.mjs';
import { languagesOf } from './social-languages.mjs';
import { chainFaults, chainText, fileChain, judgeFaults, madeOf,
  planFaults, readChain, shaOf, strategyFaults }
  from './piece-chain.mjs';
import { researchFor } from './social-research.mjs';
import { seedLines, winnersOf } from './social-winners.mjs';

const keyOf = (x) => crypto.createHash('sha256').update(JSON.stringify(x))
  .digest('hex');

// a filed answer is reused while what it was asked from is unchanged
async function filed(file, key, make) {
  if (fs.existsSync(file)) {
    const was = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (was.key === key) return was.value;
  }
  const value = await make();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ key, value }, null, 1)}\n`);
  return value;
}

export function chainDoors(k) {
  const { chain, dir, door, briefOf, jobsRoot, jobOf, agents, catFor } = k;
  if (!chain) return {};
  const file = (c, o, name) => path.join(dir(c, o), 'chain', name);
  const keepBoth = (c, o, x) => {
    fileChain(dir(c, o), x);
    fileChain(jobDir(jobsRoot, jobOf(o)), x);
  };

  const research = async (c, o, brief) => {
    const win = await winnersOf(await k.performanceOf?.(c, o),
      { metric: k.metric });
    return researchFor(brief, win ? seedLines(win) : undefined);
  };

  const strategyOf = (c, o, brief, found) => filed(
    file(c, o, 'strategy.json'), keyOf([brief.positioning, brief.goals,
      brief.offer, found.studies]), async () => {
      const said = await door('social-strategy', 'marketing-strategist', c,
        o, () => chain.strategy({ brief, languages: languagesOf(brief),
          studies: found.studies }));
      const s = { positioning: brief.positioning, ...said,
        missing: found.missing };
      const why = strategyFaults(s);
      if (why.length) {
        throw new Error(`no piece without a strategy: ${why.join('; ')}`);
      }
      return s;
    });

  /** The month's rows, one for each slot, from the filed strategy. */
  const monthPlan = async (c, o, days, forms) => {
    const brief = await briefOf(c, o);
    const found = await research(c, o, brief);
    const strategy = await strategyOf(c, o, brief, found);
    const slots = days.map((day, i) => ({ day,
      form: forms?.[i] ?? 'the writer chooses' }));
    const rows = await filed(file(c, o, 'plan.json'),
      keyOf([strategy, slots]), () => door('social-plan',
        'marketing-strategist', c, o,
        () => chain.plan({ brief, strategy, slots,
          calendar: found.calendar })));
    return { strategy, rows };
  };

  const rowOf = ({ strategy, rows }, i) => {
    const why = planFaults(rows[i], strategy);
    if (why.length) {
      throw new Error(`no piece without its plan: ${why.join('; ')}`);
    }
    return rows[i];
  };

  /** The chain above a piece's words: strategy, row and, once the idea is
   * chosen, the scenario. */
  const scenarioOf = async (c, o, month, i, idea) => {
    const links = { strategy: month.strategy, plan: rowOf(month, i) };
    const id = `p${i + 1}`;
    const scenario = await filed(file(c, o, `${id}-scenario.json`),
      keyOf([links, idea]), () => door('social-scenario', 'copywriter', c, o,
        () => chain.scenario({ chain: chainText(links), idea })));
    return { ...links, scenario };
  };

  const judged = async (c, o, id, links, w) => {
    const { script, shown } = madeOf(w);
    const said = await door('social-chain-judge', 'creative-director', c, o,
      () => chain.judge({ chain: chainText(links), script, shown }));
    const x = { v: 1, order: o, piece: id, ...links, script, shown,
      judge: { ...said, sha: shaOf(script, shown) } };
    keepBoth(c, o, x);
    return x;
  };

  /** The written piece judged against its chain; a piece that does not
   * follow goes back to the writer with the reason, twice. */
  const chained = async (c, o, id, links, w0, check) => {
    let w = w0;
    for (let tries = 0; ; tries++) {
      const x = await judged(c, o, id, links, w);
      const why = chainFaults(x);
      if (!why.length) return w;
      if (tries === 2) {
        throw new Error(`${id}: refused before any picture: ${
          why.join('; ')}`);
      }
      const brief = await briefOf(c, o);
      const cat = await catFor(c, o);
      w = await check(await door('social-revise', 'copywriter', c, o,
        () => agents.revise(brief, w, `The creative director sent this `
          + `back: ${why.join('; ')}. Keep to the chain.\n${
            chainText(links)}`, cat)));
    }
  };

  /** Refuses the piece unless its filed chain stands for these words. A
   * later change of the words is judged again against the same links. */
  const assertChain = async (c, o, id, w) => {
    const was = readChain(dir(c, o), id);
    if (!was) throw new Error(`${id}: ${chainFaults(null)[0]}`);
    const { script, shown } = madeOf(w);
    const stale = judgeFaults(was.judge, script, shown).length;
    const x = stale ? await judged(c, o, id,
      { strategy: was.strategy, plan: was.plan, scenario: was.scenario }, w)
      : was;
    const why = chainFaults(x);
    if (why.length) {
      throw new Error(`${id}: refused before any picture or film: ${
        why.join('; ')}`);
    }
    if (!stale) fileChain(jobDir(jobsRoot, jobOf(o)), x);
    return x;
  };

  return { monthPlan, scenarioOf, chained, assertChain };
}
