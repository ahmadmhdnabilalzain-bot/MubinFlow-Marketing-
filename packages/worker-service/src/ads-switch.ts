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
import { mendWords, notPausedWords, notStartedWords }
  from "./ads-mend-words";
import { clearMatter, fileMatter } from "./team-matter";
import {
  StartRefused, type AdsBuilt, type AdsMend, type AdsMoneyApproval,
  type AdsPlatform, type AdsPorts, type AdsSeen,
} from "./ads-ports";
import type { AdsState } from "./ads-core";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";

export const SWITCH = "ads-switch";
/** Holds that end a campaign for good; `crisis` only pauses it. */
export type Hold = "total" | "days" | "next-day" | "cost" | "unreadable"
  | "closed" | "retired" | "crisis";
export type Want = "paused" | "live" | "ended";
export type Switch = { client: string; order: string;
  platform: AdsPlatform; built: AdsBuilt;
  holds: Partial<Record<Hold, string>>;
  /** The client's approval the live state rests on. */
  approval?: AdsMoneyApproval;
  observed: AdsSeen;
  /** Stored before a start; cleared when the platform says otherwise. */
  starting?: string;
  /** When it first counted as live. */
  ran?: string;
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

/** A reading that says something replaces what was held. */
function observe(s: Switch, seen: AdsSeen, at: string) {
  if (seen === "unknown") return;
  s.observed = seen;
  if (seen === "live") s.ran ??= at;
  else delete s.starting;
}

/** One start or pause, and the reading after it. */
async function call(e: JobEnv, p: Doors, s: Switch,
  to: "live" | "paused", at: string) {
  if (s.intent?.do !== to) s.intent = { do: to, id: randomUUID() };
  if (to === "live") s.starting ??= at;
  await keep(e, s);
  let done = false;
  try {
    if (to === "live") {
      await p.writers[s.platform]!.start(s.client, s.order, s.built,
        s.approval!, s.intent.id);
      delete s.refused;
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
      delete s.intent;
    }
  }
  const seen = await read(p, s);
  // a platform with no live read: its own "done" is the answer
  observe(s, seen === "unknown" && done ? to : seen, at);
  if (seen !== "unknown" || done) delete s.intent;
}

/** Makes one campaign what is wanted of it, or says that it is not. */
export async function settle(e: JobEnv, p: Doors, client: string,
  order: string, campaignId: string, at: string):
Promise<Switch | undefined> {
  const s = await e.records.get<Switch>(SWITCH,
    switchKey(client, order, campaignId));
  if (!s) return undefined;
  observe(s, await read(p, s), at);
  const goal = wanted(s);
  if (goal === "live") {
    if (s.observed !== "live") {
      const may = await p.maySpend(client, order, "launch");
      if (!may.ok || !p.writers[s.platform]) { await keep(e, s); return s; }
      await call(e, p, s, "live", at);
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
  const ok = goal === "live" ? s.observed === "live" : !countsLive(s);
  if (ok) {
    delete s.off;
    await clearMatter(e, key);
    return;
  }
  const since = s.off ??= at;
  const words = s.refused ? mendWords(s.platform, s.refused.mend)
    : goal === "live" ? notStartedWords(s.platform)
      : notPausedWords(s.platform);
  await fileMatter(e, key, { client: s.client, order: s.order,
    kind: "ads-held", at, reasons: [`A campaign should be ${goal} and is ${
      s.observed}. ${s.refused?.why ?? ""}`.trim()] });
  // days that passed before anything ran: the machine says it itself,
  // as it plans new ones
  if (s.refused?.mend === "ended" && !s.ran) return;
  await queueClientMessage(e, { client: s.client, kind: "stage", at,
    key: `ads/${s.order}/switch/${s.built.campaignId}/${goal}/${since}`,
    ...words });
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
