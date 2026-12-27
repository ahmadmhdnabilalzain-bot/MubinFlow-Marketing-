// The ads management order (LEDGER 4un, 5di, 4ry): paid, it opens a
// machine that links the client's own ad accounts, plans the client's
// own budget, shows the creatives, builds every campaign PAUSED, asks
// the client to approve the money, and only then starts. Silence may
// approve wording (after a reminder), never money. Each tick takes the
// order as far as it goes; every outside door is a port (`ads-ports`).
import { delayMatter, delayed, delayPassed } from "./delay-lines";
import { recordStops } from "./stops";
import { deliveryHold } from "./talk-hold";
import { fileMatter } from "./team-matter";
import {
  approve, dropMoved, mediaOf, stampPrints, tellUnread,
} from "./ads-mark";
import {
  marketingSilenceVerdict, marketingWindowFloor, MARKETING_REMINDER_HOURS,
  requiredScriptReasons,
} from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import { fileHandOver, openClientRecord } from "./client-memory";
import {
  COLL, fresh, gulfDate, HOLDS, HOUR, markDone, MAX_TRIES, NO_FORM, ORDERS,
  tell, type AdsOrderRecord, type AdsRun, type AdsState, type AdsStep,
  type CreativeState,
} from "./ads-core";
import { changedReady } from "./ads-changed";
import { adsShownKey } from "./ads-preview";
import * as say from "./ads-order-texts";
import { chosenHours } from "./answer-window";
import { clientTold } from "./client-told";
import type { AdsPorts } from "./ads-ports";
import {
  countsLive, over, settle, switchBuilt, syncLaunched, want,
} from "./ads-switch";
import type { JobEnv, JobRan } from "./jobs";
import { acts, rewrite, moneyAgain } from "./ads-order-acts";
import { build, renew, staleStill } from "./ads-order-build";
import { budgetCheck } from "./ads-budget-row";
import { link, plan, StrangerAccount, type AdsGo }
  from "./ads-order-plan";

export * from "./ads-core";
const win = (r: AdsRun) => typeof r.cfg.silenceHours === "number"
  ? Math.max(r.cfg.silenceHours, marketingWindowFloor("first"))
  : marketingWindowFloor("first");

/** The order opens when its payment is verified, once; no record, no
 * machine, so nothing starts before payment. The proof is the verified
 * payment event (from the payment callback's signature check): a call
 * without one is refused and writes nothing (LEDGER 4qx). */
export async function openAdsOrder(e: JobEnv, p: { client: string;
  order: string; at: string; event: { id: string; amountFils?: number } },
_joined = true): Promise<AdsOrderRecord> {
  const id = (p.event as { id?: unknown } | null | undefined)?.id;
  if (typeof id !== "string" || id.trim() === "") {
    throw new Error("the order opens only on a verified payment event");
  }
  const key = `${p.client}/${p.order}`;
  const was = await e.records.get<AdsOrderRecord>(ORDERS, key);
  if (was) return was;
  // The record is the order's own file, written on that proof only.
  const rec: AdsOrderRecord = { paid: true, paidAt: p.at, event: id };
  await e.records.put(ORDERS, key, rec);
  await openClientRecord(e.records, p.client);
  return rec;
}

/** The client is shown the creatives, the plan and the budget at once.
 * A creative may be approved by silence after the window, with one
 * reminder; the money never is. A regulated sector's piece is
 * released by a person only. */
async function creatives(r: AdsRun): Promise<AdsGo> {
  if (!r.s.link) {
    const shown = await r.p.preview.show(r.client, r.order, r.s.plan!,
      Object.values(r.s.creatives).map((c) => c.creative));
    const bare = r.s.plan!.platforms.filter((x) => !shown.creatives
      .some((c) => c.platform === x.platform));
    if (bare.length > 0) throw new Error("no creatives were made for "
      + bare.map((x) => x.platform).join(", "));
    const bent = shown.creatives.filter((c) =>
      requiredScriptReasons(c.shape, c.script).length > 0);
    if (bent.length > 0) throw new Error("a creative's script fails the "
      + "script check, so the client is not shown it: " + bent.map((c) =>
      `${c.id}: ${requiredScriptReasons(c.shape, c.script)
        .join("; ")}`).join(" | "));
    r.s.link = shown.link;
    // ads shown before their time was kept: the earliest one held
    r.s.shownAt ??= Object.values(r.s.creatives)
      .map((c) => c.shownAt).filter(Boolean).sort()[0] ?? r.at;
    for (const c of shown.creatives) r.s.creatives[c.id] ??= { creative: c,
      shownAt: r.at, status: "shown", rounds: 0,
      told: adsShownKey(r.order, r.s.plan!.id) };
  }
  await stampPrints(r.s, mediaOf(r.p, r.client));
  await acts(r);
  await rewrite(r);
  await stampPrints(r.s, mediaOf(r.p, r.client));
  await tellUnread(r);
  const open = Object.values(r.s.creatives).filter((c) =>
    c.status !== "approved");
  for (const c of open.filter((x) => x.status === "shown")) {
    // silence counts only from the send of the message that says so
    const hours = chosenHours(r.cfg.silenceHours);
    const key = c.told ?? await sayChanged(r, c, hours);
    if (r.cfg.regulated) continue;
    const heard = await clientTold(r.e.host.ports, r.e.records, r.client, {
      base: key, keys: [key], shownAt: c.shownAt, now: r.at, hours });
    const v = marketingSilenceVerdict({ artifact: "copy-deliverable",
      step: "client-approve", shownAt: heard?.since ?? r.at, now: r.at,
      window: heard?.window ?? "never", regulated: false });
    const age = Date.parse(r.at) - Date.parse(c.shownAt);
    if (v.approved) approve(c, "silence");
    else if (v.why === "not-yet" && age >= MARKETING_REMINDER_HOURS * HOUR
      && !r.s.reminded.includes(r.s.plan!.id)) {
      r.s.reminded.push(r.s.plan!.id);
      await tell(r, `remind/${r.s.plan!.id}`, say.silenceReminder(
        stamp(new Date(Date.parse(c.shownAt) + win(r) * HOUR))));
    }
  }
  return open.every((c) => c.status === "approved") ? "next" : "wait";
}
/** A changed ad is shown again: its own mail, whose key is returned.
 * The line that promises approval is said only where silence does. */
