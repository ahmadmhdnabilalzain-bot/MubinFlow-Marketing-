// The one road for every start and pause of a paid campaign. For each
// campaign of each order two things are kept: what is WANTED (paused,
// live on an approval, or ended) and what was OBSERVED, read back from
// the platform. `starting` is stored before any call that can spend; a
// campaign counts as live from then until the platform says otherwise.
// `settle` compares the two, corrects them, and where it cannot it
// files a matter and tells the client the truth. Nothing else starts or
// pauses a campaign.
import { randomUUID } from "node:crypto";
import { queueClientMessage } from "./client-messages";
import {
  daysOverWords, mendWords, notRestartedWords, notStartedWords,
} from "./ads-mend-words";
import { clearMatter, fileMatter } from "./team-matter";
import {
  AnswerLost, StartRefused, type AdsBuilt, type AdsMend, type AdsMoneyApproval,
  type AdsPlatform, type AdsPorts, type AdsSeen,
} from "./ads-ports";
import { COLL, gulfDate, type AdsState } from "./ads-core";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";

export const SWITCH = "ads-switch";
/** Holds that end a campaign for good; `crisis` only pauses it. */
export type Hold = "total" | "days" | "next-day" | "cost" | "unreadable"
  | "closed" | "retired" | "crisis" | "manager";
export type Want = "paused" | "live" | "ended";
export type Switch = { client: string; order: string;
  platform: AdsPlatform; built: AdsBuilt;
  holds: Partial<Record<Hold, string>>;
  /** The client's approval the live state rests on. */
  approval?: AdsMoneyApproval;
  observed: AdsSeen;
  /** Stored before a start; cleared when the platform says otherwise. */
  starting?: string;
  /** The first day its dates are good for: not started after it. */
  from?: string;
  /** A start was sent and the platform has not said since whether it
   * runs: neither live nor paused, UNKNOWN. */
  sent?: string;
  /** The platform accepted that start: a later "paused" is not proof. */
  taken?: true;
  /** When it first counted as live. */
  ran?: string;
  /** We asked a pause and have not seen it live since. */
  paused?: string;
  /** Since when it has been paused in the account, and not by us. */
  outside?: string;
  /** Live when our own disconnect paused it: not started, and nothing
   * said, until the account is connected again. */
  unlinked?: string;
  /** One call's intent: kept only while that call has no answer. */
  intent?: { do: "live" | "paused"; id: string };
  refused?: { mend: AdsMend; why: string };
  /** Since when wanted and observed have differed. */
  off?: string };

export const switchKey = (client: string, order: string, id: string) =>
  `${client}/${order}/${id}`;

export function wanted(s: Switch): Want {
  if (Object.keys(s.holds).some((h) => h !== "crisis")) return "ended";
  return s.holds.crisis || !s.approval ? "paused" : "live";
}

export const countsLive = (s: Switch) =>
  s.starting !== undefined || s.observed === "live";

/** It ran and reads ended: its term is run, never started again. */
export const over = (s: Switch) => s.ran !== undefined
  && s.observed === "ended";

/** It ran, we hold no pause on it, and the platform says paused. */
const pausedThere = (s: Switch) => s.ran !== undefined
  && s.paused === undefined && s.observed === "paused";

export async function switches(records: ServiceRecords, client: string,
  order: string): Promise<Switch[]> {
  return (await records.list<Switch>(SWITCH, `${client}/${order}/`))
    .map((x) => x.value);
}

const keep = (e: JobEnv, s: Switch) => e.records.put(SWITCH,
  switchKey(s.client, s.order, s.built.campaignId), s);

/** A campaign built paused gets its record; an old one is kept. */
export async function switchBuilt(e: JobEnv, client: string,
  order: string, built: AdsBuilt): Promise<void> {
  const key = switchKey(client, order, built.campaignId);
  const had = await e.records.get<Switch>(SWITCH, key);
  if (had) {
    // made again for a new plan: what it may spend is that plan's
    if (had.holds.retired) {
      delete had.holds.retired;
      delete had.approval;
      await keep(e, { ...had, built });
    }
    return;
  }
  const made: Switch = { client, order, platform: built.platform, built,
    holds: {}, observed: "paused" };
  // only if none is there: two passes never write over each other
  if (!e.records.change) return keep(e, made);
  await e.records.change<Switch>(SWITCH, key, (held) => held ? undefined
    : made);
}

