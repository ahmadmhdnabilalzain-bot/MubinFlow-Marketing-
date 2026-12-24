// The chain of a paid ad (LEDGER 5cm): strategy, plan and scenario are
// filed before the ad is written, the words are judged against them, and
// an ad whose chain has a link missing is refused. Seats as for social
// posts (social-chain-seats.mjs). The ads carry no paid picture: the
// media is the client's own.
import { chainSeats } from './social-chain-seats.mjs';
import { chainFaults, chainText, madeOf, planFaults, shaOf,
  strategyFaults } from './piece-chain.mjs';

// the seat a chain call is made as; the judge reads on the reader's door
const roleOf = (task) => (/you are the copywriter/i.test(task)
  ? 'copywriter' : 'marketing-strategist');
const over = (ask, role) => chainSeats(async ({ system, task }) => ({
  text: await ask({ role: role ?? roleOf(task), system, task }) }));

/** `ask` writes, `read` judges (the host's two doors); `keep(client,
 * order, chain)` files each ad's chain. */
export const adsChain = ({ ask, read, keep }) => ({
  async start({ client, order, brief, languages, platforms }) {
    if (!read) throw new Error('no ad without a judge of its chain: no '
      + 'reader door is joined (5cm)');
    const seats = over(ask);
    const { plain: _plain, ...said } = await seats.strategy({ brief,
      languages });
    const strategy = { positioning: brief.positioning ?? {}, ...said };
    const why = strategyFaults(strategy);
    if (why.length) {
      throw new Error(`no ad without a strategy: ${why.join('; ')}`);
    }
    const slots = platforms.map((platform) => ({ platform,
      form: `one paid ${platform} ad` }));
    const rows = await seats.plan({ brief, strategy, slots });
    const links = new Map();
    for (const [i, platform] of platforms.entries()) {
      const bad = planFaults(rows[i], strategy);
      if (bad.length) {
        throw new Error(`no ad without its plan: ${bad.join('; ')}`);
      }
      const above = { strategy, plan: rows[i] };
      const scenario = await seats.scenario({ chain: chainText(above),
        idea: `one ${platform} ad` });
      links.set(platform, { ...above, scenario });
    }
    const judge = over(read, 'creative-director');
    return {
      /** Handed to the ad writer whole. */
      text: [...links].map(([p, x]) => `\n\nThe ${p} ad follows from:\n${
        chainText(x)}`).join(''),
      /** Why the written ads are refused; [] when each chain stands, and
       * each is then filed. */
      async faults(creatives) {
        const out = [];
        for (const c of creatives) {
          const { script, shown } = madeOf({ caption: c.text,
            picture: 'text ad; any picture is the client\'s own',
            motion: c.search });
          const chain = links.get(c.platform);
          const verdict = await judge.judge({ chain: chainText(chain),
            script, shown });
          const x = { v: 1, order, piece: c.id, ...chain, script, shown,
            judge: { ...verdict, sha: shaOf(script, shown) } };
          const faults = chainFaults(x);
          if (faults.length) {
            out.push(`${c.platform}: ${faults.join('; ')}`);
          } else await keep(client, order, x);
        }
        return out;
      },
    };
  },
});