async function sayChanged(r: AdsRun, c: CreativeState,
  hours: number | null): Promise<string> {
  const key = `preview/${Date.parse(c.shownAt)}`;
  const words = changedReady(r.cfg.regulated ? null : hours);
  await queueClientMessage(r.e, { client: r.client, kind: "stage",
    key: `ads/${r.order}/${key}`, at: r.at, ...words, link: r.s.link! });
  return `ads/${r.order}/${key}`;
}
const stamp = (d: Date) => new Date(d.getTime() + 4 * HOUR).toISOString()
  .slice(0, 16).replace("T", " ");

/** The client is asked for the money once, after everything is built
 * paused; only a signed-in `approve-money` of the
 * full plan answers. */
async function ask(r: AdsRun): Promise<AdsGo> {
  const p = r.s.plan!;
  if (!r.s.moneyAsked) {
    r.s.moneyAsked = r.at;
    const n = r.s.moneyAgain;
    await tell(r, `money/${p.id}${n ? `/${n}` : ""}`, say.moneyAsk(p.totalAed,
      Math.max(...p.platforms.map((x) => x.dailyAed))));
  }
  await acts(r);
  // a change asked for since the ads were approved holds the start
  return r.s.money && Object.values(r.s.creatives).every((c) =>
    c.status === "approved") ? "next" : "wait";
}

/** The start: after the approval and the payment gate, one platform at
 * a time, each recorded as it starts. */
async function launch(r: AdsRun): Promise<AdsGo> {
  const p = r.s.plan!, m = r.s.money!;
  if (m.plan !== p.id || m.totalAed !== p.totalAed
    || m.how !== "client-signed-in") {
    throw new Error("no approval of this plan");
  }
  const ok = await r.p.maySpend(r.client, r.order, "launch");
  if (!ok.ok) { await tell(r, "pay", say.payFirst()); return "wait"; }
  // what the start rests on is stored before anything that can spend
  await r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);
  let all = true, there = false;
  for (const pp of p.platforms) {
    const built = r.s.built[pp.platform]!;
    await switchBuilt(r.e, r.client, r.order, built);
    await want(r.e, r.client, r.order, built.campaignId,
      (s) => { s.approval = m; });
    const s = await settle(r.e, r.p, r.client, r.order, built.campaignId,
      r.at);
    if (s && (s.ran || countsLive(s))) {
      r.s.launched[pp.platform] ??= { at: s.ran ?? r.at };
    }
    // paused in the account, or its days run: the switch has said so
    if (s?.outside || (s && over(s))) { there = true; continue; }
    if (s?.observed === "live") continue;
    all = false;
    r.s.held[pp.platform] = [s?.refused?.why ?? "not started yet"];
    if (s?.refused?.mend === "ended" && !s.ran) {
      await renew(r, pp.platform);
      return "wait";
    }
  }
  if (!all) return "wait";
  // client memory: the approved creatives are what was delivered
  await fileHandOver(r.e.records, r.client, Object.values(r.s.creatives)
    .filter((c) => c.status === "approved").map((c) => ({
      id: `${r.order}/${c.creative.id}`, date: gulfDate(r.at),
      channel: c.creative.platform, format: "ad",
      idea: wordsKept(c.creative.text),
      hook: wordsKept(c.creative.text)
        .split(/(?<=[.!?\u061F])\s/)[0]! })));
  if (!there) await tell(r, `launched/${p.id}`, say.launched(p.totalAed));
  r.s.step = "running";
  return "next";
}

/** The ad's words as memory keeps them: the English, else the Arabic
 * when the client chose Arabic alone (5bf). */
const wordsKept = (t: { en: string; ar: string }) => t.en || t.ar;

