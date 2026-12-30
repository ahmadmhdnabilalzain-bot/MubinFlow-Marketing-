// The ads management order (LEDGER 4un, 5di, 4ry): paid, it opens a
// machine that links the client's own ad accounts, plans the client's
// own budget, shows the creatives, builds every campaign PAUSED, asks
// the client to approve the money, and only then starts. Silence may
// approve wording (after a reminder), never money. Each tick takes the
// order as far as it goes; every outside door is a port (`ads-ports`).
import { heldDraft, unanswered, refused }
  from "./search-quiet";
import { noteNudge, reminded } from "./silence-nudge";
import { delayMatter, delayed, delayPassed } from "./delay-lines";
import { recordStops } from "./stops";
import { deliveryHold } from "./talk-hold";
import { clearMatter, fileMatter } from "./team-matter";
import {
  approve, dropMoved, mediaOf, stampPrints, tellUnread,
} from "./ads-mark";
import {
  marketingSilenceVerdict, marketingWindowFloor, MARKETING_REMINDER_HOURS,
} from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import { fileHandOver, openClientRecord } from "./client-memory";
import {
  COLL, fresh, gulfDate, HOLDS, HOUR, markDone, MAX_TRIES, NO_FORM, ORDERS,
  tell, type AdsOrderRecord, type AdsRun, type AdsState, type AdsStep,
  type CreativeState,
} from "./ads-core";
import { asked, closeAsks, watched } from "./ads-asks";
import { clientWrote } from "./ads-client-wrote";
import { fileStuck, launch } from "./ads-launch";
import { made, sayChanged } from "./ads-order-shown";
import { adsShownKey } from "./ads-preview";
import * as say from "./ads-order-texts";
import { chosenHours } from "./answer-window";
import { clientTold } from "./client-told";
import type { AdsPlatform, AdsPorts } from "./ads-ports";
import {
  countsLive, over, settle, switchBuilt, syncLaunched, want,
} from "./ads-switch";
import type { JobEnv, JobRan } from "./jobs";
import { acts, rewrite, moneyAgain } from "./ads-order-acts";
import { readyAds, signWaiting, waitMatters } from "./ads-order-films";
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
    const shown = await asked(r, "make", () => made(r));
    if (!shown) {
      r.s.held.creatives = ["the ads are not made: it waits for the "
        + "account manager"];
      return "held";
    }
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
  await signWaiting(r);
  await waitMatters(r);
  await stampPrints(r.s, mediaOf(r.p, r.client));
  await tellUnread(r);
  const ready = readyAds(r.s);
  const open = ready.filter((c) => c.status !== "approved");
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
    const end = Date.parse(c.shownAt) + win(r) * HOUR;
    if (v.approved) {
      if (await reminded(r.e, r.client, { base: key,
        scope: `ads/${r.order}`, end, now: r.at })) approve(c, "silence");
    } else if (v.why === "not-yet" && age >= MARKETING_REMINDER_HOURS * HOUR
      && !r.s.reminded.includes(r.s.plan!.id)) {
      r.s.reminded.push(r.s.plan!.id);
      await tell(r, `remind/${r.s.plan!.id}`, say.silenceReminder(
        stamp(new Date(end))), "reminder");
      // the one mail stands for every creative waiting with it
      for (const x of open) if (x.told) {
        await noteNudge(r.e.records, r.client, x.told, { at: r.at,
          key: `ads/${r.order}/remind/${r.s.plan!.id}`,
          until: new Date(end).toISOString() });
      }
    } else if (heard) {
      await reminded(r.e, r.client, { base: key, scope: `ads/${r.order}`,
        end: Date.parse(heard.since) + heard.window * HOUR, now: r.at });
    }
  }
  return ready.length > 0 && open.every((c) => c.status === "approved")
    ? "next" : "wait";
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
  return r.s.money && readyAds(r.s).every((c) =>
    c.status === "approved") ? "next" : "wait";
}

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
  if (!rec) return null;
  const cfg = rec.closed ? undefined : await p.order.config(client, order);
  if (!cfg || cfg.closed) {
    await closeAsks(e, client, order, at);
    return null;
  }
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
  const running = s.step === "running";
  const r: AdsRun = { e, p, client, order, at, s,
    cfg: { ...cfg, form: cfg.form } };
  // a late ad catching up is still followed at the platforms
  if (!running || s.late?.length) await syncLaunched(e, client, order, s);
  // the client's budget first: no early return skips it
  const before = JSON.stringify(s);
  try {
    await clientWrote(r, rec.paidAt);
    await budgetCheck(r);
  } catch (x) { return failed(r, x, running); }
  if (running && !s.late?.length) {
    if (JSON.stringify(s) !== before) await e.records.put(COLL, key, s);
    return { job, slot: "running", state: "done" };
  }
  const taken = s.money !== undefined;
  const moved = await dropMoved(s, at, mediaOf(p, client));
  for (const id of moved) {
    await fileMatter(e, `${key}/ad-moved/${id}`, { seat: "ppc-specialist",
      client, order,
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
      if (running && (name === "link" || name === "plan")) continue;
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
      const went = name === "link" || name === "plan"
        ? await watched(r, name, () => fn(r), theirs) : await fn(r);
      if (went !== "next") {
        waiting = name;
        shut = went === "held";
        break;
      }
      if (s.failures[name]) {
        await delayPassed(e, client,
          delayMatter(`ads-order:${order}`, name), at);
      }
      delete s.held[name]; delete s.failures[name];
      await clearMatter(e, heldKey(r, name));
      markDone(s, began, name, at, had);
    }
  } catch (x) { return failed(r, x, running); }
  // the order runs on while a late ad catches up
  if (running) s.step = "running";
  if (s.step !== began) s.since = at;
  await e.records.put(COLL, key, s);
  return { job, slot: waiting || s.step, state: waiting === "" ? "done"
    : !shut && CLIENT.includes(waiting) ? "waiting-client"
      : Object.keys(s.held).length > 0 ? "held" : "waiting-time" };
}

