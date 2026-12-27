// Forty days of an order late on our side, for every kind the order net
// reads, whatever stopped it: one to three lines, none alike.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayFollow } from "../src/delay-lines";
import type { JobEnv } from "../src/jobs";
import { orderNet, ORDER_KINDS } from "../src/order-net";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const START = Date.parse("2026-12-23T08:00:00Z"), HOUR = 3_600_000;
const C = "cafe";
/** Each kind's record, standing at a step of ours. */
const OURS: Record<string, object> = {
  "social-order": { step: "make", pieces: [] },
  "website-order": { step: "build" }, "logo-order": { step: "routes" },
  "ads-order": { step: "build", failures: {}, held: {} },
  "search-order": { paid: true, monthly: false, findings: [],
    done: ["brief", "readback", "payment"] },
  "schedule-order": { step: "post", planned: {}, sent: {} },
};

function rig() {
  const records = sending(memoryRecords());
  const yes = async () => ({ ok: true, lease: {} });
  const e = { records, owner: "o", ports: {}, settings: {},
    host: { run: {}, ports: { store: { acquireRunLease: yes,
      releaseRunLease: yes, get: async () => ({ ok: false,
        code: "not-found" }), create: async () => ({ ok: true }),
      replace: async () => ({ ok: true }),
      list: async () => ({ ok: true, records: [] }) },
    notify: { put: async () => ({ ok: true }) } } } } as never as JobEnv;
  return { e, records };
}

/** The lines of forty days; `change` moves the order at an hour. */
async function forty(kind: string, rec: object,
  change: Record<number, object> = {}) {
  const r = rig(), seen = new Map<string, string>();
  await r.records.put(kind, `${C}/o1`, rec);
  for (let h = 0; h <= 40 * 24; h += 1) {
    const at = new Date(START + h * HOUR).toISOString();
    if (change[h]) await r.records.put(kind, `${C}/o1`, change[h]!);
    await orderNet(r.e, C, at);
    await delayFollow(r.e, C, at);
    for (const m of await queuedMessages(r.records, C)) {
      if (m.kind === "delay") seen.set(m.key, m.en);
    }
  }
  return [...seen.values()];
}

describe("late on our side, every kind of order", () => {
  it("has a case for each kind the net reads", () => {
    expect(Object.keys(OURS).sort()).toEqual(Object.keys(ORDER_KINDS)
      .sort());
  });

  it.each(Object.keys(OURS))("%s: told once, naming it", async (kind) => {
    const lines = await forty(kind, OURS[kind]!);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/holding your (?!marketing)/);
  }, 60_000);

  it("names each kind in its own words", async () => {
    const all = [];
    for (const k of Object.keys(OURS)) all.push(...await forty(k, OURS[k]!));
    expect(new Set(all).size).toBe(all.length);
  }, 120_000);

  it("says one held line a day, and when the order moves again", async () => {
    const piece = (id: string, status: string) => ({ id, status,
      check: "returned", day: id, platform: "instagram" });
    const held = { step: "make", pieces: [piece("p1", "held"),
      piece("p2", "held")] };
    const lines = await forty("social-order", held, { 200: { ...held,
      pieces: [piece("p1", "approved"), piece("p2", "held")] },
    400: { ...held,
      pieces: [piece("p1", "approved"), piece("p2", "approved")] } });
    // one line a day for the order: the second held post adds nothing
    expect(lines.filter((t) => /holding your post for/.test(t)))
      .toHaveLength(1);
    // said once, when nothing of the order is held any more
    expect(lines.filter((t) => /is moving again/.test(t))).toHaveLength(1);
    expect(new Set(lines).size).toBe(lines.length);
  }, 60_000);

  it("tells a paid logo order that no maker takes", async () => {
    const r = rig();
    await r.records.put("logo-order-file", `${C}/o1`, { client: C,
      order: "o1" });
    await r.records.put("logo-events", `${C}/o1`, [{ kind: "intake" },
      { kind: "brief-confirmed" }, { kind: "paid" }]);
    for (let h = 0; h <= 96; h += 1) {
      const at = new Date(START + h * HOUR).toISOString();
      await orderNet(r.e, C, at);
      await delayFollow(r.e, C, at);
    }
    const lines = (await queuedMessages(r.records, C)).map((m) => m.en);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("holding your logo");
  });
});