/** Changes what is wanted of one campaign; `settle` then acts on it. */
export async function want(e: JobEnv, client: string, order: string,
  campaignId: string, change: (s: Switch) => void): Promise<void> {
  const s = await e.records.get<Switch>(SWITCH,
    switchKey(client, order, campaignId));
  if (!s) return;
  change(s);
  await keep(e, s);
}

type Doors = Pick<AdsPorts, "run" | "writers" | "maySpend">;

async function read(p: Doors, s: Switch): Promise<AdsSeen> {
  if (!p.run.status) return "unknown";
  return p.run.status(s.client, s.order, s.platform, s.built.campaignId)
    .catch((): AdsSeen => "unknown");
}

/** A platform may read "paused" for a while after it took a start. */
const LAG_MS = 10 * 60_000;

/** Nothing of it is moved or sent again while this is so. */
export const unsure = (s: Switch) => s.sent !== undefined && !s.ran;

/** A reading that says something replaces what was held. */
function observe(s: Switch, seen: AdsSeen, at: string) {
  if (seen === "unknown") return;
  s.observed = seen;
  if (seen === "live") {
    s.ran ??= at;
    delete s.sent;
    return;
  }
  delete s.starting;
  if (s.sent && !s.taken && Date.parse(at) - Date.parse(s.sent) >= LAG_MS) {
    delete s.sent;
  }
}

/** What is wanted is written by `want`, at any time: another run's
 * hold, a lost approval or our disconnect's mark, set while this one
 * waited on a platform, is taken up and never written over. */
async function caughtUp(e: JobEnv, s: Switch) {
  const now = await e.records.get<Switch>(SWITCH,
    switchKey(s.client, s.order, s.built.campaignId));
  if (!now) return;
  s.holds = now.holds;
  if (now.from !== undefined) s.from = now.from;
  if (now.approval) s.approval = now.approval;
  else delete s.approval;
  if (now.unlinked && s.observed !== "live") s.unlinked = now.unlinked;
}

/** One start or pause, and the reading after it. */
async function call(e: JobEnv, p: Doors, s: Switch,
  to: "live" | "paused", at: string) {
  if (s.intent?.do !== to) s.intent = { do: to, id: randomUUID() };
  await caughtUp(e, s);
  if (to === "live" && wanted(s) !== "live") return;
  if (to === "live" && unsure(s)) return;
  // days already running out: the order moves them first, then starts
  if (to === "live" && !s.ran && s.from !== undefined
    && gulfDate(at) > s.from) return;
  // nothing of ours starts while the client's lower budget is not met
  if (to === "live" && (await e.records.get<AdsState>(COLL,
    `${s.client}/${s.order}`))?.overBudget) return;
  if (to === "live") {
    s.starting ??= at;
    s.sent = at;
  } else s.paused ??= at;
  await keep(e, s);
  let done = false, lost = false;
  try {
    if (to === "live") {
      await p.writers[s.platform]!.start(s.client, s.order, s.built,
        s.approval!, s.intent.id);
      delete s.refused;
      s.taken = true;
    } else {
      await p.run.pause(s.client, s.order, s.platform, s.built.campaignId,
        s.intent.id);
    }
    done = true;
  } catch (x) {
    if (x instanceof StartRefused) {
      // refused before the platform was asked: nothing is starting
      s.refused = { mend: x.mend, why: x.message };
      delete s.starting;
      delete s.sent;
    }
    lost = x instanceof AnswerLost;
  }
  const seen = await read(p, s);
  // a platform with no live read: its own "done" is the answer
  observe(s, seen === "unknown" && done ? to : seen, at);
  await caughtUp(e, s);
  // a new key after a definite answer: the platform remembers the old
  // one, and would answer it with the same failure for a day
  if (seen !== "unknown" || done || !lost) delete s.intent;
}

/** Makes one campaign what is wanted of it, or says that it is not. */
export async function settle(e: JobEnv, p: Doors, client: string,
  order: string, campaignId: string, at: string):
Promise<Switch | undefined> {
  const s = await e.records.get<Switch>(SWITCH,
    switchKey(client, order, campaignId));
  if (!s) return undefined;
  observe(s, await read(p, s), at);
  await caughtUp(e, s);
  let goal = wanted(s);
  if (s.unlinked && goal === "live" && s.observed !== "live") {
    delete s.off;
    await keep(e, s);
    return s;
  }
  if (goal === "live") {
    if (s.observed === "live") {
      delete s.paused;
      delete s.outside;
      delete s.unlinked;
    } else if (pausedThere(s)) s.outside ??= at;
    else if (!over(s)) {
      const may = await p.maySpend(client, order, "launch");
      if (!may.ok || !p.writers[s.platform]) { await keep(e, s); return s; }
      await call(e, p, s, "live", at);
      // a pause asked while the start was on its way is made now
      goal = wanted(s);
      if (goal !== "live" && countsLive(s)) {
        await call(e, p, s, "paused", at);
      }
    }
  } else if (countsLive(s)) await call(e, p, s, "paused", at);
  await said(e, s, goal, at);
  await keep(e, s);
  return s;
}