const heldKey = (r: AdsRun, step: string) =>
  `${r.client}/triage/ads-order:${r.order}/held-draft/${step}`;

/** A stranger's account is the client's to mend; a click cap has its own
 * talk and row. */
const theirs = (x: unknown) => x instanceof StrangerAccount
  || /^the (click cap is held|ads specialist was asked)/
    .test(String((x as Error).message));

async function failed(r: AdsRun, x: unknown,
  running: boolean): Promise<JobRan> {
  const { s } = r;
  // silence is no try on the step: nothing is counted, nothing gives up
  if (unanswered(x) || refused(x)) {
    const at = s.step;
    s.held[at] = [String((x as Error).message)];
    if (refused(x) && !s.asks?.[at]?.row) {
      await fileMatter(r.e, heldKey(r, at), { seat: "operations-manager",
        client: r.client, order: r.order, kind: "ads-held", at: r.at,
        reasons: [`The ${
          at} step waits: our key or credit was refused. ${
          s.held[at]![0]}`] });
    }
    if (heldDraft(x)) {
      await fileMatter(r.e, heldKey(r, at), { seat: "ppc-specialist",
        client: r.client, order: r.order, kind: "ads-held", at: r.at,
        reasons: [`The ${
          at} step waits: its draft is held by our review. ${
          s.held[at]![0]}`] });
    }
    if (running) s.step = "running";
    await r.e.records.put(COLL, `${r.client}/${r.order}`, s);
    return { job: `ads-order:${r.order}`, slot: at, state: "retrying",
      why: s.held[at]![0]! };
  }
  const n = (s.failures[s.step] ?? 0) + 1;
  // a stranger's account is told at the first refusal: waiting for the
  // third would leave the client without the one thing they can do
  if (x instanceof StrangerAccount) {
    await tell(r, `not-yours/${x.platform}`, say.notYours(x.platform));
    r.s.linkAsked ??= r.at;
  }
  s.failures[s.step] = n;
  s.held[s.step] = [String((x as Error).message)];
  if (s.step === "launch" && n >= MAX_TRIES) await fileStuck(r);
  const slot = s.step;
  if (running) s.step = "running";
  await r.e.records.put(COLL, `${r.client}/${r.order}`, s);
  // another's account is the client's to mend, and is said above
  if (n === MAX_TRIES && !(x instanceof StrangerAccount)) {
    await delayed(r.e, r.client, {
      matter: delayMatter(`ads-order:${r.order}`, slot), at: r.at,
      first: say.held(),
      key: `ads/${r.order}/gave-up/${slot}` });
  }
  return { job: `ads-order:${r.order}`, slot,
    state: n >= MAX_TRIES ? "gave-up" : "retrying",
    why: s.held[slot]![0]! };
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
