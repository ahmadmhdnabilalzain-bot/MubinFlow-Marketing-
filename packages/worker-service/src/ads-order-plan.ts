// The ads order, first steps: the client's own accounts are linked and
// the plan is made from their own budget.
import { heldBackWords } from "./ads-mend-words";
import { fileMatter } from "./team-matter";
import {
  addDays, gulfDate, makePlan, replanned, tell, type AdsRun,
} from "./ads-core";
import { setBids } from "./ads-bid";
import { confirmCaps } from "./ads-cap-talk";
import * as say from "./ads-order-texts";
import { type AdsPlan, type AdsPlatform, type AdsTotals } from "./ads-ports";
import { want } from "./ads-switch";
import { retire } from "./ads-order-build";

/** `held`: our side waits, not the client. */
export type AdsGo = "next" | "wait" | "held";

/** An ad account that is not the client's own (WLA-07). */
export class StrangerAccount extends Error {
  constructor(readonly platform: AdsPlatform) {
    super(`an account is not the client's: ${platform}`);
  }
}

/** Ad accounts of the client's own; one link for each platform ticked
 * and not yet linked. The month before we start is read once. */
/** Time our check was failing is none of the client's days: the count
 * moves on by exactly that, and the day we asked stays what it was. */
function notOurTime({ s, at }: AdsRun): void {
  if (!s.linkDownAt) return;
  if (s.linkAsked) {
    s.linkAway = (s.linkAway ?? 0) + Date.parse(at)
      - Date.parse(s.linkDownAt);
  }
  delete s.linkDownAt;
}

export async function link(r: AdsRun): Promise<AdsGo> {
  const all = await named("the client's ad accounts are not read",
    r.p.accounts.linked(r.client, r.order)).catch((e: Error) => {
    r.s.linkDownAt ??= r.at;
    throw e;
  });
  notOurTime(r);
  const bad = all.find((a) => !a.owned);
  if (bad) throw new StrangerAccount(bad.platform);
  r.s.linked = all;
  const ticked = r.cfg.form.platforms.map((x) => x.platform);
  const missing = ticked.filter((x) => !all.some((a) => a.platform === x));
  if (missing.length === 0) {
    r.s.baseline ??= await named("the past figures before the start are "
      + "not read", baseline(r, ticked));
    return "next";
  }
  const ask = missing.filter((m) => !r.s.asked.includes(m));
  if (ask.length > 0) {
    const links = await Promise.all(ask.map((m) =>
      r.p.accounts.connectUrl(r.client, r.order, m)));
    r.s.asked.push(...ask);
    r.s.linkAsked = r.at;
    delete r.s.linkAway;
    await tell(r, `link/${ask.join("-")}`, say.linkAccounts(links));
  }
  return "wait";
}

/** A failed read says which one it was. */
const named = <T>(what: string, read: Promise<T>): Promise<T> =>
  read.catch((e: Error) => { throw new Error(`${what}: ${e.message}`); });

async function baseline(r: AdsRun, platforms: AdsPlatform[]) {
  const to = addDays(r.cfg.periodStart, -1);
  const from = addDays(r.cfg.periodStart, -30);
  const out: Partial<Record<AdsPlatform, AdsTotals>> = {};
  r.s.baselineRange = { from, to };
  // YouTube and Google Search on one Google account share what it ran
  // before: it is said once, on Google Search
  const account = (x: AdsPlatform) =>
    r.s.linked.find((l) => l.platform === x)?.adAccountId;
  const shared = platforms.includes("google")
    && account("youtube") === account("google");
  for (const x of platforms) {
    if (x === "youtube" && shared) continue;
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
export async function plan(r: AdsRun): Promise<AdsGo> {
  const no = r.s.planNo ?? 1, start = addDays(gulfDate(r.at), 1);
  const made = makePlan(r.order, r.cfg.form, r.s.linked, start, r.at, no);
  const old = r.s.plan;
  if (!old) {
    await setBids(r, made);
    await confirmCaps(r, made);
    r.s.plan = made; r.s.planNo = no; return "next";
  }
  if (shape(old) === shape(made)) return "next";
  if (Object.keys(r.s.launched).length > 0) {
    await holdBack(r, old, made);
    return "next";
  }
  const next = makePlan(r.order, r.cfg.form, r.s.linked, start, r.at,
    no + 1);
  // before anything of the old plan is put aside
  await setBids(r, next);
  await confirmCaps(r, next);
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
      { seat: "ppc-specialist",
        client: r.client, order: r.order, kind: "ads-held", at: r.at,
        reasons: [words.en] });
  }
  r.s.plan = { ...old, platforms: old.platforms.filter((p) =>
    !off.includes(p)) };
}
