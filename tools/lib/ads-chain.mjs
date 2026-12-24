// The chain of a paid ad (LEDGER 5cm): strategy, plan and scenario are
// filed before the ad is written, the words are judged against them, and
// an ad whose chain has a link missing is refused. Seats as for social
// posts (social-chain-seats.mjs). The ads carry no paid picture: the
// media is the client's own.
import { chainSeats } from './social-chain-seats.mjs';
import { chainFaults, chainText, LADDER, madeOf, planFaults, shaOf,
  strategyFaults } from './piece-chain.mjs';
import { researchFor } from './social-research.mjs';

// the seat a chain call is made as, and the pages it is handed
const SEATS = { 'marketing-strategist': ['strategy', 'content-pillars'],
  copywriter: ['campaign-ideas', 'headline-hook', 'ad-copy'] };
const roleOf = (task) => (/you are the copywriter/i.test(task)
  ? 'copywriter' : 'marketing-strategist');
const over = (ask, fixed) => chainSeats(async ({ system, task }) => {
  const role = fixed ?? roleOf(task);
  return { text: await ask({ role, system, task,
    ...(SEATS[role] ? { actions: SEATS[role] } : {}) }) };
});

async function strategyFor(seats, brief, languages) {
  const { studies, calendar, missing } = researchFor(brief);
  const { plain: _plain, ...said } = await seats.strategy({ brief,
    languages, studies });
  const strategy = { positioning: brief.positioning ?? {}, ...said,
    missing };
  const why = strategyFaults(strategy);
  if (why.length) {
    throw new Error(`no ad without a strategy: ${why.join('; ')}`);
  }
  return { strategy, calendar };
}

// the plan rows of `platforms`, then each one's scenario; `reasons` are
// why earlier tries were refused
async function linksFor(seats, { brief, strategy, calendar }, platforms,
  rows, reasons = []) {
  const slots = platforms.map((platform) => ({ platform,
    form: `one paid ${platform} ad` }));
  const planned = rows ?? await seats.plan({ brief, strategy, slots,
    calendar, reasons });
  const links = new Map();
  for (const [i, platform] of platforms.entries()) {
    const bad = planFaults(planned[i], strategy);
    if (bad.length) {
      throw new Error(`no ad without its plan: ${bad.join('; ')}`);
    }
    const above = { strategy, plan: planned[i] };
    const scenario = await seats.scenario({ chain: chainText(above),
      idea: `one ${platform} ad`, reasons });
    links.set(platform, { ...above, scenario });
  }
  return links;
}

const textOf = (links) => [...links].map(([p, x]) =>
  `\n\nThe ${p} ad follows from:\n${chainText(x)}`).join('');

async function judged(judge, links, order, c) {
  const { script, shown } = madeOf({ caption: c.text,
    picture: 'text ad; any picture is the client\'s own',
    motion: c.search });
  const chain = links.get(c.platform);
  const verdict = await judge.judge({ chain: chainText(chain), script,
    shown });
  return { v: 1, order, piece: c.id, ...chain, script, shown,
    judge: { ...verdict, sha: shaOf(script, shown) } };
}

/** The written ads of one order, judged and sent back up the ladder. */
function adsRun({ seats, judge, keep, client, order, above, links }) {
  const reasons = [];
  let tries = 0, failed = [];
  return {
    /** Handed to the ad writer whole. */
    get text() { return textOf(links); },
    /** Why the written ads are refused; [] when each chain stands, and
     * each is then filed. */
    async faults(creatives) {
      const out = [];
      failed = [];
      for (const c of creatives) {
        const x = await judged(judge, links, order, c);
        const why = chainFaults(x);
        if (why.length) {
          failed.push(c.platform);
          out.push(`${c.platform}: ${why.join('; ')}`);
        } else await keep(client, order, x);
      }
      reasons.push(...out);
      return out;
    },
    /** The next step up the ladder for the failed ads; false at its end. */
    async back() {
      const move = LADDER[tries++];
      if (!move) return false;
      if (move !== 'revise') {
        const rows = move === 'row' ? undefined
          : failed.map((p) => links.get(p).plan);
        const next = await linksFor(seats, above, failed, rows, reasons);
        for (const [p, x] of next) links.set(p, x);
      }
      return true;
    },
  };
}

/** `ask` writes, `judge` is the creative director's door;
 * `keep(client, order, chain)` files each ad's chain. */
export const adsChain = ({ ask, judge, keep }) => ({
  async start({ client, order, brief, languages, platforms }) {
    if (!judge) throw new Error('no ad without a judge of its chain: no '
      + 'creative director door is joined (5cm)');
    const seats = over(ask);
    const above = { brief, ...await strategyFor(seats, brief, languages) };
    const links = await linksFor(seats, above, platforms);
    return adsRun({ seats, judge: over(judge, 'creative-director'), keep,
      client, order, above, links });
  },
});
