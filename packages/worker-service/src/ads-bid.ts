// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
<<<<<<< HEAD
// paid, so it is asked twice at most until somebody acts, and an answer
// is kept for as long as what it was asked about stands.
import { marketingSpoken } from "@payroll/contract";
||||||| merged common ancestors
// paid, so it is asked twice at most until somebody acts, and an answer
// is kept for as long as what it was asked about stands.
=======
// paid: the specialist is asked twice, then the performance lead once,
// with what went wrong. If the lead gives none either, the order is told
// as waiting until somebody acts. An answer is kept for as long as what
// it was asked about stands.
>>>>>>> origin/claude/w-fourth-join
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";
import { clearMatter, spendMark } from "./team-matter";
import { triageKey, triageMatter } from "./triage";
import { dueAfter } from "./order-held";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

<<<<<<< HEAD
export const ASKS = 2;
const SILENT = "the ads specialist gave no answer on the click cap; "
  + "it is asked again by the clock";
||||||| merged common ancestors
const ASKS = 2;
=======
const OWN_ASKS = 2;
>>>>>>> origin/claude/w-fourth-join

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
<<<<<<< HEAD
  const job = `ads-order:${r.order}`, step = `bid:${slot}`;
  const had = bids[slot];
  const tries = await triesLeft(r, job, step,
    was?.mark === mark ? was : undefined);
  // a word from the client, or a new build, asks at once
  const silent = had?.key === key && had.mark === mark
    ? had.silent : undefined;
  if (silent && Date.parse(r.at) - Date.parse(silent.since)
    < dueAfter(silent.n - 1) * 60_000) {
    throw new Error(SILENT);
  }
  const asked = bids[slot] = { key, mark, at: r.at, tries: tries + 1 };
  const said = await r.p.bid(r.client, r.order, line, note).catch(() => {
    // no answer is no try on the work: the order's clock asks again
    bids[slot] = { key, mark, at: r.at, tries, silent: { since:
      silent?.since ?? r.at, n: (silent?.n ?? 0) + 1 } };
    throw new Error(SILENT);
  });
  if (!(said.aed > 0) || said.aed > line.dailyAed
    || !marketingSpoken(said.why)) {
    throw new Error("the click cap the ads specialist gave cannot be "
      + "used: it needs a figure within the daily budget and a reason");
||||||| merged common ancestors
  const tries = was?.mark === mark ? was.tries : 0;
  if (tries >= ASKS) throw new Error("the ads specialist was asked "
    + `${ASKS} times and gave no click cap that can be used`);
  const asked = bids[line.platform] = { key, mark, tries: tries + 1 };
  const said = await r.p.bid(r.client, r.order, line);
  if (!(said.aed > 0) || said.aed > line.dailyAed || !said.why.trim()) {
    throw new Error("the click cap the ads specialist gave cannot be "
      + "used: it needs a figure within the daily budget and a reason");
=======
  const same = was?.mark === mark ? was : undefined;
  const failed = [...same?.failed ?? []];
  for (let tries = same?.tries ?? 0; tries <= OWN_ASKS; tries += 1) {
    const asked = bids[line.platform] = { key, mark, tries: tries + 1,
      failed };
    try {
      const said = await askOnce(r, line,
        tries < OWN_ASKS ? undefined : [...failed]);
      bids[line.platform] = { ...asked, said };
      return said;
    } catch (e) {
      failed.push(e instanceof Error ? e.message : String(e));
      // one ask a pass: the next one is the next pass's
      if (tries < OWN_ASKS) throw e;
    }
>>>>>>> origin/claude/w-fourth-join
  }
<<<<<<< HEAD
  const kept = { aed: said.aed, why: said.why.trim() };
  bids[slot] = { ...asked, said: kept };
  if (had) await clearMatter(r.e, triageKey(r.client, job, step));
  return kept;
||||||| merged common ancestors
  const kept = { aed: said.aed, why: said.why.trim() };
  bids[line.platform] = { ...asked, said: kept };
  return kept;
=======
  throw new Error("neither the ads specialist nor the performance lead "
    + `gave a click cap that can be used: ${failed.at(-1) ?? ""}`);
}

async function askOnce(r: AdsRun, line: AdsPlatformPlan,
  failed: string[] | undefined) {
  const said = failed
    ? await r.p.bid!(r.client, r.order, line, failed)
    : await r.p.bid!(r.client, r.order, line);
  if (!(said.aed > 0) || said.aed > line.dailyAed || !said.why.trim()) {
    throw new Error("the click cap given cannot be used: it needs a "
      + "figure within the daily budget and a reason");
  }
  return { aed: said.aed, why: said.why.trim() };
>>>>>>> origin/claude/w-fourth-join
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