/** A matter and the truth while the two differ; cleared when not. */
async function said(e: JobEnv, s: Switch, goal: Want, at: string) {
  const key = `${s.client}/${s.order}/ads-${s.platform}/switch-${
    s.built.campaignId}`;
  const ok = goal === "live" ? s.observed === "live" || over(s)
    : !countsLive(s);
  if (ok) {
    delete s.off;
    await clearMatter(e, key);
    return;
  }
  const outside = goal === "live" ? s.outside : undefined;
  const since = outside ?? (s.off ??= at);
  // one that ran was approved: its days passing is said as that
  const words = outside ? notRestartedWords(s.platform)
    : s.ran && s.refused?.mend === "ended" ? daysOverWords(s.platform)
    : s.refused ? mendWords(s.platform, s.refused.mend)
      : notStartedWords(s.platform);
  const why = outside ? "The campaign is paused in the client's own ad "
    + "account and was not started again. Start it only if the client "
    + "asks." : `A campaign should be ${goal} and is ${s.observed}. ${
      s.refused?.why ?? ""}`.trim();
  await fileMatter(e, key, { seat: "ppc-specialist",
    client: s.client, order: s.order,
    kind: "ads-held", at, reasons: [why] });
  // days that passed before anything ran: the machine says it itself,
  // as it plans new ones
  if (s.refused?.mend === "ended" && !s.ran) return;
  // a pause that failed is the team's matter, never the client's
  if (goal !== "live") return;
  const what = outside ? "outside" : goal;
  await queueClientMessage(e, { client: s.client, kind: "stage", at,
    key: `ads/${s.order}/switch/${s.built.campaignId}/${what}/${since}`,
    ...words });
}

/** A disconnect is about to pause this running campaign. */
export async function unlinking(e: JobEnv, client: string, order: string,
  campaignId: string, at: string): Promise<void> {
  await want(e, client, order, campaignId, (s) => { s.unlinked ??= at; });
}

/** Connected again: what our disconnect paused is ours to start, under
 * the same conditions as any start. */
export async function relinked(e: JobEnv, client: string,
  platform: AdsPlatform, at: string): Promise<void> {
  for (const { value: s } of await e.records.list<Switch>(SWITCH,
    `${client}/`)) {
    if (s.platform !== platform || !s.unlinked) continue;
    delete s.unlinked;
    s.paused = at;
    await keep(e, s);
  }
}

/** Every campaign of an order, each on its own. */
export async function settleOrder(e: JobEnv, p: Doors, client: string,
  order: string, at: string): Promise<{ all: Switch[]; failed: boolean }> {
  const all: Switch[] = [];
  let failed = false;
  for (const x of await switches(e.records, client, order)) {
    try {
      const s = await settle(e, p, client, order, x.built.campaignId, at);
      if (s) { all.push(s); failed ||= s.off !== undefined; }
    } catch { failed = true; all.push(x); }
  }
  return { all, failed };
}

/** The order's `launched`, from what the platforms say. A campaign an
 * order held as launched before there was a switch gets one. */
export async function syncLaunched(e: JobEnv, client: string,
  order: string, s: AdsState): Promise<Switch[]> {
  for (const [x, l] of Object.entries(s.launched)) {
    const built = s.built[x as AdsPlatform];
    const key = switchKey(client, order, built?.campaignId ?? "");
    if (!built || await e.records.get(SWITCH, key)) continue;
    await keep(e, { client, order, platform: built.platform, built,
      holds: {}, ...(s.money ? { approval: s.money } : {}),
      observed: "live", starting: l!.at, ran: l!.at });
  }
  const all = await switches(e.records, client, order);
  for (const x of all) {
    if (s.built[x.platform]?.campaignId !== x.built.campaignId) continue;
    const since = x.ran ?? x.starting;
    if (since) s.launched[x.platform] ??= { at: since };
    else delete s.launched[x.platform];
  }
  return all;
}
