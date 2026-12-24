// The logo order's strategy and its check (LEDGER 5cm): before a route is
// written the strategist files who buys, what must change and what will
// not be made; the routes are written to it, and the creative director
// judges them by meaning before a single symbol picture is paid for.
import fs from 'node:fs';
import path from 'node:path';
import { chainText, judgeFaults, shaOf, strategyFaults }
  from './piece-chain.mjs';

/** `seats` are the chain seats (social-chain-seats.mjs), each call under
 * the order's meter by `metered(step, role, fn)`; `dir` keeps the files. */
export function logoChain({ dir, seats, metered }) {
  const at = (name) => path.join(dir, 'chain', name);
  const put = (name, value) => {
    fs.mkdirSync(path.dirname(at(name)), { recursive: true });
    fs.writeFileSync(at(name), `${JSON.stringify(value, null, 1)}\n`);
  };
  let links;
  return {
    /** The strategy as text for the route writer; filed once. */
    async above(brief) {
      let s = fs.existsSync(at('strategy.json'))
        ? JSON.parse(fs.readFileSync(at('strategy.json'), 'utf8')) : null;
      if (!s) {
        const { plain: _plain, ...said } = await metered('logo-strategy',
          'marketing-strategist', () => seats.strategy({ brief: { brief },
            languages: ['en'] }));
        // the logo brief is words: who buys is only what it says
        s = { positioning: {}, ...said };
        put('strategy.json', s);
      }
      const why = strategyFaults(s);
      if (why.length) {
        throw new Error(`no logo without a strategy: ${why.join('; ')}`);
      }
      links = { strategy: s };
      return chainText(links);
    },
    /** Why the drafted routes are sent back; [] when they stand. */
    async faults(set, drafts) {
      const script = drafts.map((r) => ({ name: r.name, idea: r.idea }));
      const shown = drafts.map((r) => r.symbol ?? r.mark);
      const said = await metered('logo-chain-judge', 'creative-director',
        () => seats.judge({ chain: chainText(links), script, shown }));
      const judge = { ...said, sha: shaOf(script, shown) };
      put(`set${set}.json`, { ...links, script, shown, judge });
      return judgeFaults(judge, script, shown);
    },
  };
}
