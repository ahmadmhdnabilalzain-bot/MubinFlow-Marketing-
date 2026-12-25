// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
// paid: the specialist is asked twice, then the performance lead once,
// with what went wrong. If the lead gives none either, the order is told
// as waiting until somebody acts, and the Account Manager has its
// row. An answer is kept for as long as what
// it was asked about stands.
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

const OWN_ASKS = 2;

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
  }
  const why = "neither the ads specialist nor the performance lead "
    + `gave a click cap that can be used: ${failed.at(-1) ?? ""}`;
  await heldRow(r, line, why);
  throw new Error(why);
}

/** One row for the Account Manager, however many passes find it so. */
async function heldRow(r: AdsRun, line: AdsPlatformPlan, why: string) {
  const key = `${r.client}/click-cap/${r.order}/${line.platform}`;
  if (await r.e.records.get("senior-queue", key)) return;
  await r.e.records.put("senior-queue", key, { client: r.client,
    order: r.order, piece: line.platform, seat: "account-manager",
    kind: "click-cap-held", status: "open", at: r.at, reasons: [why],
    by: { kind: "system", id: "ads-order" } });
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
}
