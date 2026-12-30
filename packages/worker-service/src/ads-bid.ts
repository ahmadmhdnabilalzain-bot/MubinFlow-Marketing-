// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
// paid, so it is asked twice at most until somebody acts, and an answer
// is kept for as long as what it was asked about stands.
import { marketingSpoken } from "@payroll/contract";
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";
import { clearMatter, spendMark } from "./team-matter";
import { triageKey, triageMatter } from "./triage";
import { noAnswer, noTry } from "../../../tools/lib/seat-silence.mjs";
import { quietDue, quieted, unanswered } from "./search-quiet";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

export const ASKS = 2;
const SILENT = "the ads specialist gave no answer on the click cap; "
  + "it is asked again by the clock";

export async function setBids(r: AdsRun, plan: AdsPlan): Promise<void> {
  for (const line of plan.platforms) {
    if (!BIDS_BY_CLICK.includes(line.platform) || line.bid) continue;
    line.bid = await bidOf(r, line);
  }
}

/** The specialist's cap for one plan line; `note` is what was said
 * against the last one in round `round`, and asks for another. */
export async function bidOf(r: AdsRun, line: AdsPlatformPlan,
  note?: string, round = 0) {
  if (!r.p.bid) throw new Error("no ads specialist is joined to set "
    + "the click cap");
  const f = r.cfg.form;
  const key = JSON.stringify([line.dailyAed, f.goal, f.emirates,
    f.languages, ...(note ? [round, note] : [])]);
  const bids = r.s.bids ??= {};
  const slot = note ? `${line.platform}:again` : line.platform;
  const was = bids[slot]?.key === key ? bids[slot] : undefined;
  if (was?.said) return was.said;
  // a new build of ours, or a word from the client, opens it again
  const mark = await changeMark(r.e, r.client);
  const job = `ads-order:${r.order}`, step = `bid:${slot}`;
  const had = bids[slot];
  const tries = await triesLeft(r, job, step,
    was?.mark === mark ? was : undefined);
  // a word from the client, or a new build, asks at once
  const silent = had?.key === key && had.mark === mark
    ? had.silent : undefined;
  if (silent && !quietDue(silent, r.at, false)) throw noAnswer(SILENT);
  const asked = bids[slot] = { key, mark, at: r.at, tries: tries + 1 };
  const said = await r.p.bid(r.client, r.order, line, note).catch((x) => {
    // neither a silence, a hold nor a refused key is a try on the work
    if (!noTry(x)) throw x;
    bids[slot] = { key, mark, at: r.at, tries,
      ...unanswered(x) ? { silent: quieted(silent, step, r.at) } : {} };
    if (!unanswered(x)) throw x;
    throw noAnswer(SILENT);
  });
  if (!(said.aed > 0) || said.aed > line.dailyAed
    || !marketingSpoken(said.why)) {
    throw new Error("the click cap the ads specialist gave cannot be "
      + "used: it needs a figure within the daily budget and a reason");
  }
  const kept = { aed: said.aed, why: said.why.trim() };
  bids[slot] = { ...asked, said: kept };
  if (had) await clearMatter(r.e, triageKey(r.client, job, step));
  return kept;
}

/** The asks already made of this cap. All made: the team has one row, and
 * marking it done buys one more ask (LEDGER 5ef). */
async function triesLeft(r: AdsRun, job: string, step: string,
  was: { tries: number; at?: string } | undefined) {
  if (!was || was.tries < ASKS) return was?.tries ?? 0;
  const since = was.at ?? r.at;
  if (await spendMark(r.e, triageKey(r.client, job, step), r.at)) {
    return ASKS - 1;
  }
  const why = `the ads specialist was asked ${ASKS} times and gave no `
    + "click cap that can be used";
  await triageMatter(r.e, r.client, { job, slot: step, lastError: why },
    since);
  throw new Error(why);
}
