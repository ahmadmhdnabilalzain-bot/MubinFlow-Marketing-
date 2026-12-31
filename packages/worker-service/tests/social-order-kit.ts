// What the social order's fix tests share: the order's doors stood in,
// with hooks to make the senior seat or the mail throw, and a clock.
import { JOBS } from "../src/jobs-table";
import { socialOrderJobs } from "../src/social-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { sending } from "./sender-kit";
import { alarmStore } from "./social-alarm-store";
import type { JobPorts } from "../src/types";
import type {
  ClientAct, SocialFacts, SocialOrderPorts, SocialPiece,
} from "../src/social-order-types";

export const T0 = Date.parse("2026-12-21T08:00:00Z");
const HOUR = 3_600_000;
export const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2026-12-23",
  caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
  files: [`${id}.png`], standIn: false });

export type Hooks = {
  /** Reasons the seat returns for a piece, by call; [] passes it. */
  senior?: (p: SocialPiece, nth: number) => string[];
  /** Throws from the seat on this piece, once. */
  seniorThrowsOn?: string;
  /** Fails the nth message put of the mail queue, once. */
  mailThrowsOn?: number;
};

export function stub(h: Hooks = {}, facts0: Partial<SocialFacts> = {}) {
  const facts: SocialFacts = { briefConfirmed: true, paid: true,
    regulated: false, count: 3, business: "Kestrel Bakery", ...facts0 };
  // the pieces here are posts: the order bought says so (5dj)
  if (facts.count !== undefined) {
    facts.perPeriod ??= { static: facts.count };
  }
  const calls = { make: 0, senior: 0, repair: 0, revise: 0, deliver: 0 };
  const seen: Record<string, number> = {};
  const acts: ClientAct[] = [];
  const settled: string[] = [];
  let threw = h.seniorThrowsOn === undefined;
  const ports: SocialOrderPorts = {
    orders: async () => ["o1"], facts: async () => facts,
    makeSet: async (_c, _o, n) => { calls.make++; return { ok: true,
      pieces: Array.from({ length: n }, (_x, i) => piece(`p${i + 1}`)) }; },
    senior: async (_c, _o, p) => { calls.senior++;
      if (!threw && p.id === h.seniorThrowsOn) {
        threw = true; throw new Error("seat is down"); }
      const n = seen[p.id] = (seen[p.id] ?? 0) + 1;
      const why = (h.senior ?? (() => []))(p, n);
      return why.length ? { ok: false, reasons: why } : { ok: true }; },
    repair: async (_c, _o, p) => { calls.repair++; return p; },
    revise: async (_c, _o, p, req) => { calls.revise++;
      return { ...p, caption: { en: `${p.caption.en} (${req})`,
        ar: p.caption.ar! } }; },
    acts: async () => acts.splice(0),
    settle: async (_c, _o, id) => { settled.push(id); },
    deliver: async () => { calls.deliver++;
      return { ok: true, ref: "zips/c/x.zip", sha256: "a".repeat(64) }; } };
  return { ports, facts, calls, acts, settled, seen };
}

export function rig(s: ReturnType<typeof stub>, h: Hooks = {}) {
  let t = T0, puts = 0;
  const base = memoryRecords();
  const failing = { ...base, put: async (c: string, k: string,
    v: unknown) => {
    if (c === "client-message" && ++puts === h.mailThrowsOn) {
      throw new Error("mail is down"); }
    return base.put(c, k, v); } };
  const rec = sending(failing);
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { socialOrders: s.ports } as JobPorts,
    host: { run: {}, ports: {
      notify: { put: async () => ({ ok: true }) },
      store: alarmStore({
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
  const row = JOBS.find((j) => j.id === "social-order")!;
  return { rec, e,
    tick: () => socialOrderJobs(e, row, "demo-bakery",
      new Date(t).toISOString(), "Asia/Dubai"),
    hours: (n: number) => { t += n * HOUR; },
    now: () => new Date(t).toISOString(),
    msgs: () => queuedMessages(rec, "demo-bakery"),
    keys: async () => (await queuedMessages(rec, "demo-bakery"))
      .map((x) => x.key.replace("social/o1/", "")),
    state: () => rec.get<any>("social-order", "demo-bakery/o1") };
}

export const act = (s: ReturnType<typeof stub>, a: Omit<ClientAct, "id"
  | "at"> & { text?: string }) => s.acts.push({ id: `a${s.acts.length}`,
  at: "", ...a } as ClientAct);
