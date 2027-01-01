// The campaign, its monitor and the period's report (LEDGER 5di, 4ry):
// the paid-boost part of the order. Parked with the ads service (4un):
// scheduling and publishing belong to the content service, and ads
// management is a service of its own, not yet designed.
import { TEAM_QUEUE } from "@payroll/contract";
import { openTeamRow } from "@payroll/contract";
import { deliveryHold } from "./talk-hold";
import {
  change, monitorAction, periodBefore, periodRange, statusPlatformOf,
  totalOf,
} from "@payroll/marketing-connect-zernio";
import {
  COLL, HOUR, tell, type Run,
} from "./schedule-core";
import * as say from "./schedule-order-texts";
import { lessonsNote } from "./result-lessons-job";
import { roiReport } from "./social-report-roi";

type Plan = NonNullable<Run["s"]["campaign"]>["plan"];
type Approval = Awaited<ReturnType<Run["p"]["campaignApproval"]>>;
type Platform = NonNullable<NonNullable<Run["s"]["campaign"]>["platform"]>;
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
  // sent once and never answered: it may be running, so it is not sent
  // again; a person of the agency looks at the platform
  if (r.s.campaign.starting) return unconfirmed(r, plan.id);
  const a = await r.p.campaignApproval(r.client, r.order, plan.id);
  if (!a) return "wait";
  const talks = await deliveryHold(r.e, r.client, r.order);
  if (talks !== null) { r.s.held.campaign = [talks]; return "wait"; }
  delete r.s.held.campaign;
  const m = await r.p.maySpend(r.client, r.order, "campaign");
  if (!m.ok) { await tell(r, "pay", say.payFirst()); return "wait"; }
  // the platform is kept, so the campaign can always be paused there: a
  // campaign whose platform is not known is never started
  const platform = platformOf(r.s.linked, plan.adAccountId);
  if (!platform) throw new Error("the campaign's platform is not known");
  return start(r, plan, a, platform);
}

/** Refused outright by the platform, so nothing was started there. */
const REFUSED = /^campaign failed: (?!408|409)4\d\d$/;

async function start(r: Run, plan: Plan, a: Approval,
  platform: Platform): Promise<"next" | "wait"> {
  const c = r.s.campaign!;
  c.platform = platform;
  c.starting = r.at;
  await r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);
  try {
    c.id = await r.p.zernio.startCampaign(plan, a, r.s.linked,
      r.cfg.agencyAccountIds);
  } catch (x) {
    if (REFUSED.test(String((x as Error).message))) delete c.starting;
    throw x;
  }
  delete c.starting;
  await r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);
  return "next";
}

async function unconfirmed(r: Run, id: string): Promise<"wait"> {
  const key = `${r.client}/${r.order}/${id}/campaign-unconfirmed`;
  if (!await r.e.records.get(TEAM_QUEUE, key)) {
    await openTeamRow(r.e.records, key, { client: r.client,
      order: r.order, piece: id, seat: "account-manager",
      kind: "campaign-unconfirmed", status: "open", at: r.at,
      reasons: ["a campaign start was sent and its answer is not on "
        + "record: look at the platform before anything is sent"],
      by: { kind: "system", id: "schedule-order" } });
  }
  return "wait";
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
 * midnight). The client chose the period: a start and a number of days.
 * A post that went out after it (one we held) is reported 48 hours after
 * its own time. */
export async function report(r: Run): Promise<void> {
  const { periodStart: start, periodDays: days } = r.cfg;
  const ends = Date.parse(`${start}T00:00:00+04:00`) + days * 864e5;
  const first = !r.s.reports.includes(start);
  const late = first ? [] : Object.keys(r.s.sent).filter((id) =>
    r.s.reported !== undefined && !r.s.reported.includes(id));
  if (!first && late.length === 0) return;
  const last = Math.max(ends - 864e5, ...late.map((id) =>
    Date.parse(r.s.planned[id]!.publishAt)));
  const due = (first ? ends : last) + 48 * HOUR;
  // the clock the net reads while the report is ahead
  r.s.reportAt = new Date(due).toISOString();
  if (!r.s.baseline || Date.parse(r.at) < due) return;
  const key = first ? start : `${start}/${late.join("-")}`;
  const range = periodRange(start,
    first ? days : Math.ceil((last - ends) / 864e5) + days);
  const now = await r.p.zernio.totals({ profileId: r.cfg.profileId,
    ...range });
  const d = change(r.s.baseline, now);
  await r.e.records.put("schedule-report", `${r.client}/${r.order}/${key}`,
    { ...range, before: r.s.baseline, after: now, change: d.reach, at: r.at });
  await tell(r, `report/${key}`, roiReport(range, now, d));
  // marked once the client is told, so a failed message is sent again
  if (first) r.s.reports.push(start);
  r.s.reported = Object.keys(r.s.sent ?? {});
  delete r.s.reportAt;
  // the month's results teach the agents (4wl); never fails the report
  await lessonsNote(r.e, r.client, "social", start.slice(0, 7), r.at,
    r.s.linked.map((a) => a.platform));
}
