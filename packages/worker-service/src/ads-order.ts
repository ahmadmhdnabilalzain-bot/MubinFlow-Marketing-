// The ads management order (LEDGER 4un, 4rw, 4ry): paid, it opens a
// machine that links the client's own ad accounts, plans the client's
// own budget, shows the creatives, builds every campaign PAUSED, asks
// the client to approve the money, and only then starts. Silence may
// approve wording (after a reminder), never money. Each tick takes the
// order as far as it goes; every outside door is a port (`ads-ports`).
import { createHash } from "node:crypto";
import { heldBackWords, mendWords } from "./ads-mend-words";
import { clearMatter, fileMatter, TEAM_MATTERS } from "./team-matter";
import { adWordsWhy } from "./ads-words-gate";
import { recordStops } from "./stops";
import {
  marketingSilenceVerdict, marketingWindowFloor, MARKETING_REMINDER_HOURS,
  requiredScriptReasons,
} from "@payroll/engine/marketing";
import { marketingToldCut } from "@payroll/marketing/marketing";
import { queueClientMessage } from "./client-messages";
import { fileHandOver, openClientRecord } from "./client-memory";
import {
  addDays, COLL, fresh, gulfDate, HOLDS, HOUR, makePlan, markDone,
  MAX_TRIES, NO_FORM, ORDERS, replanned, tell, type AdsOrderRecord,
  type AdsRun, type AdsState,
  type AdsStep,
} from "./ads-core";
import * as say from "./ads-order-texts";
import { chosenHours } from "./answer-window";
import { clientTold } from "./client-told";
import {
  type AdsAct, type AdsMend, type AdsPlan, type AdsPlatform,
  type AdsPorts, type AdsTotals,
} from "./ads-ports";
import { adMark } from "./ads-mark";
import {
  countsLive, over, settle, switchBuilt, syncLaunched, want,
} from "./ads-switch";
import type { JobEnv, JobRan } from "./jobs";

export * from "./ads-core";
type Go = "next" | "wait";
const win = (r: AdsRun) => typeof r.cfg.silenceHours === "number"
  ? Math.max(r.cfg.silenceHours, marketingWindowFloor("first"))
  : marketingWindowFloor("first");

/** The order opens when its payment is verified, once; no record, no
 * machine, so nothing starts before payment. The proof is the verified
 * payment event (from the payment callback's signature check): a call
 * without one is refused and writes nothing (LEDGER 4qx). */
export async function openAdsOrder(e: JobEnv, p: { client: string;
  order: string; at: string; event: { id: string; amountFils?: number } },
joined = true): Promise<AdsOrderRecord> {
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
  if (joined) await queueClientMessage(e, { client: p.client, key:
    `ads/${p.order}/paid`, kind: "stage", at: p.at,
  ...say.paidAndStarting() });
  return rec;
}

/** Ad accounts of the client's own; one link for each platform ticked
 * and not yet linked. The month before we start is read once. */
async function link(r: AdsRun): Promise<Go> {
  const all = await r.p.accounts.linked(r.client, r.order);
  const bad = all.find((a) => !a.owned);
  if (bad) throw new StrangerAccount(bad.platform);
  r.s.linked = all;
  const ticked = r.cfg.form.platforms.map((x) => x.platform);
  const missing = ticked.filter((x) => !all.some((a) => a.platform === x));
  if (missing.length === 0) {
    r.s.baseline ??= await baseline(r, ticked);
    return "next";
  }
  const ask = missing.filter((m) => !r.s.asked.includes(m));
  if (ask.length > 0) {
    const links = await Promise.all(ask.map((m) =>
      r.p.accounts.connectUrl(r.client, r.order, m)));
    r.s.asked.push(...ask);
    await tell(r, `link/${ask.join("-")}`, say.linkAccounts(links));
  }
  return "wait";
}

