// The ads order's campaigns: each built paused, what only the client
// can mend, days that pass, and a regulated business's release.
import { createHash } from "node:crypto";
import { endedTeamWords, mendWords } from "./ads-mend-words";
import { clearMatter, fileMatter, TEAM_MATTERS } from "./team-matter";
import {
  addDays, COLL, gulfDate, makePlan, MAX_TRIES, tell, type AdsRetired,
  type AdsRun,
} from "./ads-core";
import { printOf } from "./ads-mark";
import * as say from "./ads-order-texts";
import { type AdsMend, type AdsPlatform } from "./ads-ports";
import { settle, switchBuilt, want } from "./ads-switch";
import { heard } from "./ads-asks";
import { dropAsks, sent } from "./ads-build-send";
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
  await dropAsks(r);
  for (const pp of r.s.plan!.platforms) {
<<<<<<< HEAD
    const x = pp.platform, want = printOf(r.s, x), place = `build-${x}`;
    const had = r.s.built[x];
    if (had && want !== undefined && had.print !== want
      && !r.s.launched[x]) await stale(r, x, had.campaignId);
    if (r.s.built[x]) continue;
||||||| merged common ancestors
    if (r.s.built[pp.platform]) continue;
=======
    if (r.s.built[pp.platform] || waitsOn(r.s, pp.platform)) continue;
>>>>>>> origin/claude/w-fourth-join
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
    const cut = r.s.building?.[x];
    if (cut !== undefined && cut !== want) await stale(r, x);
    if (want !== undefined) (r.s.building ??= {})[x] = want;
    const a = await sent(r, w, pp);
    if (!a) {
      r.s.held[x] = ["the campaign's build waits for an answer"];
      waiting = true;
      continue;
    }
    if (!a.ok) {
      r.s.held[pp.platform] = [a.why]; waiting = true;
      if (a.retry) delete r.s.building?.[x];
      if (a.mend === "ended") { await renew(r, pp.platform); break; }
      const n = `build-${pp.platform}`;
      const tries = r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      if (a.mend === "unknown") await tellMend(r, x, "unknown");
      else if (!a.retry || tries >= MAX_TRIES) {
        await askToMend(r, pp.platform, a.mend ?? "other", a.why);
      }
      continue;
    }
    const b = a.built;
    if (b.status !== "paused" || b.totalAed > pp.totalAed
      || b.dailyAed > pp.dailyAed) throw new Error(`the ${pp.platform} `
      + "campaign was not built paused within the plan");
    delete r.s.held[pp.platform];
    delete r.s.failures[`build-${pp.platform}`];
    await clearBuild(r, pp.platform);
    delete r.s.building?.[x];
    r.s.built[x] = { ...b, ...(want !== undefined ? { print: want } : {}) };
    await switchBuilt(r.e, r.client, r.order, r.s.built[x]!);
  }
  return waiting ? "wait" : "next";
}

const tellMend = (r: AdsRun, x: AdsPlatform, mend: AdsMend) =>
  tell(r, `mend/${r.s.plan!.id}/${x}/${mend}`, mendWords(x, mend));

const MENDS: AdsMend[] = ["words", "uae", "currency", "timezone",
  "refused", "unknown", "goal", "media", "site", "long", "account",
  "other"];

/** A hold only the client can lift is said to them once, in plain
 * words, and put on the team's queue. */
async function askToMend(r: AdsRun, x: AdsPlatform, mend: AdsMend,
  why = "") {
  await tellMend(r, x, mend);
  await fileMatter(r.e, `${r.client}/${r.order}/ads-${x}/${mend}`,
    { client: r.client, order: r.order, kind: "ads-held", at: r.at,
      reasons: [mendWords(x, mend).en, ...(why ? [why] : [])] });
}

/** The team plans these days anew: said once, with its row. */
async function teamPlans(r: AdsRun, x: AdsPlatform) {
  const words = endedTeamWords(x);
  await tell(r, `mend/${r.s.plan!.id}/${x}/ended-team`, words);
  await fileMatter(r.e, `${r.client}/${r.order}/ads-${x}/ended`,
    { client: r.client, order: r.order, kind: "ads-held", at: r.at,
      reasons: [words.en] });
}

