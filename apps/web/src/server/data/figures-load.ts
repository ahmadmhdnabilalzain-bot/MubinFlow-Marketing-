// The records a figures screen reads for one client, by key range or
// list, and nothing else: a platform's days are one range of keys.
import type {
  MarketingAlarm, MarketingDailyReading, MarketingLearningNote,
  MarketingPostJudgement, MarketingPostReading, MarketingTargetRow,
  MarketingTargetStanding,
} from "@payroll/contract";
import type { HostKit } from "../kit";

export type Loaded = {
  rows: MarketingTargetRow[]; startsOn: string;
  days: Map<string, MarketingDailyReading[]>;
  standings: MarketingTargetStanding[];
  marks: MarketingPostReading[]; judgements: MarketingPostJudgement[];
  notes: MarketingLearningNote[]; alarms: MarketingAlarm[];
  titles: Map<string, string>; rivals: string[];
};

const plus = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000)
    .toISOString().slice(0, 10);
export { plus as dayPlus };

/** The rows of the chosen tier of the newest chosen targets. */
async function chosen(k: HostKit, client: string) {
  const l = await k.ports.store.list(client, "targets");
  if (!l.ok) return { rows: [], startsOn: "" };
  const t = l.records.map((r) => r.record).filter((g) => g.chosen)
    .sort((a, b) => a.period < b.period ? 1 : -1)[0];
  const tier = t?.tiers.find((x) => x.tier === t.chosen);
  return { rows: tier?.rows ?? [], startsOn: t?.startsOn ?? "" };
}

async function daysOf(k: HostKit, client: string, platform: string,
  today: string, back: number) {
  const r = await k.ports.store.range(client, "daily-reading", {
    from: `${platform}/${plus(today, -back)}`,
    to: `${platform}/${today}`, limit: 400 });
  return r.ok ? r.records.map((x) => x.record) : [];
}

/** A rival's name and handle, from the study the agency keeps. */
async function rivalsOf(k: HostKit, client: string) {
  const r = await k.ports.store.list(client, "public-account");
  if (!r.ok) return [];
  return r.records.flatMap((x) => [x.record.handle,
    x.record.nameData ?? ""]).filter((n) => n !== "");
}

async function titlesOf(k: HostKit, client: string) {
  const r = await k.ports.store.list(client, "post");
  const m = new Map<string, string>();
  if (r.ok) {
    for (const x of r.records) {
      m.set(x.record.id, String(x.record.words ?? "").slice(0, 70));
    }
  }
  return m;
}

/** Everything one client's figures screens read, `back` days to now. */
export async function loadFigures(k: HostKit, client: string,
  today: string, back: number): Promise<Loaded> {
  const s = k.ports.store;
  const t = await chosen(k, client);
  const platforms = [...new Set(t.rows.map((r) => r.platform))];
  const days = new Map<string, MarketingDailyReading[]>();
  for (const p of platforms) {
    days.set(p, await daysOf(k, client, p, today, back * 2 + 28));
  }
  const list = async <C extends "standing" | "post-reading"
    | "post-judgement" | "learning-note" | "alarm">(c: C) => {
    const r = await s.list(client, c);
    return r.ok ? r.records.map((x) => x.record) : [];
  };
  return { ...t, days, standings: await list("standing"),
    marks: await list("post-reading"),
    judgements: await list("post-judgement"),
    notes: await list("learning-note"), alarms: await list("alarm"),
    titles: await titlesOf(k, client), rivals: await rivalsOf(k, client) };
}