async function baseline(r: AdsRun, platforms: AdsPlatform[]) {
  const to = addDays(r.cfg.periodStart, -1);
  const from = addDays(r.cfg.periodStart, -30);
  const out: Partial<Record<AdsPlatform, AdsTotals>> = {};
  r.s.baselineRange = { from, to };
  for (const x of platforms) {
    out[x] = await r.p.run.totals(r.client, r.order, x, from, to);
  }
  return out;
}

const shape = (p: AdsPlan) => JSON.stringify([p.monthlyAed, !!p.wholeUae,
  p.platforms.map((x) => [x.platform, x.adAccountId, x.dailyAed, x.days,
    x.totalAed])]);

/** The plan is kept, so the client approves the same one. When the
 * client changes the budget or drops a platform before anything has
 * started, a new plan (a new id) is made: the creatives already
 * approved stay, a campaign built for an unchanged share stays, and the
 * money is asked again for the new plan only. */
async function plan(r: AdsRun): Promise<Go> {
  const no = r.s.planNo ?? 1, start = addDays(gulfDate(r.at), 1);
  const made = makePlan(r.order, r.cfg.form, r.s.linked, start, r.at, no);
  const old = r.s.plan;
  if (!old) { r.s.plan = made; r.s.planNo = no; return "next"; }
  if (shape(old) === shape(made)) return "next";
  if (Object.keys(r.s.launched).length > 0) {
    await holdBack(r, old, made);
    return "next";
  }
  const next = makePlan(r.order, r.cfg.form, r.s.linked, start, r.at,
    no + 1);
  const same = (x: AdsPlatform) => {
    const a = old.platforms.find((p) => p.platform === x);
    const b = next.platforms.find((p) => p.platform === x);
    return !!a && !!b && a.adAccountId === b.adAccountId
      && a.totalAed === b.totalAed
      && a.dailyAed === b.dailyAed && a.days === b.days;
  };
  for (const x of Object.keys(r.s.built) as AdsPlatform[]) {
    // the sum approved was the old plan's: a kept campaign waits too
    if (same(x)) {
      await want(r.e, r.client, r.order, r.s.built[x]!.campaignId,
        (s) => { delete s.approval; });
      continue;
    }
    // never deleted: the old paused campaign is kept on the record
    (r.s.retired ??= []).push({ platform: x, campaignId:
      r.s.built[x]!.campaignId, plan: old.id, replacedBy: next.id,
    at: r.at });
    await retire(r, r.s.built[x]!.campaignId);
    delete r.s.built[x];
  }
  const kept = next.platforms.map((p) => p.platform);
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (!kept.includes(c.creative.platform)) delete r.s.creatives[id];
  }
  for (const x of Object.keys(r.s.held)) {
    if (x !== "acts" && !kept.includes(x as AdsPlatform)) delete r.s.held[x];
  }
  delete r.s.link; delete r.s.moneyAsked; delete r.s.money;
  delete r.s.held.money;
  r.s.plan = next; r.s.planNo = no + 1;
  replanned(r.s, r.at);
  return "next";
}

/** With a platform already started, one not yet started whose share
 * the client has since changed or dropped is not started on the old
 * sum: it leaves the plan, and the client and the team are told. */
async function holdBack(r: AdsRun, old: AdsPlan, now: AdsPlan) {
  const off = old.platforms.filter((a) => {
    const b = now.platforms.find((p) => p.platform === a.platform);
    return !r.s.launched[a.platform] && (!b || b.dailyAed !== a.dailyAed
      || b.totalAed !== a.totalAed || b.adAccountId !== a.adAccountId);
  });
  for (const x of off) {
    const built = r.s.built[x.platform];
    if (built) await retire(r, built.campaignId);
    delete r.s.built[x.platform];
    delete r.s.held[x.platform];
    const words = heldBackWords(x.platform);
    await tell(r, `held-back/${old.id}/${x.platform}`, words);
    await fileMatter(r.e, `${r.client}/${r.order}/ads-${x.platform}/held`,
      { client: r.client, order: r.order, kind: "ads-held", at: r.at,
        reasons: [words.en] });
  }
  r.s.plan = { ...old, platforms: old.platforms.filter((p) =>
    !off.includes(p)) };
}