const STEPS: [AdsStep, (r: AdsRun) => Promise<AdsGo>][] = [["link", link],
  ["plan", plan], ["creatives", creatives], ["build", build],
  ["money", ask], ["launch", launch]];
const CLIENT: AdsStep[] = ["link", "creatives", "money"];
/** Whether a step would still put something out: the client is shown
 * ads, campaigns are built at a platform, money is asked or spent. */
const OUT: Partial<Record<AdsStep, (s: AdsState) => boolean>> = {
  creatives: (s) => !s.link || Object.values(s.creatives)
    .some((c) => c.status !== "approved"),
  build: (s) => s.plan!.platforms.some((p) => !s.built[p.platform]),
  money: (s) => !s.moneyAsked,
  launch: () => true,
};

async function one(e: JobEnv, p: AdsPorts, client: string, order: string,
  at: string): Promise<JobRan | null> {
  const job = `ads-order:${order}`, key = `${client}/${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  if (!rec || rec.closed) return null;
  const cfg = await p.order.config(client, order);
  if (cfg.closed) return null;
  if (!cfg.form) {
    const was = await e.records.get<{ since: string }>(HOLDS, key);
    await e.records.put(HOLDS, key, { why: NO_FORM,
      since: was?.since ?? at });
    // asked once, never silently held (WLA-06)
    await queueClientMessage(e, { client, key: `ads/${order}/no-form`,
      kind: "stage", at, ...say.needForm() });
    return { job, slot: NO_FORM, state: "held" };
  }
  const s = await e.records.get<AdsState>(COLL, key) ?? fresh(rec.paidAt);
  const r: AdsRun = { e, p, client, order, at, s,
    cfg: { ...cfg, form: cfg.form } };
  if (s.step !== "running") await syncLaunched(e, client, order, s);
  // the client's budget first: no early return skips it
  const before = JSON.stringify(s);
  try { await budgetCheck(r); } catch (x) { return failed(r, x); }
  if (s.step === "running") {
    if (JSON.stringify(s) !== before) await e.records.put(COLL, key, s);
    return { job, slot: "running", state: "done" };
  }
  const taken = s.money !== undefined;
  const moved = await dropMoved(s, at, mediaOf(p, client));
  for (const id of moved) {
    await fileMatter(e, `${key}/ad-moved/${id}`, { client, order,
      kind: "ads-held", at, reasons: [`ad ${id} is no longer what was `
        + "approved: it is shown to the client again"] });
  }
  if (taken && moved.length > 0) await moneyAgain(r);
  await staleStill(r);
  const began = s.step;
  const had = { plan: !!s.plan, build: Object.keys(s.built).length > 0 };
  let waiting: AdsStep | "" = "", shut = false;
  try {
    for (const [name, fn] of STEPS) {
      s.step = name;
      // what the client is shown, what is built at the platforms and the
      // money ask are ways out: each asks first
      const talks = OUT[name]?.(s)
        ? await deliveryHold(e, client, order) : null;
      if (talks !== null) {
        s.held[name] = [talks];
        waiting = name;
        shut = true;
        break;
      }
      if (await fn(r) === "wait") { waiting = name; break; }
      if (s.failures[name]) {
        await delayPassed(e, client,
          delayMatter(`ads-order:${order}`, name), at);
      }
      delete s.held[name]; delete s.failures[name];
      markDone(s, began, name, at, had);
    }
  } catch (x) { return failed(r, x); }
  if (s.step !== began) s.since = at;
  await e.records.put(COLL, key, s);
  return { job, slot: waiting || s.step, state: waiting === "" ? "done"
    : !shut && CLIENT.includes(waiting) ? "waiting-client"
      : Object.keys(s.held).length > 0 ? "held" : "waiting-time" };
}

async function failed(r: AdsRun, x: unknown): Promise<JobRan> {
  const { s } = r, n = (s.failures[s.step] ?? 0) + 1;
  // a stranger's account is told at the first refusal: waiting for the
  // third would leave the client without the one thing they can do
  if (x instanceof StrangerAccount) await tell(r,
    `not-yours/${x.platform}`, say.notYours(x.platform));
  s.failures[s.step] = n;
  s.held[s.step] = [String((x as Error).message)];
  await r.e.records.put(COLL, `${r.client}/${r.order}`, s);
  // another's account is the client's to mend, and is said above
  if (n === MAX_TRIES && !(x instanceof StrangerAccount)) {
    await delayed(r.e, r.client, {
      matter: delayMatter(`ads-order:${r.order}`, s.step), at: r.at,
      first: say.held(),
      key: `ads/${r.order}/gave-up/${s.step}` });
  }
  return { job: `ads-order:${r.order}`, slot: s.step,
    state: n >= MAX_TRIES ? "gave-up" : "retrying",
    why: s.held[s.step]![0]! };
}

/** Takes each paid ads order of a client forward as far as it goes. */
export async function adsOrderJobs(e: JobEnv, p: AdsPorts, client: string,
  at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    const ran = await one(e, p, client, order, at);
    if (ran) out.push(ran);
  }
  await recordStops(e, client, out, at);
  return out;
}