/** A platform that is built has nothing left to mend. */
async function clearBuild(r: AdsRun, x: AdsPlatform) {
  for (const m of MENDS) {
    await clearMatter(r.e, `${r.client}/${r.order}/ads-${x}/${m}`);
  }
}

/** A campaign made with other bytes is never started. It is named for a
 * person to remove (nothing on a platform is deleted here), and the next
 * one is made as a new campaign. No id: the run died before it had one. */
async function stale(r: AdsRun, x: AdsPlatform, id?: string) {
  const n = (r.s.remakes ??= {})[x] = (r.s.remakes[x] ?? 0) + 1;
  delete r.s.built[x];
  delete r.s.building?.[x];
  // other bytes make another campaign: the old one's asking is over
  await heard(r, `build-${x}`);
  if (id === undefined) {
    return staleRow(r, x, n, `A paused ${x} campaign of order ${r.order} `
      + "may have been made that holds an earlier picture or film. It is "
      + "never started. Remove it in the ad account.");
  }
  const old = { platform: x, campaignId: id, plan: r.s.plan!.id,
    replacedBy: r.s.plan!.id, at: r.at, stale: n };
  (r.s.retired ??= []).push(old);
  await retire(r, id);
  await seenStale(r, old);
}

const staleRow = (r: AdsRun, x: AdsPlatform, n: number, why: string) =>
  fileMatter(r.e, `${r.client}/${r.order}/ads-stale/${x}/${n}`, {
    client: r.client, order: r.order, kind: "ads-held", at: r.at,
    reasons: [why] });

/** Asks for the pause and reads the platform's own state into the row. */
async function seenStale(r: AdsRun, old: AdsRetired) {
  await settle(r.e, r.p, r.client, r.order, old.campaignId, r.at);
  const seen = await r.p.run.status?.(r.client, r.order, old.platform,
    old.campaignId).catch(() => "unknown" as const) ?? "unknown";
  if (seen === "paused" || seen === "ended") old.off = true;
  await staleRow(r, old.platform, old.stale!, `The ${old.platform} `
    + `campaign ${old.campaignId} holds an earlier picture or film. It is `
    + `never started. ${old.off ? "It is paused at the platform."
      : seen === "live" ? "It is still RUNNING: its pause is asked for."
        : "Its state cannot be read: check that it is paused."} Remove it `
    + "in the ad account.");
}

/** Each such campaign not yet seen off is asked about again. */
export async function staleStill(r: AdsRun) {
  for (const old of r.s.retired ?? []) {
    if (old.stale !== undefined && !old.off) await seenStale(r, old);
  }
}

export const retire = (r: AdsRun, campaignId: string) => want(r.e, r.client,
  r.order, campaignId, (s) => { s.holds.retired ??= r.at; });

/** The days of the plan passed with nothing started: a new plan from
 * tomorrow, the campaigns made again and the sum asked for again. With a
 * platform already running, the team takes it up instead. */
export async function renew(r: AdsRun, x: AdsPlatform) {
  // another platform runs (this one may only have been tried): nothing
  // here plans anew, so no ask is promised
  if (Object.keys(r.s.launched).some((y) => y !== x)) return teamPlans(r, x);
  if (r.s.launched[x]) return teamPlans(r, x);
  await askToMend(r, x, "ended");
  const old = r.s.plan!, no = (r.s.planNo ?? 1) + 1;
  const next = makePlan(r.order, r.cfg.form, r.s.linked,
    addDays(gulfDate(r.at), 1), r.at, no);
  for (const y of Object.keys(r.s.built) as AdsPlatform[]) {
    (r.s.retired ??= []).push({ platform: y, campaignId:
      r.s.built[y]!.campaignId, plan: old.id, replacedBy: next.id,
    at: r.at });
    await retire(r, r.s.built[y]!.campaignId);
  }
  Object.assign(r.s, { plan: next, planNo: no, built: {}, building: {} });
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
