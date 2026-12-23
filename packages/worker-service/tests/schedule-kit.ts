// What the proofs of the scheduling order share: a fake Zernio, the
// client's accounts, a queue held in memory and the order's ports.
import {
  createZernio, fakeZernio, type CampaignApproval, type CampaignPlan,
  type LinkedAccount,
} from "@payroll/marketing-connect-zernio";
import type { NewUnit } from "@payroll/marketing-queue";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { clientRecords } from "./client-records";
import {
  runPostUnit, scheduleOrderJobs, type ContentPiece, type ScheduleConfig,
  type SchedulePorts,
} from "../src/schedule-order";

export const ACCOUNTS: LinkedAccount[] = [
  { accountId: "ig1", platform: "instagram", username: "bakery",
    profileId: "p1", ads: false },
  { accountId: "ad1", platform: "meta-ads", username: "bakery",
    profileId: "p1", ads: true }];
export const CFG: ScheduleConfig = { profileId: "p1", handles: {},
  platforms: ["instagram"], campaign: true, periodStart: "2026-12-01",
  periodDays: 30,
  silenceHours: 48, agencyAccountIds: ["ours1"] };
export const PLAN: CampaignPlan = { id: "c1", adAccountId: "ad1",
  objective: "engagement", postId: "post-1", dailyAed: 50, days: 4,
startDate: "2026-12-24", sendsTo: "https://bakery.example/menu" };

export const piece = (o: Partial<ContentPiece> = {}): ContentPiece => ({
  id: "s1", platform: "instagram", caption: "Fresh bread today",
  fingerprint: "f1", shownAt: "2026-12-20T08:00:00Z", regulated: false,
  aiMade: false, aiLabelSet: false, approval: undefined,
  media: [{ name: "a.jpg", contentType: "image/jpeg",
    bytes: new Uint8Array(8).fill(1) }], ...o });

export type Rig = ReturnType<typeof rig>;

export function rig(o: { accounts?: LinkedAccount[]; pieces?: ContentPiece[];
  cfg?: Partial<ScheduleConfig>; pay?: boolean;
  approval?: CampaignApproval | undefined } = {}) {
  const fake = fakeZernio(o.accounts ?? ACCOUNTS);
  const cfg = { ...CFG, ...o.cfg };
  const queue: NewUnit[] = [];
  const state = { pieces: o.pieces ?? [piece()], approval: o.approval,
    pay: o.pay ?? true };
  const approvedSilence: string[] = [];
  const ports: SchedulePorts = {
    orders: async () => ["o1"], config: async () => cfg,
    content: async () => state.pieces,
    approveBySilence: async (_c, _o, id, at) => {
      approvedSilence.push(id);
      return { how: "silence", at, fingerprint: state.pieces.find((x) =>
        x.id === id)!.fingerprint };
    },
    zernio: createZernio({ apiKey: "k", http: fake.http,
      wait: async () => {} }),
    connectUrl: async (_c, _o, p) => `https://link.example/${p}`,
    enqueue: async (u) => { if (!queue.some((q) => q.uniqueKey
      === u.uniqueKey)) queue.push(u); },
    proposeCampaign: async () => PLAN,
    campaignApproval: async () => state.approval,
    maySpend: async () => state.pay ? { ok: true }
      : { ok: false, reason: "unpaid" } };
  const records = memoryRecords();
  const notified: unknown[] = [];
  // the client's own records, which the post step judges against
  const { market, seeded, ports: own } = clientRecords((n) =>
    notified.push(n));
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t", ports: {},
    host: { run: {}, ports: own } } as never;
  const tick = (at: string) => scheduleOrderJobs(e, ports, "demo-bakery", at);
  const drain = async (at: string) => {
    const out: string[] = [];
    for (const u of queue.splice(0)) {
      out.push(await runPostUnit(e, ports, "demo-bakery", "o1",
        u.payload as never, at));
    }
    return out;
  };
  return { fake, ports, queue, state, tick, drain, records, e,
    approvedSilence, market, seeded, notified };
}
