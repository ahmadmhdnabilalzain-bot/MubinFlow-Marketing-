// The click cap talk's names and its one alarm (ads-cap-talk.ts moves the
// talk itself).
import { createHash } from "node:crypto";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { AdsRun } from "./ads-core";
import { fileMatter } from "./team-matter";

/** The order's job number, as the client and the team know it; the
 * order's id where no job is opened for it. */
export async function numberOf(r: AdsRun) {
  const l = await r.e.host.ports.store.list(r.client, "job");
  const job = l.ok ? l.records.map((x) => x.record)
    .find((j) => j.order === r.order) : undefined;
  return job?.number ?? r.order;
}

/** The talk's id: the order and the matter, or, past the longest id a
 * talk takes, a hash of the order, so two orders never share one. */
export function capTalkId(order: string, matter: string) {
  const id = `${order}/click-cap/${matter}`;
  if (id.length <= 120) return id;
  const of = createHash("sha256").update(order).digest("hex");
  return `click-cap/${of.slice(0, 32)}/${matter}`;
}

/** The order's alarm for a held talk; the team's list where no door is
 * joined. */
export async function capAlarm(r: AdsRun, talk: MarketingTalk,
  error: string) {
  // the reason goes whole, on the one line these fields take
  const why = error.replace(/\s+/g, " ").trim();
  if (r.p.capDoor) {
    if (!await r.p.capDoor.held(r.client, talk,
      `order ${talk.jobNumber}, the click cap: ${why}`, r.at)) {
      throw new Error(`no alarm could be raised on ${talk.id}`);
    }
    return;
  }
  await fileMatter(r.e, `${r.client}/${r.order}/ads-click-cap/held`, {
    client: r.client, order: r.order, kind: "ads-held",
    reasons: [`order ${talk.jobNumber}: ${why}`],
    at: r.at });
}