/** The client's acts, each taken once. An act of another client's
 * sign-in counts for nothing; money counts only when it was asked and
 * names this plan and its full total. */
async function acts(r: AdsRun): Promise<void> {
  delete r.s.held.acts;
  for (const a of await r.p.preview.acts(r.client, r.order)) {
    if (r.s.seenActs.includes(a.id)) continue;
    if (a.kind === "approve-money" && !r.s.moneyAsked) continue;
    r.s.seenActs.push(a.id);
    // instants, not text: an offset time, or one that cannot be read,
    // never counts as given after the ask
    if (a.kind === "approve-money" && !(Date.parse(a.at)
      >= Date.parse(r.s.moneyAsked!))) continue;
    if (a.signedInAs !== r.client) { r.s.held.acts = ["another client "
      + "was signed in"]; continue; }
    r.s.lastClientAt = a.at;
    const c = "creative" in a ? r.s.creatives[a.creative] : undefined;
    if (a.kind === "approve-creative" && c) {
      // never an ad being changed, nor a version no longer standing
      if (c.status !== "rewriting" && (a.shown === undefined
        || a.shown === adMark(c.creative, c.rounds))) {
        Object.assign(c, { status: "approved", how: "client-signed-in" });
      }
    } else if (a.kind === "edit" && c) {
      edit(r, c, a);
    } else if (a.kind === "revise" && c
      && !r.s.built[c.creative.platform]) {
      const v = await r.p.preview.revise(r.client, r.order, a.creative,
        a.note, a.id);
      // held until the new words are made: silence never approves
      // words the client asked to have changed
      if (v.ok) { Object.assign(c, { rounds: v.round,
        status: "rewriting", note: a.note }); delete c.how;
      r.s.lastRoundAt = a.at;
      (r.s.changes ??= []).push({ creative: a.creative, at: a.at }); }
      else r.s.held[a.creative] = [v.why];
    } else if (a.kind === "approve-money") money(r, a);
  }
}

/** Each ad the client asked to have changed is written again; while it
 * cannot be, it is held and the team has it. */
async function rewrite(r: AdsRun) {
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (c.status !== "rewriting") continue;
    // each try is a paid model call: after a few, the team writes it
    const n = `rewrite/${id}/${c.rounds}`;
    if ((r.s.failures[n] ?? 0) >= MAX_TRIES) continue;
    const key = `${r.client}/${r.order}/ads-rewrite/${id}/${c.rounds}`;
    try {
      if (!r.p.preview.rewrite) throw new Error("no writer is joined");
      c.creative = await r.p.preview.rewrite(r.client, r.order, c.creative,
        c.note ?? "");
      Object.assign(c, { status: "shown", shownAt: r.at });
      delete c.note; delete r.s.held[id];
      await clearMatter(r.e, key);
    } catch (e) {
      r.s.held[id] ??= ["the change asked for is not made yet"];
      const tries = r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      const end = tries >= MAX_TRIES ? ` It failed ${tries} times and is `
        + "not tried again: please write it." : "";
      // a matter of its own: an open one keeps its first words
      await fileMatter(r.e, end ? `${key}/end` : key, { client: r.client,
        order: r.order, kind: "ads-held", at: r.at,
        reasons: [`The client asked for a `
          + `change to an ad and it is not written: “${c.note}”. ${
            (e as Error).message}${end}`] });
    }
  }
}

/** New words drop the approval of the old ones. Once a campaign is made
 * the words are at the platform and stay as they are. */
function edit(r: AdsRun, c: AdsState["creatives"][string],
  a: Extract<AdsAct, { kind: "edit" }>) {
  const search = a.search ? { search: a.search } : {};
  if (r.s.built[c.creative.platform] || r.s.money
    || adWordsWhy({ en: a.en, ar: a.ar, ...search })) return;
  c.creative = { ...c.creative, text: { en: a.en, ar: a.ar }, ...search };
  Object.assign(c, { status: "shown", shownAt: a.at });
  delete c.how;
}

