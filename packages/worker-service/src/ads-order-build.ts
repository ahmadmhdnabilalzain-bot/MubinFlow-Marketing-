// The ads order's campaigns: each built paused, what only the client
// can mend, days that pass, and a regulated business's release.
import { mendWords } from "./ads-mend-words";
import { clearMatter, fileMatter } from "./team-matter";
import {
  addDays, gulfDate, makePlan, MAX_TRIES, tell, type AdsRun,
} from "./ads-core";
import * as say from "./ads-order-texts";
import { type AdsMend, type AdsPlatform } from "./ads-ports";
import { switchBuilt, want } from "./ads-switch";
import type { AdsCreative } from "./ads-ports";
import type { AdsGo } from "./ads-order-plan";
import { mayGo } from "./ad-law";

/** The platform's ads that may go to it now; the held ones wait alone.
 * With none, the platform is built later, when one clears. */
function adsFor(r: AdsRun, x: AdsPlatform): AdsCreative[] {
  return Object.values(r.s.creatives).filter((c) =>
    c.creative.platform === x && mayGo(r, c)).map((c) => c.creative);
}

function holdPlatform(r: AdsRun, x: AdsPlatform) {
  const bad = Object.entries(r.s.creatives).find(([, c]) =>
    c.creative.platform === x && !mayGo(r, c));
  r.s.held[x] = (bad && r.s.held[bad[0]])
    ?? ["no ad of this platform may go yet"];
}

/** No writer adds an ad to a campaign already built: an ad that clears
 * after its platform was built is said so, never silently dropped. */
async function leftOut(r: AdsRun) {
  if (!r.cfg.regulated) return;
  for (const [id, c] of Object.entries(r.s.creatives)) {
    const x = c.creative.platform;
    if (!r.s.built[x] || !mayGo(r, c) || r.s.carried?.includes(id)) continue;
    r.s.held[id] = ["cleared, but its campaign was already built: it "
      + "goes in the next one built for this platform"];
    await tell(r, `left-out/${r.s.plan!.id}/${id}`, {
      en: "Your number is in. That ad's campaign was already set up, so "
        + "the ad joins the next one we set up on that platform.",
      ar: "وصل الرقم. كانت حملة ذلك الإعلان جاهزة مسبقاً، لذا ينضم "
        + "الإعلان إلى الحملة التالية على تلك المنصة." });
  }
}

/** Every platform's campaign is built paused; a platform with no writer
 * yet, or a refusal (a plan above the account's limit), is a named wait. */
export async function build(r: AdsRun): Promise<AdsGo> {
  let waiting = false;
  for (const pp of r.s.plan!.platforms) {
    if (r.s.built[pp.platform]) continue;
    const ads = adsFor(r, pp.platform);
    if (ads.length === 0) { holdPlatform(r, pp.platform); continue; }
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
        ?.adAccountId ?? "" }, ads);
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
    (r.s.carried ??= []).push(...ads.map((c) => c.id));
    await switchBuilt(r.e, r.client, r.order, b);
  }
  await leftOut(r);
  // with nothing built at all there is nothing to ask money for
  return waiting || Object.keys(r.s.built).length === 0 ? "wait" : "next";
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
