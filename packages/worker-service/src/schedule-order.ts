// The scheduling and campaigns order (LEDGER 4rw, 4ry, 4re): the
// agency schedules and posts for the client, through the client's own
// linked accounts only, and only after the client approved a piece (or
// 48 hours of silence approved a social piece that may be). A paid
// campaign runs in the client's own ad account on a budget the client
// signed in to approve; silence never approves money. Each tick takes
// the order as far as it goes: link, calendar, approve, post, campaign,
// monitor, report. Everything outside is a port; tests and live runs on
// fakes stand in for the real ones.
import {
  change, freeInstants, monitorAction, periodBefore, periodRange,
  STARTING_SLOTS,
  targetFault, tiktokSettingsFor, totalOf, zernioPlatform,
  type CampaignApproval,
  type CampaignPlan, type LinkedAccount, type MediaFile, type Totals,
} from "@payroll/marketing-connect-zernio";
import type { createZernio } from "@payroll/marketing-connect-zernio";
import {
  marketingSilenceVerdict, MARKETING_REMINDER_HOURS, marketingWindowFloor,
} from "@payroll/engine/marketing";
import {
  marketingSchedulePrepublish, type ScheduleApproval, type SchedulePiece,
} from "@payroll/marketing/marketing";
import {
  postUnitOf, type NewUnit, type PostPayload,
} from "@payroll/marketing-queue";
import { queueClientMessage } from "./client-messages";
import { attach, tiktokReady, type Uploaded } from "./schedule-media";
import type { JobEnv, JobRan } from "./jobs";
import * as say from "./schedule-order-texts";

export type ContentPiece = Omit<SchedulePiece, "accountId" | "publishAt">
  & { caption: string; media?: MediaFile[] };
export type ScheduleConfig = { profileId: string; platforms: string[];
  campaign: boolean; periodStart: string; periodDays: number;
  silenceHours: number | "never";
  agencyAccountIds: string[]; closed?: boolean };
export type Money = { ok: true } | { ok: false; reason: string };

/** What the order needs of the rest of the product. */
export interface SchedulePorts {
  orders(client: string): Promise<string[]>;
  config(client: string, order: string): Promise<ScheduleConfig>;
  content(client: string, order: string): Promise<ContentPiece[]>;
  /** Records the silence approval on the piece, as the content does. */
  approveBySilence(client: string, order: string, piece: string, at: string):
  Promise<ScheduleApproval>;
  zernio: ReturnType<typeof createZernio>;
  connectUrl(client: string, order: string, platform: string):
  Promise<string>;
  enqueue(u: NewUnit): Promise<void>;
  /** One boost of a post that went out; `posted` are Zernio's post ids. */
  proposeCampaign(client: string, order: string, linked: LinkedAccount[],
    posted: string[]): Promise<CampaignPlan | undefined>;
  /** The approval the client signed in to give; never silence. */
  campaignApproval(client: string, order: string, campaign: string):
  Promise<CampaignApproval | undefined>;
  maySpend(client: string, order: string, step: string): Promise<Money>;
}

export type Step = "link" | "calendar" | "approve" | "post" | "campaign"
  | "monitor";
type Planned = { accountId: string; publishAt: string };
export type ScheduleState = { step: Step; since: string;
  linked: LinkedAccount[]; baseline?: Totals; planned: Record<string,
    Planned>; approvals: Record<string, ScheduleApproval>;
  sent: Record<string, { postId?: string; at: string }>;
  failures: Record<string, number>; held: Record<string, string[]>;
  /** Times a post was sent back to the queue after a refusal. */
  attempts: Record<string, number>; asked: string[];
  /** The fingerprint of each piece when it was first seen: what the
   * client was shown, to be the file that is sent. */
  shown: Record<string, string>;
  reminded: string[]; campaign?: { plan: CampaignPlan; id?: string;
    warned?: boolean; stopped?: boolean }; reports: string[] };

