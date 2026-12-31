// 200 seeded sequences of what can happen to work on the queue. After
// each step a row is open if and only if its work is stopped and not
// done, it names one of the agents, and no other work's end touched it.
// The queue's own claim, retries, lease loss and tellers run; only what
// each handler answers is drawn.
import {
  claim, stopped, workRound, type Handler, type Outcome, type Unit,
} from "@payroll/marketing-queue";
import { describe, expect, it } from "vitest";
import { MarketingAgentId } from "@payroll/contract";
import { pgRecords } from "../src/kv";
import { unitRan, unitStopped } from "../src/stopped";
import { rowNameOf, WORK } from "../src/work-names";
import { doorsHost, type H, type Row } from "./doors-kit";
import type { Hand } from "./kit";

type Work = { kind: string; payload: (n: number) => unknown };

// two jobs share the piece id and the key; a job has two profiles
const act = (jobNumber: string, profile: string) => () => ({
  job: { piece: "reel-1", act: "export", engine: "blender", key: "key-1" },
  run: { task: { period: "2026-12", jobNumber } },
  input: { piece: "reel-1", timeline: "c/other/aaaa.json", profile } });
const sent = (order: string, piece: string, accountId = "a1") => () =>
  ({ order, piece, platform: "instagram", accountId });
const day = (platform: string) => (n: number) => ({ platform,
  day: `2026-12-${String(1 + (n % 28)).padStart(2, "0")}` });
const fixed = (v: unknown) => () => v;
const W = (kind: string, ...of: ((n: number) => unknown)[]): Work[] =>
  of.map((payload) => ({ kind, payload }));
const task = (id: string) => fixed({ task: { id, agent: "copywriter" } });
const paid = (s: string) => fixed({ body: `{"session":"${s}"}`,
  signature: "s" });

const WORKS: Work[] = [
  ...W("agent-run", task("t-1"), task("t-2")),
  ...W("due-action", fixed(null)),
  ...W("daily-read", day("instagram"), day("tiktok")),
  ...W("post-read", fixed({ post: "p-1", mark: "24h" }),
    fixed({ post: "p-1", mark: "72h" })),
  ...W("alarm-pass", fixed(null)),
  ...W("alert-pass", fixed(null)),
  ...W("grant-renewal", fixed({ platform: "x" }),
    fixed({ platform: "meta" })),
  ...W("payment-callback", paid("cs_1"), paid("cs_2")),
  ...W("website-order-start", fixed({ order: "O-1" }),
    fixed({ order: "O-2" })),
  ...W("profile-study", fixed({ order: "O-1" }), fixed({ order: "O-2" })),
  ...W("finish-act", act("MF-1", "instagram.reel"),
    act("MF-2", "instagram.reel"), act("MF-1", "tiktok.video")),
  ...W("social-post", sent("O-1", "p-1"), sent("O-1", "p-2"),
    sent("O-2", "p-1"), sent("O-1", "p-1", "a2")),
];

const ENDS = ["fail", "out-of-tries", "not-done", "done", "lost-worker",
  "held-lease"] as const;
type End = (typeof ENDS)[number];

const seeded = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};

const answers: Record<Exclude<End, "lost-worker" | "held-lease">,
  Outcome> = {
  fail: { ok: false, retryable: true, cause: "away" },
  "out-of-tries": { ok: false, retryable: false, cause: "refused" },
  "not-done": { ok: true, done: false, why: "off" },
  done: { ok: true, done: true },
};

/** A queue over the host's database, its handlers answering `next`. */
function worker(h: H, next: { answer: Outcome }) {
  const handler: Handler = { plan: () => ({ needs: [],
    costCeilingMicros: 0 }), run: async () => next.answer };
  // made anew for each use: nothing is kept in memory over a restart
  return (id: string) => ({ db: h.db, now: h.time.ms, id, slots: 1,
    settings: h.queue.settings, onStopped: unitStopped(h),
    handlers: Object.fromEntries(Object.keys(WORK).map((k) =>
      [k, handler])),
    onDone: (kind: string, client: string, how: string, u: Unit) => {
      ran.push(Promise.resolve(unitRan(h)(kind, client, how as never, u)));
    } });
}
const ran: Promise<unknown>[] = [];

