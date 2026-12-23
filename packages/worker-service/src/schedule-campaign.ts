// The campaign, its monitor and the period's report (LEDGER 4rw, 4ry):
// the paid-boost part of the order. Parked with the ads service (4un):
// scheduling and publishing belong to the content service, and ads
// management is a service of its own, not yet designed.
import {
  change, monitorAction, periodBefore, periodRange, statusPlatformOf,
  totalOf,
} from "@payroll/marketing-connect-zernio";
import {
  HOUR, tell, type Run,
} from "./schedule-core";
import * as say from "./schedule-order-texts";
import { lessonsNote } from "./result-lessons-job";
import { readReported, roiReport } from "./social-report-roi";

const platformOf = (linked: readonly { accountId: string;
  platform: string }[], accountId: string) => {
  const x = linked.find((l) => l.accountId === accountId);
  return x ? statusPlatformOf(x.platform) : null;
};

export const wants = (r: Run) => r.cfg.campaign;

/** The agency proposes one boost; the client approves the money. */
export async function campaign(r: Run): Promise<"next" | "wait"> {
  if (!wants(r)) return "next";
  if (r.s.campaign?.id) return "next";
  if (!r.s.campaign) {
    const posted = Object.values(r.s.sent).flatMap((x) =>
      x.postId ? [x.postId] : []);
    if (posted.length === 0) return "wait";
    const plan = await r.p.proposeCampaign(r.client, r.order, r.s.linked,
      posted);
    if (!plan) return "wait";
    r.s.campaign = { plan };
    await tell(r, `campaign-ask/${plan.id}`, say.campaignAsk(plan.dailyAed,
      plan.days));
  }
  const plan = r.s.campaign.plan;
  const a = await r.p.campaignApproval(r.client, r.order, plan.id);
  if (!a) return "wait";
  const m = await r.p.maySpend(r.client, r.order, "campaign");
  if (!m.ok) { await tell(r, "pay", say.payFirst()); return "wait"; }
  // the platform is kept, so the campaign can always be paused there: a
  // campaign whose platform is not known is never started
  const platform = platformOf(r.s.linked, plan.adAccountId);
  if (!platform) throw new Error("the campaign's platform is not known");
  r.s.campaign.id = await r.p.zernio.startCampaign(plan, a, r.s.linked,
    r.cfg.agencyAccountIds);
  r.s.campaign.platform = platform;
  return "next";
}

/** Reads the spend; warns at 80 per cent, pauses at the approved total. */
export async function monitor(r: Run): Promise<"next" | "wait"> {
  const c = r.s.campaign;
  if (!c?.id || c.stopped) return "next";
  const a = await r.p.campaignApproval(r.client, r.order, c.plan.id);
  if (!a) return "next";
  const { spentAed } = await r.p.zernio.campaignSpend(c.id);
  const act = monitorAction(spentAed, a);
  if (act === "pause") {
    // a pause that did not happen is never recorded as one
    const platform = c.platform ?? platformOf(r.s.linked,
      c.plan.adAccountId);
    if (!platform) throw new Error("the campaign's platform is not known");
    if (!await r.p.zernio.pauseCampaign(c.id, platform)) {
      throw new Error("the campaign could not be paused");
    }
    c.stopped = true;
    await tell(r, `campaign-stop/${c.plan.id}`,
      say.campaignStopped(totalOf(c.plan)));
  } else if (act === "warn" && !c.warned) {
    c.warned = true;
    await tell(r, `campaign-warn/${c.plan.id}`,
      say.campaignNear(spentAed, totalOf(c.plan)));
  }
  return "next";
}

/** The period's report, once, 48 hours after its last day ended (Gulf
 * midnight). The client chose the period: a start and a number of days. */
export async function report(r: Run): Promise<void> {
  const { periodStart: start, periodDays: days } = r.cfg;
  const ends = Date.parse(`${start}T00:00:00+04:00`) + days * 864e5;
  if (r.s.reports.includes(start) || !r.s.baseline
    || Date.parse(r.at) < ends + 48 * HOUR) return;
  const range = periodRange(start, days);
  const now = await r.p.zernio.totals({ profileId: r.cfg.profileId,
    ...range });
  const d = change(r.s.baseline, now);
  const told = await readReported(r.e.records, r.client, r.order, start);
  await r.e.records.put("schedule-report", `${r.client}/${r.order}/${start}`,
    { ...range, before: r.s.baseline, after: now, change: d.reach,
      reported: told, at: r.at });
  await tell(r, `report/${start}`, roiReport(range, now, d, told));
  // marked once the client is told, so a failed message is sent again
  r.s.reports.push(start);
  // the month's results teach the agents (4wl); never fails the report
  await lessonsNote(r.e, r.client, "social", start.slice(0, 7), r.at,
    r.s.linked.map((a) => a.platform));
}
