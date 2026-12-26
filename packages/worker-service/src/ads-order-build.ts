// The ads order's campaigns: each built paused, what only the client
// can mend, days that pass, and a regulated business's release.
import { createHash } from "node:crypto";
import { mendWords } from "./ads-mend-words";
import { clearMatter, fileMatter, TEAM_MATTERS } from "./team-matter";
import {
  addDays, gulfDate, makePlan, MAX_TRIES, tell, type AdsRun,
} from "./ads-core";
import * as say from "./ads-order-texts";
import { type AdsMend, type AdsPlatform } from "./ads-ports";
import { switchBuilt, want } from "./ads-switch";
import type { AdsGo } from "./ads-order-plan";
import { waitsOn } from "./ads-order-films";

/** Every platform's campaign is built paused; a platform with no writer
 * yet, or a refusal (a plan above the account's limit), is a named wait. */
export async function build(r: AdsRun): Promise<AdsGo> {
  let waiting = false;
  if (r.cfg.regulated && !await released(r)) {
    r.s.held.release = ["waiting for a person to release the words"];
    return "wait";
  }
  delete r.s.held.release;
  for (const pp of r.s.plan!.platforms) {
    if (r.s.built[pp.platform] || waitsOn(r.s, pp.platform)) continue;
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

export const retire = (r: AdsRun, campaignId: string) => want(r.e, r.client,
  r.order, campaignId, (s) => { s.holds.retired ??= r.at; });

/** The days of the plan passed with nothing started: a new plan from
 * tomorrow, the campaigns made again and the sum asked for again. With a
 * platform already running, the team takes it up instead. */
export async function renew(r: AdsRun, x: AdsPlatform) {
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
    ...Object.values(c.creative.search ?? {}).flat()].filter(Boolean)
    .join(" | "));
  await fileMatter(r.e, key, { client: r.client, order: r.order,
    kind: "ads-release", at: r.at, reasons: ["A regulated business: read "
      + "these ad words. Marking this done releases them.", ...shown] });
  return false;
}