const HOUR = 3_600_000;
const COLL = "schedule-order";
const MAX_TRIES = 3;
const fresh = (at: string): ScheduleState => ({ step: "link", since: at,
  linked: [], planned: {}, approvals: {}, sent: {}, failures: {}, held: {},
  attempts: {}, asked: [], shown: {},
  reminded: [], reports: [] });

type Run = { e: JobEnv; p: SchedulePorts; client: string; order: string;
  at: string; cfg: ScheduleConfig; s: ScheduleState };
const tell = (r: Run, key: string, w: say.Words) => queueClientMessage(r.e,
  { client: r.client, key: `schedule/${r.order}/${key}`, kind: "stage",
    at: r.at, ...w });
const gulf = (iso: string) => new Date(Date.parse(iso) + 4 * HOUR)
  .toISOString().slice(0, 16).replace("T", " ");

/** Posting accounts the client linked; one on a platform asked for. */
async function link(r: Run): Promise<"next" | "wait"> {
  const all = await r.p.zernio.accounts(r.cfg.profileId);
  const bad = targetFault(all.map((a) => ({ platform: a.platform,
    accountId: a.accountId })), all, r.cfg.profileId,
  r.cfg.agencyAccountIds);
  if (bad) throw new Error(`an account is not the client's: ${bad}`);
  const have = new Set(all.map((a) => a.platform));
  const missing = r.cfg.platforms.filter((x) => !have.has(x));
  r.s.linked = all;
  if (missing.length === 0 && all.length > 0) {
    r.s.baseline ??= await r.p.zernio.totals({ profileId: r.cfg.profileId,
      ...periodRange(periodBefore(r.cfg.periodStart, r.cfg.periodDays),
        r.cfg.periodDays) });
    return "next";
  }
  const fresh = missing.filter((m) => !r.s.asked.includes(m));
  if (fresh.length > 0) {
    const links = await Promise.all(fresh.map((m) =>
      r.p.connectUrl(r.client, r.order, m)));
    r.s.asked.push(...fresh);
    await tell(r, `link/${fresh.join("-")}`, say.linkAccounts(links));
  }
  return "wait";
}

/** A free Gulf time and the client's own account for every piece. A
 * piece goes out after its silence window could have ended, so that an
 * unanswered piece is approved before its time; one whose time went by
 * unsent is given a new time. */
async function calendar(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  if (pieces.length === 0) return "wait";
  for (const x of pieces) r.s.shown[x.id] ??= x.fingerprint;
  const gone = (id: string) => !r.s.sent[id] && Date.parse(
    r.s.planned[id]!.publishAt) <= Date.parse(r.at);
  for (const x of pieces) if (r.s.planned[x.id] && gone(x.id)) {
    delete r.s.planned[x.id];
  }
  const taken = Object.values(r.s.planned).map((x) => new Date(x.publishAt));
  let made = 0;
  for (const x of pieces.filter((y) => !r.s.planned[y.id])) {
    const acc = r.s.linked.find((a) => a.platform === x.platform);
    const from = x.approval ? Date.parse(r.at) : Math.max(Date.parse(r.at),
      Date.parse(x.shownAt) + windowHours(r) * HOUR);
    const [t] = freeInstants(STARTING_SLOTS, new Date(from), 1, taken);
    if (!acc || !t) continue;
    taken.push(t);
    r.s.planned[x.id] = { accountId: acc.accountId,
      publishAt: t.toISOString() };
    made++;
  }
  if (made > 0) {
    const times = Object.values(r.s.planned).map((x) => x.publishAt).sort();
    await tell(r, `calendar/${times.length}`, say.calendarReady(times.length,
      gulf(times[0]!)));
  }
  return "next";
}

/** The silence window in hours: the client's own, never below 48. */
const windowHours = (r: Run) => typeof r.cfg.silenceHours === "number"
  ? Math.max(r.cfg.silenceHours, marketingWindowFloor("first"))
  : marketingWindowFloor("first");

/** The client's sign-in approves; 48 hours of silence approves a piece
 * that may be approved so, after one reminder. */
