// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
// paid: the specialist is asked twice, then the performance lead twice,
// with what went wrong. If the lead gives none either, the order is held:
// the Account Manager has its row, the Operations Manager the finding and
// both writes, and it is asked again after 10 minutes, an hour, then
// every 6, or at once on a new answer. A cap given is kept for as long as
// what it was asked about stands.
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";
import { fileMatter } from "./team-matter";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

const OWN_ASKS = 2;
const LEAD_WRITES = 2;
/** Minutes until a held cap is asked again: the last one repeats. */
const COMES_BACK = [10, 60, 360];

export async function setBids(r: AdsRun, plan: AdsPlan): Promise<void> {
  for (const line of plan.platforms) {
    if (!BIDS_BY_CLICK.includes(line.platform) || line.bid) continue;
    line.bid = await bidOf(r, line);
  }
}

async function bidOf(r: AdsRun, line: AdsPlatformPlan) {
  if (!r.p.bid) throw new Error("no ads specialist is joined to set "
    + "the click cap");
  const f = r.cfg.form;
  const key = JSON.stringify([line.dailyAed, f.goal, f.emirates,
    f.languages]);
  const bids = r.s.bids ??= {};
  const was = bids[line.platform]?.key === key
    ? bids[line.platform] : undefined;
  if (was?.said) return was.said;
  // a new build of ours, or a word from the client, opens it again
  const mark = await changeMark(r.e, r.client);
  const same = was?.mark === mark ? was : undefined;
  const failed = [...same?.failed ?? []];
  const stops = same?.stops ?? 0;
  const early = stops > 0 && r.at < same!.due!;
  let tries = same?.tries ?? 0;
  // held and not yet due: nothing is asked
  if (early) throw new Error(same!.failed!.at(-1) ?? held(""));
  if (stops > 0) tries = OWN_ASKS;
  // one ask a pass for the specialist: the next is the next pass's
  if (tries < OWN_ASKS) {
    bids[line.platform] = { key, mark, tries: tries + 1, failed };
    try {
      const said = await askOnce(r, line, undefined, []);
      bids[line.platform] = { key, mark, tries: tries + 1, failed, said };
      return said;
    } catch (e) {
      failed.push(e instanceof Error ? e.message : String(e));
      tries += 1;
      if (tries < OWN_ASKS) throw e;
    }
  }
  // the lead writes, gets the gate's finding, and writes once more
  const wrote: string[] = [];
  for (let n = 0; n < LEAD_WRITES; n += 1) {
    try {
      const said = await askOnce(r, line, [...failed], wrote);
      bids[line.platform] = { key, mark, tries: OWN_ASKS, failed, said };
      return said;
    } catch (e) {
      failed.push(e instanceof Error ? e.message : String(e));
    }
  }
  const why = held(failed.at(-1) ?? "");
  const minutes = COMES_BACK[Math.min(stops, COMES_BACK.length - 1)]!;
  bids[line.platform] = { key, mark, tries: OWN_ASKS, wrote,
    failed: [...failed, why], stops: stops + 1,
    due: new Date(Date.parse(r.at) + minutes * 60_000).toISOString() };
  await tellHeld(r, line, why, wrote);
  throw new Error(why);
}

const held = (finding: string) => "neither the ads specialist nor the "
  + `performance lead gave a click cap that can be used: ${finding}`;

/** The Account Manager's row, once; the Operations Manager's matter with
 * the gate, the finding and both of the lead's writes. */
async function tellHeld(r: AdsRun, line: AdsPlatformPlan, why: string,
  wrote: string[]) {
  const key = `${r.client}/click-cap/${r.order}/${line.platform}`;
  await fileMatter(r.e, `${key}/technical`, { client: r.client,
    kind: "technical-stop", at: r.at, reasons: [`the click cap gate: ${why}`,
      ...wrote.map((w, n) => `write ${n + 1}: ${w}`)] });
  if (await r.e.records.get("senior-queue", key)) return;
  await r.e.records.put("senior-queue", key, { client: r.client,
    order: r.order, piece: line.platform, seat: "account-manager",
    kind: "click-cap-held", status: "open", at: r.at, reasons: [why],
    by: { kind: "system", id: "ads-order" } });
}

async function askOnce(r: AdsRun, line: AdsPlatformPlan,
  failed: string[] | undefined, wrote: string[]) {
  let said: { aed: number; why: string };
  try {
    said = failed ? await r.p.bid!(r.client, r.order, line, failed)
      : await r.p.bid!(r.client, r.order, line);
  } catch (e) {
    wrote.push("no answer");
    throw e;
  }
  wrote.push(JSON.stringify(said));
  if (!(said.aed > 0) || said.aed > line.dailyAed || !said.why.trim()) {
    throw new Error("the click cap given cannot be used: it needs a "
      + "figure within the daily budget and a reason");
  }
  return { aed: said.aed, why: said.why.trim() };
}
