// The start of an ads order's campaigns, on the client's approval. A
// start that keeps failing is made at most `MARKETING_TALK_ASKS` times;
// then the team's matter is its row, and each matter marked done buys one
// more try (LEDGER 4un, 5di).
import { MARKETING_TALK_ASKS } from "@payroll/contract";
import { fileHandOver } from "./client-memory";
import { fullDays } from "./ads-dates";
import {
  COLL, gulfDate, tell, type AdsRun, type AdsState,
} from "./ads-core";
import { waitsOn } from "./ads-order-films";
import * as say from "./ads-order-texts";
import type { AdsBuilt, AdsPlatform } from "./ads-ports";
import type { AdsGo } from "./ads-order-plan";
import { renew } from "./ads-order-build";
import {
  countsLive, over, settle, SWITCH, switchBuilt, switchKey, unsure,
  wanted, want, type Switch,
} from "./ads-switch";
import {
  clearMatter, fileMatter, freed, spendMark,
} from "./team-matter";

const stuck = (r: AdsRun) => `${r.client}/${r.order}/ads-launch`;

/** One more try for a matter marked done; false while none is. */
async function bought(r: AdsRun, key: string) {
  if (!await freed(r.e, key)) return false;
  await spendMark(r.e, key, r.at);
  return true;
}

/** A start that failed before any platform was asked has its own matter
 * after the last try, and waits for it. */
async function mayLaunch(r: AdsRun) {
  if ((r.s.failures["launch"] ?? 0) < MARKETING_TALK_ASKS) return true;
  if (await bought(r, stuck(r))) return true;
  await fileStuck(r);
  return false;
}

export async function fileStuck(r: AdsRun) {
  const held = r.s.held["launch"]?.[0] ?? "";
  await fileMatter(r.e, stuck(r), { seat: "ppc-specialist",
    client: r.client, order: r.order,
    kind: "ads-held", at: r.at, reasons: [`The approved ads cannot be `
      + `started: ${held}. Mark this done for one more try.`] });
}

/** After the last try, a platform is started again only for its matter. */
async function mayStart(r: AdsRun, built: AdsBuilt) {
  const tried = r.s.asks?.[`start-${built.platform}`]?.n ?? 0;
  return tried < MARKETING_TALK_ASKS || bought(r, `${r.client}/${r.order}`
    + `/ads-${built.platform}/switch-${built.campaignId}`);
}

/** Live, or UNKNOWN: a start was sent and nothing definite has been
 * said since. Its days are not moved then. */
async function mayBeRunning(r: AdsRun, built: AdsBuilt) {
  const s = await r.e.records.get<Switch>(SWITCH,
    switchKey(r.client, r.order, built.campaignId));
  if (s?.ran !== undefined) return true;
  const read = await r.p.run.status?.(r.client, r.order, built.platform,
    built.campaignId).catch(() => "unknown") ?? "unknown";
  // "paused" after a start the platform accepted proves nothing
  return read === "live" || (s !== undefined && unsure(s)
    && (s.taken === true || read !== "paused" && read !== "ended"));
}

/** Unknown for a day: one row for a person. Marked done, it says the
 * campaign is not running, and it is started with its full days. */
async function askUnknown(r: AdsRun, built: AdsBuilt,
  s: Switch | undefined) {
  const x = built.platform, id = built.campaignId;
  const key = `${r.client}/${r.order}/ads-${x}/unknown-${id}`;
  if (!s || !unsure(s)) return clearMatter(r.e, key);
  if (await bought(r, key)) {
    await want(r.e, r.client, r.order, id, (w) => {
      delete w.sent;
      delete w.taken;
    });
    return;
  }
  if (Date.parse(r.at) - Date.parse(s.sent!) < 864e5) return;
  await fileMatter(r.e, key, { seat: "ppc-specialist",
    client: r.client, order: r.order,
    kind: "ads-held", at: r.at, reasons: [`A start of the ${x} campaign ${
      id} was sent at ${s.sent!.slice(0, 16)} and the platform does not say `
      + "whether it runs. Look it up in the ad account. Mark this done only "
      + "if it is NOT running."] });
}

