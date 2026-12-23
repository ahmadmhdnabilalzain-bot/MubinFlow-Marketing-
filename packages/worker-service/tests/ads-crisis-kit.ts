// The rig of the comment watch's tests: a paid order, linked, approved,
// started, with the inbox, the lifts and the baseline as the test says.
import { spikeBaseline, type SpikeBaseline }
  from "@payroll/engine/marketing";
import {
  adsCrisisJobs, CRISIS, recordedNegative, type CrisisLift,
  type CrisisState,
} from "../src/ads-crisis";
import type { AdsInbound, AdsPlatform } from "../src/ads-ports";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const PLAN = `${ORDER}-plan1`;
export const KEY = `${C}/${ORDER}`;
export const BASE = spikeBaseline([4, 5, 6, 5, 4, 6, 5, 5, 4, 6, 5, 5], 0.1);

/** A paid order, linked, approved, built paused and started. */
export async function crisis(extra: object = {}) {
  const r = rig({ form: { ...FORM, platforms: [
    { platform: "meta", adAccount: null },
    { platform: "tiktok", adAccount: null }] } });
  const t = { inbox: [] as AdsInbound[], lifts: [] as CrisisLift[],
    baseline: BASE as SpikeBaseline | undefined, fail: new Set<AdsPlatform>(),
    deaf: false };
  const calls: string[] = [];
  r.ports.run.pause = async (_c, _o, x) => {
    if (t.fail.has(x)) throw new Error("the platform did not answer");
    calls.push(`pause:${x}`);
  };
  r.ports.replies.inbox = async (_c, _o, x, since) => {
    if (t.deaf) throw new Error("the inbox did not answer");
    return t.inbox.filter((m) => m.platform === x && m.at >= since);
  };
  for (const x of ["meta", "tiktok"] as const) {
    r.ports.writers[x]!.start = async () => { calls.push(`start:${x}`); };
  }
  await r.pay();
  r.st.linked = ["meta", "tiktok"].map((x) => own(x as AdsPlatform));
  await r.tick(START);
  for (const x of ["meta", "tiktok"]) r.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: { totalAed: number } }>(
    "ads-order", KEY))!;
  r.act({ kind: "approve-money", plan: PLAN, totalAed: s.plan.totalAed,
    at: at(3) });
  await r.tick(at(4));
  calls.length = 0;
  const deps = { baseline: async () => t.baseline,
    lifts: async () => t.lifts, negative: recordedNegative, ...extra };
  const watch = (when: string) => adsCrisisJobs(r.e, r.ports, deps, C, when);
  const state = () => r.records.get<CrisisState>(CRISIS, KEY);
  const open = async () => (await state())!.alarms.filter((a) =>
    a.clearedAt === undefined);
  return { ...r, t, calls, watch, state, open };
}
export type Crisis = Awaited<ReturnType<typeof crisis>>;

export const say = (id: string, text: string, when: string,
  platform: AdsPlatform = "meta", from = `u${id}`): AdsInbound => ({ id,
  platform, kind: "comment", from, text, at: when });