function money(r: AdsRun, a: { by: string; at: string; plan: string;
  totalAed: number }) {
  const p = r.s.plan;
  if (!p || a.plan !== p.id || a.totalAed !== p.totalAed) {
    r.s.held.money = ["the approval does not match the plan"];
    return;
  }
  delete r.s.held.money;
  r.s.money = { plan: p.id, totalAed: p.totalAed, by: a.by.trim() || "client",
    at: a.at, how: "client-signed-in" };
}

/** The client is shown the creatives, the plan and the budget at once.
 * A creative may be approved by silence after the window, with one
 * reminder; the money never is. A regulated sector's piece is
 * released by a person only. */
async function creatives(r: AdsRun): Promise<Go> {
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
      shownAt: r.at, status: "shown", rounds: 0 };
  }
  await acts(r);
  await rewrite(r);
  const open = Object.values(r.s.creatives).filter((c) =>
    c.status !== "approved");
  for (const c of open.filter((x) => x.status === "shown")) {
    // silence counts only from the send of the message that says so
    const key = `preview/${Date.parse(c.shownAt)}`;
    await tell(r, key, say.previewReady());
    if (r.cfg.regulated) continue;
    const heard = await clientTold(r.e.host.ports, r.e.records, r.client, {
      base: `ads/${r.order}/${key}`, keys: [`ads/${r.order}/${key}`],
      shownAt: c.shownAt, now: r.at,
      hours: chosenHours(r.cfg.silenceHours) });
    const v = marketingSilenceVerdict({ artifact: "copy-deliverable",
      step: "client-approve", shownAt: heard?.since ?? r.at, now: r.at,
      window: heard?.window ?? "never", regulated: false });
    const age = Date.parse(r.at) - Date.parse(c.shownAt);
    if (v.approved) Object.assign(c, { status: "approved",
      how: "silence" });
    else if (v.why === "not-yet" && age >= MARKETING_REMINDER_HOURS * HOUR
      && !r.s.reminded.includes(r.s.plan!.id)) {
      r.s.reminded.push(r.s.plan!.id);
      await tell(r, `remind/${r.s.plan!.id}`, say.silenceReminder(
        stamp(new Date(Date.parse(c.shownAt) + win(r) * HOUR))));
    }
  }
  return open.every((c) => c.status === "approved") ? "next" : "wait";
}
const stamp = (d: Date) => new Date(d.getTime() + 4 * HOUR).toISOString()
  .slice(0, 16).replace("T", " ");

/** Every platform's campaign is built paused; a platform with no writer
 * yet, or a refusal (a plan above the account's limit), is a named wait. */
