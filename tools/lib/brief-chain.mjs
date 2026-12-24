// The strategy of an order made from one brief (logo, website) and its
// check (LEDGER 5cm): before anything is written the strategist files what
// must change and what will not be made; the maker writes to it, and the
// creative director judges by meaning before a picture is paid for.
import fs from 'node:fs';
import path from 'node:path';
import { chainText, judgeFaults, shaOf, strategyFaults }
  from './piece-chain.mjs';

/** `seats` are the chain seats (social-chain-seats.mjs), each call under
 * the order's meter by `metered(step, role, fn)`; `dir` keeps the files;
 * `service` names the steps. */
export function briefChain({ dir, service, seats, metered }) {
  const at = (name) => path.join(dir, 'chain', name);
  const put = (name, value) => {
    fs.mkdirSync(path.dirname(at(name)), { recursive: true });
    fs.writeFileSync(at(name), `${JSON.stringify(value, null, 1)}\n`);
  };
  let links;
  return {
    /** The strategy as text for the maker; filed once. */
    async above(brief) {
      let s = fs.existsSync(at('strategy.json'))
        ? JSON.parse(fs.readFileSync(at('strategy.json'), 'utf8')) : null;
      if (!s) {
        const { plain: _plain, ...said } = await metered(`${service
        }-strategy`, 'marketing-strategist', () => seats.strategy({
          brief: { brief }, languages: ['en'] }));
        // who buys is only what the brief says
        s = { positioning: {}, ...said };
        put('strategy.json', s);
      }
      const why = strategyFaults(s);
      if (why.length) {
        throw new Error(`nothing is made without a strategy: ${
          why.join('; ')}`);
      }
      links = { strategy: s };
      return chainText(links);
    },
    /** Why what was drafted is sent back; [] when it stands. */
    async faults(name, script, shown) {
      const said = await metered(`${service}-chain-judge`,
        'creative-director', () => seats.judge({ chain: chainText(links),
          script, shown }));
      const judge = { ...said, sha: shaOf(script, shown) };
      put(`${name}.json`, { ...links, script, shown, judge });
      return judgeFaults(judge, script, shown);
    },
  };
}