async function approve(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  for (const x of pieces) {
    if (!r.s.planned[x.id] || r.s.approvals[x.id]) continue;
    const seen = r.s.shown[x.id] ?? x.fingerprint;
    if (x.approval) {
      r.s.approvals[x.id] = { ...x.approval, fingerprint: seen };
      continue;
    }
    if (x.regulated) continue;
    const v = marketingSilenceVerdict({ artifact: "copy-deliverable",
      step: "client-approve", shownAt: x.shownAt, now: r.at,
      window: r.cfg.silenceHours, regulated: false });
    const age = Date.parse(r.at) - Date.parse(x.shownAt);
    if (v.approved) {
      r.s.approvals[x.id] = { ...await r.p.approveBySilence(r.client,
        r.order, x.id, r.at), fingerprint: seen };
    } else if (v.why === "not-yet" && age >= MARKETING_REMINDER_HOURS * HOUR
      && !r.s.reminded.includes(x.id)) {
      r.s.reminded.push(x.id);
      await tell(r, `remind/${x.id}`, say.silenceReminder(x.id, gulf(
        new Date(Date.parse(x.shownAt) + windowHours(r) * HOUR)
          .toISOString())));
    }
  }
  return "next";
}

/** Clears each approved piece through the gate, then puts one unit in
 * the queue for it; a piece held waits, with its reasons. */
async function post(r: Run): Promise<"next" | "wait"> {
  const pieces = await r.p.content(r.client, r.order);
  const ready = pieces.filter((x) => r.s.planned[x.id]
    && r.s.approvals[x.id] && !r.s.sent[x.id]);
  if (ready.length === 0) return "next";
  const m = await r.p.maySpend(r.client, r.order, "post");
  if (!m.ok) { await tell(r, "pay", say.payFirst()); return "wait"; }
  const res = marketingSchedulePrepublish(ready.map((x) => gateOf(r, x)),
    gateCtx(r));
  for (const x of res) {
    const piece = ready.find((y) => y.id === x.piece)!;
    if (!x.clear) {
      r.s.held[piece.id] = x.findings.map((f) => f.code);
      await tell(r, `held/${piece.id}/${r.s.held[piece.id]!.join("-")}`,
        say.held(piece.id, "it did not pass our checks"));
      continue;
    }
    delete r.s.held[piece.id];
    const pl = r.s.planned[piece.id]!;
    await r.p.enqueue(postUnitOf(r.client, { piece: piece.id, platform:
      piece.platform, accountId: pl.accountId, publishAt: pl.publishAt,
    fingerprint: piece.fingerprint, caption: piece.caption,
    order: r.order, attempt: r.s.attempts[piece.id] ?? 0 },
    Date.parse(r.at)));
    r.s.sent[piece.id] = { at: r.at };
  }
  return "next";
}

const gateOf = (r: Run, x: ContentPiece): SchedulePiece => ({ ...x,
  ...r.s.planned[x.id]!, approval: r.s.approvals[x.id] });
const gateCtx = (r: Run) => ({ now: r.at, profileId: r.cfg.profileId,
  linked: r.s.linked, agencyAccountIds: r.cfg.agencyAccountIds,
  silenceHours: r.cfg.silenceHours, clashMinutes: 30,
  taken: Object.keys(r.s.sent).filter((id) => r.s.planned[id]).map((id) =>
    ({ accountId: r.s.planned[id]!.accountId, at:
      r.s.planned[id]!.publishAt })) });

const wants = (r: Run) => r.cfg.campaign;

/** The agency proposes one boost; the client approves the money. */
async function campaign(r: Run): Promise<"next" | "wait"> {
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
  r.s.campaign.id = await r.p.zernio.startCampaign(plan, a, r.s.linked,
    r.cfg.agencyAccountIds);
  return "next";
}