async function build(r: AdsRun): Promise<Go> {
  let waiting = false;
  if (r.cfg.regulated && !await released(r)) {
    r.s.held.release = ["waiting for a person to release the words"];
    return "wait";
  }
  delete r.s.held.release;
  for (const pp of r.s.plan!.platforms) {
    if (r.s.built[pp.platform]) continue;
    // a share under the platform's own minimum is refused: nothing is
    // built, and the client is told once to raise the budget or drop it
    const f = r.s.plan!.forecast?.platforms.find((x) =>
      x.platform === pp.platform);
    if (f?.refused) {
      r.s.held[pp.platform] = [f.refused]; waiting = true;
      await tell(r, `below-min/${r.s.plan!.id}/${pp.platform}`,
        say.belowMinimum(pp.platform, pp.dailyAed,
          f.minimum?.dailyAed ?? 0));
      continue;
    }
    const w = r.p.writers[pp.platform];
    if (!w) { r.s.held[pp.platform] = ["no campaign writer for this "
      + "platform yet"]; waiting = true; continue; }
    const a = await w.build(r.client, r.order, { ...pp,
      startDate: r.s.plan!.startDate, accountRef: r.s.linked.find((l) =>
        l.platform === pp.platform && l.accountId === pp.adAccountId)
        ?.adAccountId ?? "" }, Object.values(
      r.s.creatives).map((c) => c.creative).filter((c) =>
      c.platform === pp.platform));
    if (!a.ok) {
      r.s.held[pp.platform] = [a.why]; waiting = true;
      if (a.mend === "ended") { await renew(r, pp.platform); break; }
      const n = `build-${pp.platform}`;
      const tries = r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      if (!a.retry || tries >= MAX_TRIES) await askToMend(r, pp.platform,
        a.mend ?? "other", a.why);
      continue;
    }
    const b = a.built;
    if (b.status !== "paused" || b.totalAed > pp.totalAed
      || b.dailyAed > pp.dailyAed) throw new Error(`the ${pp.platform} `
      + "campaign was not built paused within the plan");
    delete r.s.held[pp.platform];
    delete r.s.failures[`build-${pp.platform}`];
    await clearBuild(r, pp.platform);
    r.s.built[pp.platform] = b;
    await switchBuilt(r.e, r.client, r.order, b);
  }
  return waiting ? "wait" : "next";
}

const MENDS: AdsMend[] = ["words", "uae", "currency", "timezone",
  "refused", "unknown", "goal", "media", "site", "long", "account",
  "other"];

/** A hold only the client can lift is said to them once, in plain
 * words, and put on the team's queue. */
async function askToMend(r: AdsRun, x: AdsPlatform, mend: AdsMend,
  why = "") {
  await tell(r, `mend/${r.s.plan!.id}/${x}/${mend}`,
    mendWords(x, mend));
  await fileMatter(r.e, `${r.client}/${r.order}/ads-${x}/${mend}`,
    { client: r.client, order: r.order, kind: "ads-held", at: r.at,
      reasons: [mendWords(x, mend).en, ...(why ? [why] : [])] });
}

/** A platform that is built has nothing left to mend. */
async function clearBuild(r: AdsRun, x: AdsPlatform) {
  for (const m of MENDS) {
    await clearMatter(r.e, `${r.client}/${r.order}/ads-${x}/${m}`);
  }
}

const retire = (r: AdsRun, campaignId: string) => want(r.e, r.client,
  r.order, campaignId, (s) => { s.holds.retired ??= r.at; });

/** The days of the plan passed with nothing started: a new plan from
 * tomorrow, the campaigns made again and the sum asked for again. With a
 * platform already running, the team takes it up instead. */
async function renew(r: AdsRun, x: AdsPlatform) {
  await askToMend(r, x, "ended");
  if (Object.keys(r.s.launched).length > 0) return;
  const old = r.s.plan!, no = (r.s.planNo ?? 1) + 1;
  const next = makePlan(r.order, r.cfg.form, r.s.linked,
    addDays(gulfDate(r.at), 1), r.at, no);
  for (const y of Object.keys(r.s.built) as AdsPlatform[]) {
    (r.s.retired ??= []).push({ platform: y, campaignId:
      r.s.built[y]!.campaignId, plan: old.id, replacedBy: next.id,
    at: r.at });
    await retire(r, r.s.built[y]!.campaignId);
  }
  Object.assign(r.s, { plan: next, planNo: no, built: {} });
  delete r.s.money;
  delete r.s.moneyAsked;
  delete r.s.link;
}

/** A regulated business's words also need a person of the team to
 * release them before anything is sent to a platform. */