/** Counts a start that failed with nothing anyone else is asked to mend. */
function startTried(r: AdsRun, x: AdsPlatform, s: Switch | undefined) {
  const place = `start-${x}`;
  if (!s || s.observed === "live") {
    delete r.s.asks?.[place];
    return;
  }
  // no call was made now: nothing to count
  if (s.sent !== r.at) return;
  if (wanted(s) !== "live" || s.refused || s.outside || s.unlinked
    || over(s) || r.s.overBudget) return;
  ((r.s.asks ??= {})[place] ??= { n: 0, go: 0 }).n += 1;
}

/** The start: after the approval and the payment gate, one platform at
 * a time, each recorded as it starts. */
export async function launch(r: AdsRun): Promise<AdsGo> {
  if (r.s.clientStop) {
    r.s.held.launch = ["paused on the client's word"];
    return "held";
  }
  if (!await mayLaunch(r)) return "held";
  const p = r.s.plan!, m = r.s.money!;
  if (m.plan !== p.id || m.totalAed !== p.totalAed
    || m.how !== "client-signed-in") {
    throw new Error("no approval of this plan");
  }
  const ok = await r.p.maySpend(r.client, r.order, "launch");
  if (!ok.ok) {
    await tell(r, "pay", say.payFirst());
    // the order was paid for: a refusal here is ours to look at
    await fileMatter(r.e, stuck(r), { seat: "ppc-specialist",
      client: r.client, order: r.order,
      kind: "ads-held", at: r.at, reasons: ["The approved ads are not "
        + `started: the spend gate says no (${ok.reason}).`] });
    return "wait";
  }
  // what the start rests on is stored before anything that can spend
  await r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);
  let all = true, there = false;
  const behind = [...r.s.late ?? []];
  for (const pp of p.platforms) {
    if (waitsOn(r.s, pp.platform)) {
      if (!r.s.late?.includes(pp.platform)) (r.s.late ??= [])
        .push(pp.platform);
      continue;
    }
    // catching up: what already runs is left as it is
    if (r.s.late?.length && r.s.launched[pp.platform]
      && !r.s.late.includes(pp.platform)) continue;
    const caught = () => {
      if (r.s.late) r.s.late = r.s.late.filter((x) => x !== pp.platform);
    };
    const built = r.s.built[pp.platform]!;
    // "launched" may only mean a start was tried: the platform's own
    // answer says whether the days are already running
    if (!await mayBeRunning(r, built) && !await fullDays(r, pp, built)) {
      all = false;
      r.s.held[pp.platform] = ["its days are not moved yet"];
      continue;
    }
    // one that may be running (no live read) is not asked for ever
    if (!await mayStart(r, built)) {
      all = false;
      r.s.held[pp.platform] = ["it waits for the team's matter"];
      continue;
    }
    await switchBuilt(r.e, r.client, r.order, built);
    await want(r.e, r.client, r.order, built.campaignId,
      (s) => {
        s.approval = m;
        s.from = r.s.starts?.[pp.platform] ?? r.s.builtFor?.start
          ?? p.startDate;
      });
    const s = await settle(r.e, r.p, r.client, r.order, built.campaignId,
      r.at);
    if (s && (s.ran || countsLive(s))) {
      r.s.launched[pp.platform] ??= { at: s.ran ?? r.at };
    }
    // paused in the account, or its days run: the switch has said so
    if (s?.outside || (s && over(s))) {
      there = true; caught(); continue;
    }
    startTried(r, pp.platform, s);
    await askUnknown(r, built, s);
    if (s?.observed === "live") { caught(); continue; }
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
  if (!there) await sayStarted(r, p, behind);
  await clearMatter(r.e, stuck(r));
  r.s.step = "running";
  return "next";
}

/** What the client hears at the start: the ads that started, naming
 * one still being checked; that one's own start has its own mail. */
async function sayStarted(r: AdsRun, p: NonNullable<AdsState["plan"]>,
  behind: readonly AdsPlatform[]) {
  const late = r.s.late ?? [];
  for (const x of behind.filter((b) => !late.includes(b))) {
    await tell(r, `launched-late/${p.id}/${x}`,
      say.launchedLate(x, p.totalAed));
  }
  await tell(r, `launched/${p.id}`, late.length
    ? say.launchedRest(p.totalAed, late) : say.launched(p.totalAed));
}

/** The ad's words as memory keeps them: the English, else the Arabic
 * when the client chose Arabic alone (5bf). */
const wordsKept = (t: { en: string; ar: string }) => t.en || t.ar;