/** Reads the spend; warns at 80 per cent, pauses at the approved total. */
async function monitor(r: Run): Promise<"next" | "wait"> {
  const c = r.s.campaign;
  if (!c?.id || c.stopped) return "next";
  const a = await r.p.campaignApproval(r.client, r.order, c.plan.id);
  if (!a) return "next";
  const { spentAed } = await r.p.zernio.campaignSpend(c.id);
  const act = monitorAction(spentAed, a);
  if (act === "pause") {
    await r.p.zernio.pauseCampaign(c.id);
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
async function report(r: Run): Promise<void> {
  const { periodStart: start, periodDays: days } = r.cfg;
  const ends = Date.parse(`${start}T00:00:00+04:00`) + days * 864e5;
  if (r.s.reports.includes(start) || !r.s.baseline
    || Date.parse(r.at) < ends + 48 * HOUR) return;
  const range = periodRange(start, days);
  const now = await r.p.zernio.totals({ profileId: r.cfg.profileId,
    ...range });
  const d = change(r.s.baseline, now).reach;
  r.s.reports.push(start);
  await r.e.records.put("schedule-report", `${r.client}/${r.order}/${start}`,
    { ...range, before: r.s.baseline, after: now, change: d, at: r.at });
  await tell(r, `report/${start}`, say.report(range,
    { reach: now.reach, engagements: now.engagements, posts: now.posts,
      reachChange: d }));
}

const POSTS = "schedule-post";
export type PostResult = { state: "posted" | "failed"; at: string;
  uploads?: Uploaded[];
  postId?: string; reasons?: string[] };
const postKey = (r: { client: string; order: string }, piece: string) =>
  `${r.client}/${r.order}/${piece}`;

/** What the queue's post handler found, taken into the order's state.
 * The handler writes only its own record, never the order's, so a tick
 * and a send cannot overwrite each other. */
async function syncPosts(r: Run): Promise<void> {
  for (const [id, sent] of Object.entries(r.s.sent)) {
    if (sent.postId) continue;
    const got = await r.e.records.get<PostResult>(POSTS, postKey(r, id));
    if (!got) continue;
    if (got.state === "posted") sent.postId = got.postId ?? id;
    else {
      delete r.s.sent[id];
      r.s.attempts[id] = (r.s.attempts[id] ?? 0) + 1;
      r.s.held[id] = got.reasons ?? ["refused"];
      await tell(r, `held/${id}/${r.s.attempts[id]}`, say.held(id,
        "it did not pass our checks"));
    }
  }
}

const STEPS: [Step, (r: Run) => Promise<"next" | "wait">][] = [
  ["link", link], ["calendar", calendar], ["approve", approve],
  ["post", post], ["campaign", campaign], ["monitor", monitor]];

async function one(e: JobEnv, p: SchedulePorts, client: string,
  order: string, at: string): Promise<JobRan | null> {
  const job = `schedule-order:${order}`;
  let cfg: ScheduleConfig;
  try { cfg = await p.config(client, order); } catch (x) {
    // a failed read of the order never stops the other jobs of the client
    await e.records.put("schedule-config-fault", `${client}/${order}`,
      { at, why: String((x as Error).message).slice(0, 200) });
    return { job, slot: "config", state: "retrying" };
  }
  if (cfg.closed) return null;
  const key = `${client}/${order}`;
  const s = await e.records.get<ScheduleState>(COLL, key) ?? fresh(at);
  s.shown ??= {};
  const r: Run = { e, p, client, order, at, cfg, s };
  let waiting: Step | "" = "";
  try {
    await syncPosts(r);
    for (const [name, fn] of STEPS) {
      s.step = name;
      if (await fn(r) === "wait") {
        waiting ||= name;
        if (name === "link") break;
      }
    }
    if (waiting !== "link") await report(r);
  } catch (x) {
    s.failures[s.step] = (s.failures[s.step] ?? 0) + 1;
    s.held[s.step] = [String((x as Error).message).slice(0, 200)];
    if (s.failures[s.step]! === MAX_TRIES) {
      await tell(r, `gave-up/${s.step}`, say.held(order,
        "we could not finish this step"));
    }
    await e.records.put(COLL, key, s);
    return { job, slot: s.step, state: s.failures[s.step]! >= MAX_TRIES
      ? "gave-up" : "retrying" };
  }
  await e.records.put(COLL, key, s);
  return { job, slot: waiting || s.step, state: waiting === "" ? "done"
    : waiting === "calendar" ? "waiting-time" : "waiting-client" };
}

/** Takes each scheduling order of a client forward as far as it goes. */
export async function scheduleOrderJobs(e: JobEnv, p: SchedulePorts,
  client: string, at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.orders(client)) {
    const ran = await one(e, p, client, order, at);
    if (ran) out.push(ran);
  }
  return out;
}

/** The clock's adapter: the order jobs' own signature. */
export const scheduleJobs = async (e: JobEnv, _row: unknown,
  client: string, at: string): Promise<JobRan[]> =>
  e.ports.scheduleOrders
    ? scheduleOrderJobs(e, e.ports.scheduleOrders, client, at) : [];

/** What a queue worker does with one post unit: the gate again, now,
 * on the order as it stands; then one send to the client's own account.
 * It writes only the post's own record. A busy answer is thrown, so the
 * queue tries again later; a refusal is recorded and thrown. */
export async function runPostUnit(e: JobEnv, p: SchedulePorts,
  client: string, order: string, body: PostPayload, at: string):
  Promise<"posted"> {
  const put = (v: PostResult) => e.records.put(POSTS, postKey(
    { client, order }, body.piece), v);
  const refuse = async (reasons: string[]): Promise<never> => {
    await put({ state: "failed", at, reasons });
    throw new Error(`post refused: ${reasons.join(", ")}`);
  };
  const cfg = await p.config(client, order);
  const s = await e.records.get<ScheduleState>(COLL, `${client}/${order}`);
  const x = (await p.content(client, order)).find((c) => c.id === body.piece);
  if (!s || !x || !s.planned[body.piece] || !s.approvals[body.piece]) {
    return refuse(["not-approved"]);
  }
  const r: Run = { e, p, client, order, at, cfg, s: { ...s, sent: {} } };
  const gate = marketingSchedulePrepublish([gateOf(r, x)],
    gateCtx({ ...r, s: { ...s, sent: Object.fromEntries(Object.entries(
      s.sent).filter(([id]) => id !== body.piece)) } }))[0]!;
  if (!gate.clear) return refuse(gate.findings.map((f) => f.code));
  const m = await attach(e.records, p.zernio, client, x.media ?? []);
  const base = { content: x.caption, idempotencyKey:
    `${client}:${body.piece}:${body.accountId}`, platforms: [{ platform:
      zernioPlatform(body.platform), accountId: body.accountId }],
  scheduledFor: s.planned[body.piece]!.publishAt, aiGenerated: x.aiMade,
  mediaItems: m.items };
  let settings: Record<string, unknown> | undefined;
  if (body.platform === "tiktok") {
    const dry = async (ts: Record<string, unknown>) => {
      const r = await p.zernio.post({ ...base, tiktokSettings: ts,
        dryRun: true, idempotencyKey: `${base.idempotencyKey}:dry` });
      return (r.body as { canPublish?: boolean } | null)?.canPublish
        === true;
    };
    const t = await tiktokReady(p.zernio, body.accountId, dry);
    if ("refused" in t) return refuse([t.refused]);
    settings = t.settings;
  }
  const got = await p.zernio.post({ ...base, ...(settings ? {
    tiktokSettings: settings } : {}) });
  if (got.outcome === "retry") throw new Error("busy: try again");
  if (got.outcome !== "posted") return refuse([`zernio-${got.outcome}`]);
  const id = (got.body as { id?: string } | null)?.id;
  await put({ state: "posted", at, uploads: m.uploads,
    ...(id ? { postId: id } : {}) });
  await tell(r, `posted/${body.piece}`, say.posted(body.piece,
    gulf(s.planned[body.piece]!.publishAt)));
  return "posted";
}