async function released(r: AdsRun): Promise<boolean> {
  const words = Object.values(r.s.creatives).map((c) => [c.creative.id,
    c.creative.text, c.creative.search ?? null]);
  const key = `${r.client}/${r.order}/ads-release/${createHash("sha256")
    .update(JSON.stringify(words)).digest("hex").slice(0, 16)}`;
  const [filed, work] = await Promise.all([
    r.e.records.get<{ at: string }>(TEAM_MATTERS, key),
    r.e.records.get<{ of: string; done?: unknown }>(
      "senior-queue-work", key)]);
  if (filed && work?.done && work.of === filed.at) {
    await clearMatter(r.e, key);
    return true;
  }
  const shown = Object.values(r.s.creatives).map((c) => [c.creative.platform,
    c.creative.text.en, c.creative.text.ar,
    ...Object.values(c.creative.search ?? {}).flat()].join(" | "));
  await fileMatter(r.e, key, { client: r.client, order: r.order,
    kind: "ads-release", at: r.at, reasons: ["A regulated business: read "
      + "these ad words. Marking this done releases them.", ...shown] });
  return false;
}

/** The client is asked for the money once, after everything is built
 * paused; only a signed-in approval of the full plan answers. */
async function ask(r: AdsRun): Promise<Go> {
  const p = r.s.plan!;
  if (!r.s.moneyAsked) {
    r.s.moneyAsked = r.at;
    await tell(r, `money/${p.id}`, say.moneyAsk(p.totalAed,
      Math.max(...p.platforms.map((x) => x.dailyAed))));
  }
  await acts(r);
  // a change asked for since the ads were approved holds the start
  return r.s.money && Object.values(r.s.creatives).every((c) =>
    c.status === "approved") ? "next" : "wait";
}

/** The start: after the approval and the payment gate, one platform at
 * a time, each recorded as it starts. */
async function launch(r: AdsRun): Promise<Go> {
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
      idea: marketingToldCut(c.creative.text.en, 120),
      hook: marketingToldCut(
        c.creative.text.en.split(/(?<=[.!?])\s/)[0]!, 120) })));
  if (!there) await tell(r, `launched/${p.id}`, say.launched(p.totalAed));
  r.s.step = "running";
  return "next";
}

const STEPS: [AdsStep, (r: AdsRun) => Promise<Go>][] = [["link", link],
  ["plan", plan], ["creatives", creatives], ["build", build],
  ["money", ask], ["launch", launch]];
const CLIENT: AdsStep[] = ["link", "creatives", "money"];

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
  if (s.step === "running") return { job, slot: "running", state: "done" };
  await syncLaunched(e, client, order, s);
  const r: AdsRun = { e, p, client, order, at, s,
    cfg: { ...cfg, form: cfg.form } };
  const began = s.step;
  const had = { plan: !!s.plan, build: Object.keys(s.built).length > 0 };
  let waiting: AdsStep | "" = "";
  try {
    for (const [name, fn] of STEPS) {
      s.step = name;
      if (await fn(r) === "wait") { waiting = name; break; }
      delete s.held[name]; delete s.failures[name];
      markDone(s, began, name, at, had);
    }
  } catch (x) { return failed(r, x); }
  if (s.step !== began) s.since = at;
  await e.records.put(COLL, key, s);
  return { job, slot: waiting || s.step, state: waiting === "" ? "done"
    : CLIENT.includes(waiting) ? "waiting-client"
      : Object.keys(s.held).length > 0 ? "held" : "waiting-time" };
}

/** An ad account that is not the client's own (WLA-07). */
class StrangerAccount extends Error {
  constructor(readonly platform: AdsPlatform) {
    super(`an account is not the client's: ${platform}`);
  }
}

async function failed(r: AdsRun, x: unknown): Promise<JobRan> {
  const { s } = r, n = (s.failures[s.step] ?? 0) + 1;
  // a stranger's account is told at the first refusal: waiting for the
  // third would leave the client without the one thing they can do
  if (x instanceof StrangerAccount) await tell(r,
    `not-yours/${x.platform}`, say.notYours(x.platform));
  s.failures[s.step] = n;
  s.held[s.step] = [String((x as Error).message).slice(0, 200)];
  if (n === MAX_TRIES) await tell(r, `gave-up/${s.step}`, say.held());
  await r.e.records.put(COLL, `${r.client}/${r.order}`, s);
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
