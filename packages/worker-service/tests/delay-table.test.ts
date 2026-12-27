// Forty days on the runner that runs every order's jobs, for each service
// and each way a step can stand: the lines a client gets, with their day.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayFollow } from "../src/delay-lines";
import { runSlot, type JobEnv } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const START = Date.parse("2026-12-23T08:00:00Z"), HOUR = 3_600_000;
const C = "cafe";
/** The order's record as it stands while only the client is waited on. */
const WAITING: Record<string, object> = {
  "website-order": { step: "concept-pick", waiting: { who: "client" } },
  "logo-order": { step: "concept-pick", waiting: { who: "client" } },
  "social-order": { step: "make", answerHours: null, pieces: [{ id: "p1",
    status: "waiting" }] },
  "ads-order": { step: "money", failures: {}, held: {} },
  "search-order": { paid: true, monthly: false, findings: [], done:
    ["brief"] },
  "schedule-order": { step: "link", planned: {}, sent: {} },
};

type Way = "silent maker" | "failing job" | "waiting client" | "healthy"
  | "silent judge";

function rig(kind: string) {
  const records = sending(memoryRecords());
  const yes = async () => ({ ok: true, lease: {} });
  const e = { records, owner: "o", ports: {},
    settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
    host: { ports: { store: { acquireRunLease: yes, renewRunLease: yes,
      releaseRunLease: yes, get: async () => ({ ok: false }),
      create: async () => ({ ok: true }),
      list: async () => ({ ok: true, records: [] }) },
      notify: { put: async () => ({ ok: true }) } } },
  } as unknown as JobEnv;
  const step = `o1:make`;
  const run = (at: string, way: Way) => runSlot(e, { id: kind,
    every: "order" } as never, C, step, `${kind}:o1`, at, "Asia/Dubai",
  async () => (way === "healthy" ? { ok: true }
    : way === "waiting client" || way === "silent judge"
      ? { ok: false, code: "held",
      message: "your answer" }
      : { ok: false, code: "failed", message: way }) as never);
  return { e, records, run };
}

async function forty(kind: string, way: Way) {
  const r = rig(kind);
  if (way === "waiting client") {
    await r.records.put(kind, `${C}/o1`, WAITING[kind]!);
  }
  if (way === "silent judge") {
    await r.records.put(kind, `${C}/o1`, OURS[kind]!);
  }
  const lines: { day: number; text: string }[] = [], seen = new Set<string>();
  for (let h = 0; h <= 40 * 24; h += 1) {
    const at = new Date(START + h * HOUR).toISOString();
    await r.run(at, way);
    await delayFollow(r.e, C, at);
    for (const m of await queuedMessages(r.records, C)) {
      if (m.kind !== "delay" || seen.has(m.key)) continue;
      seen.add(m.key);
      lines.push({ day: Math.floor(h / 24), text: m.en });
    }
  }
  return lines;
}

const SERVICES = Object.keys(WAITING);
const THREE = [/short delay/, /not been able to finish/,
  /holding your/];

/** The order's record while the step waits on us. */
const OURS: Record<string, object> = {
  "website-order": { step: "build-match" },
  "logo-order": { step: "routes" },
  "social-order": { step: "make" },
  "ads-order": { step: "build", failures: {}, held: {} },
  "search-order": { paid: true, monthly: false, findings: [], done:
    ["brief", "readback", "payment"] },
  "schedule-order": { step: "post", planned: {}, sent: {} },
};

describe("forty days of one step, service by service", () => {
  it.each(SERVICES)("%s: held by a silent judge, one line after a day",
    async (kind) => {
      const lines = await forty(kind, "silent judge");
      expect(lines.map((l) => [l.day, THREE[2]!.test(l.text)]))
        .toEqual([[1, true]]);
    }, 60_000);

  it.each(SERVICES)("%s: healthy and waiting say nothing", async (kind) => {
    expect(await forty(kind, "healthy")).toEqual([]);
    expect(await forty(kind, "waiting client")).toEqual([]);
  }, 60_000);

  it.each(SERVICES.flatMap((k) => [[k, "silent maker"],
    [k, "failing job"]] as const))("%s, %s: two lines, a day apart, none twice",
    async (kind, way) => {
      const lines = await forty(kind, way);
      expect(lines.map((l) => THREE.findIndex((p) => p.test(l.text))),
        JSON.stringify(lines)).toEqual([0, 2]);
    }, 60_000);

  // a step of the client's own that fails on our side is ours to tell
  it.each(["link", "creatives", "money"])(
    "ads-order, our failure at %s: one to three lines, none twice",
    async (step) => {
      WAITING["ads-failed"] = { step, failures: { [step]: 3 }, held: {} };
      const r = rig("ads-order");
      await r.records.put("ads-order", `${C}/o1`, WAITING["ads-failed"]);
      const texts = new Map<string, string>();
      for (let h = 0; h <= 40 * 24; h += 1) {
        const at = new Date(START + h * HOUR).toISOString();
        await r.run(at, "failing job");
        await delayFollow(r.e, C, at);
        for (const m of await queuedMessages(r.records, C)) {
          if (m.kind === "delay") texts.set(m.key, m.en);
        }
      }
      delete WAITING["ads-failed"];
      expect(texts.size).toBeGreaterThanOrEqual(1);
      expect(texts.size).toBeLessThanOrEqual(3);
      expect(new Set(texts.values()).size).toBe(texts.size);
    }, 60_000);
});