/** Only the unit of this step may be claimed. */
const only = async (h: H, id: string) => {
  await h.db.query("update queue_units set not_before_ms = 9e15 where "
    + "state = 'queued' and id <> $1", [id]);
  await h.db.query("update queue_units set not_before_ms = 0 where "
    + "state = 'queued' and id = $1", [id]);
};

const stateOf = async (h: H, id: string) => String((await h.db.query(
  "select state from queue_units where id = $1", [id])).rows[0]!.state);

async function rowsOf(h: H, client: string) {
  const all = await pgRecords(h.db, h.time.iso).list<Row>("senior-queue",
    `${client}/stopped/`);
  return new Map(all.map((r) => [r.key.split("/stopped/")[1]!, r.value]));
}

type Seen = Record<string, number>;

async function sequence(h: H, seed: number, seen: Seen) {
  const rnd = seeded(seed), client = `c-${seed}`;
  const next = { answer: answers.done };
  const make = worker(h, next);
  // a few works a sequence, so that each is met again and again
  const mine = Array.from({ length: 4 },
    () => WORKS[Math.floor(rnd() * WORKS.length)]!);
  const pending = new Map<Work, string>(), open = new Set<string>();
  for (let step = 0; step < 12; step++) {
    const w = mine[Math.floor(rnd() * mine.length)]!;
    const end = ENDS[Math.floor(rnd() * ENDS.length)]!;
    let id = pending.get(w);
    if (id === undefined) {
      // another day, a new key: the same work
      const { unit } = await h.queue.enqueue({ client, kind: w.kind,
        key: `${seed}:${step}`, payload: w.payload(step) });
      id = unit.id;
      pending.set(w, id);
    }
    const name = rowNameOf({ kind: w.kind, payload: w.payload(step) });
    const before = await rowsOf(h, client);
    await only(h, id);
    if (end === "held-lease" || end === "lost-worker") {
      expect(await claim(h.db, h.time.ms, "dead", 1, h.queue.settings))
        .toHaveLength(1);
      // a live holder: a second worker finds nothing to take
      if (end === "held-lease") {
        expect(await workRound(make("other"))).toBe(0);
      }
      (h.time.ms as Hand).set(h.time.ms() + h.queue.settings.leaseMs + 1);
      // the next worker, after a restart, takes back what lapsed
      const o = make(`after-${step}`);
      await claim(h.db, h.time.ms, o.id, 0, o.settings,
        (u) => stopped(o, u, "lease-lost"));
    } else {
      next.answer = answers[end];
      expect(await workRound(make(`w-${step}`))).toBe(1);
    }
    await Promise.all(ran.splice(0));
    const state = await stateOf(h, id);
    if (state === "failed") open.add(name);
    else if (state === "done" && end === "done") open.delete(name);
    if (state !== "queued") pending.delete(w);
    seen[`${end}>${state}`] = (seen[`${end}>${state}`] ?? 0) + 1;
    const after = await rowsOf(h, client);
    const why = `seed ${seed} step ${step} ${w.kind} ${end} ${state}`;
    expect([...after].filter(([, r]) => r.status === "open")
      .map(([k]) => k).sort(), why).toEqual([...open].sort());
    for (const [k, r] of after) {
      expect(ROSTER.has(r.seat), `${why}: ${k} ${r.seat}`).toBe(true);
      if (k !== name) expect(r, `${why}: ${k}`).toEqual(before.get(k));
    }
  }
}

const ROSTER = new Set<string>(MarketingAgentId.options);

describe("rows and work, over 200 seeded sequences", () => {
  it("is open exactly while the work is stopped and not done",
    async () => {
      const h = await doorsHost();
      const seen: Seen = {};
      const kinds = new Set(WORKS.map((w) => w.kind));
      expect([...kinds].sort()).toEqual(Object.keys(WORK).sort());
      // no two works may share a row
      expect(new Set(WORKS.map((w) => rowNameOf({ kind: w.kind,
        payload: w.payload(1) }))).size).toBe(WORKS.length);
      for (let seed = 1; seed <= 200; seed++) await sequence(h, seed, seen);
      process.stdout.write(`[property] ${JSON.stringify(seen)}\n`);
      for (const k of ["fail>queued", "fail>failed", "out-of-tries>failed",
        "not-done>done", "done>done", "lost-worker>queued",
        "lost-worker>failed", "held-lease>queued"]) {
        expect(seen[k], k).toBeGreaterThan(0);
      }
    }, 1_200_000);
});
