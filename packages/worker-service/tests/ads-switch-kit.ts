// Stand-ins that behave like the platforms: a campaign has a state of
// its own, a repeated key is answered from memory and nothing is done, a
// start can be applied and then throw, a start can be refused on one
// platform only, and the process can die between any two steps.
import { StartRefused } from "../src";
import { adsCloseJobs } from "../src/ads-close";
import { adsRunJobs } from "../src/ads-run";
import { countsLive, SWITCH, type Switch } from "../src/ads-switch";
import type { AdsPlatform } from "../src/ads-ports";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

export type Faults = { applyThenThrow?: AdsPlatform; refuse?: AdsPlatform;
  pauseFails?: AdsPlatform };

export function world(platforms: AdsPlatform[], f: Faults = {}) {
  const r = rig({ form: { ...FORM, platforms: platforms.map((p) =>
    ({ platform: p, adAccount: null })) }, writes: platforms });
  const state = new Map<string, "paused" | "live" | "ended">();
  const spent = new Map<string, number>(), daily = new Map<string, number>();
  const keys = new Set<string>();
  // the killer: the nth step throws, and every step after it, until the
  // process is "restarted"
  const kill = { at: 0, steps: 0, dead: false };
  const step = () => {
    kill.steps += 1;
    if (kill.steps === kill.at) kill.dead = true;
    if (kill.dead) throw new Error("the process died");
  };
  const records = r.records as unknown as Record<string,
    (...a: unknown[]) => Promise<unknown>>;
  for (const name of ["put", "get", "list"]) {
    const real = records[name]!.bind(records);
    records[name] = async (...a) => { step(); return real(...a); };
  }
  for (const x of platforms) {
    const w = r.ports.writers[x]!;
    const build = w.build;
    w.build = async (...a) => {
      step();
      const made = await build(...a);
      if (made.ok) {
        daily.set(made.built.campaignId, made.built.dailyAed);
        if (!state.has(made.built.campaignId)) {
          state.set(made.built.campaignId, "paused");
        }
      }
      step();
      return made;
    };
    w.start = async (_c, _o, built, _a, intent) => {
      step();
      if (f.refuse === x) throw new StartRefused("ended", "days passed");
      const key = `active:${built.campaignId}:${intent}`;
      if (!keys.has(key)) state.set(built.campaignId, "live");
      keys.add(key);
      if (f.applyThenThrow === x) throw new Error("the answer was lost");
      step();
    };
  }
  r.ports.run = {
    spend: async (_c, _o, _x, id, day) => { step(); return {
      spentAed: spent.get(`${id}/${day}`) ?? 0, results: 0 }; },
    pause: async (_c, _o, x, id, intent) => {
      step();
      if (f.pauseFails === x) throw new Error("no answer");
      const key = `paused:${id}:${intent}`;
      if (!keys.has(key)) state.set(id, "paused");
      keys.add(key);
      step();
    },
    status: async (_c, _o, _x, id) => { step();
      return state.get(id) ?? "unknown"; },
    totals: async () => ({ spendAed: 0, clicks: 0, results: 0 }) };
  const restart = () => { kill.dead = false; kill.at = 0; };
  /** One pass of every job; a death ends it where it was. */
  const pass = async (when: string) => {
    for (const job of [() => r.tick(when),
      () => adsRunJobs(r.e, r.ports, C, when, true),
      () => adsCloseJobs(r.e, r.ports, C, when)]) {
      await job().catch(() => undefined);
    }
  };
  const switchList = async () => (await r.records.list<Switch>(SWITCH))
    .map((x) => x.value);
  /** THE RULE: what spends at the platform is held as counting live. */
  const rule = async () => {
    const held = await switchList();
    for (const [id, s] of state) {
      if (s !== "live") continue;
      const sw = held.find((h) => h.built.campaignId === id);
      if (!sw || !countsLive(sw)) return `${id} is live and not counted`;
    }
    return "kept";
  };
  return { ...r, state, spent, daily, kill, restart, pass, rule,
    switchList };
}

export type World = ReturnType<typeof world>;

/** Paid, linked, creatives and money approved; nothing launched yet. */
export async function approved(w: World, platforms: AdsPlatform[]) {
  w.st.linked = platforms.map(own);
  await w.pay();
  await w.tick(START);
  for (const x of platforms) w.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await w.tick(at(1));
  const s = (await w.records.get<{ plan: { id: string; totalAed: number } }>(
    "ads-order", `${C}/${ORDER}`))!;
  w.act({ kind: "approve-money", plan: s.plan.id, at: at(3),
    totalAed: s.plan.totalAed });
  return s.plan.totalAed;
}
