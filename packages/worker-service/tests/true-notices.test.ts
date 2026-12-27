// A line that promises our own next try is sent only while such a try is on
// the clock. Once none is left the client has one true line, once; a
// person's answer starts no second series. Forty days of a silent writer.
import { describe, expect, it } from "vitest";
import { memoryRecords, SERVICE_DEFAULTS } from "../src";
import { JOBS } from "../src/jobs-table";
import { runSlot, type JobEnv } from "../src/jobs";
import {
  recordClientStep, searchJobs, startSearchOrder,
} from "../src/search-jobs";
import { queuedMessages } from "../src/client-messages";
import { sending } from "./sender-kit";

const START = Date.parse("2026-12-23T08:00:00Z");

describe("the notices of a step that gives up", () => {
  for (const id of ["website-order", "logo-order", "social-order"]) {
    it(`${id}: delay, still trying, with our team, and no more`, async () => {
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
      let tries = 0;
      const sent: string[] = [];
      const turn = async (hours: number) => {
        await runSlot(e, { id, every: "order" } as never, "cafe", "j1:make",
          `${id}:j1`, new Date(START + hours * 3_600_000).toISOString(),
          "Asia/Dubai", async () => {
            tries += 1;
            return { ok: false, code: "failed", message: "silent writer" };
          });
        for (const m of await queuedMessages(records, "cafe")) {
          if (m.kind === "delay" && !sent.includes(m.key)) sent.push(m.key);
        }
      };
      for (let h = 0; h <= 40 * 24; h += 1) await turn(h);
      const k = `delay/${id}:j1/j1:make`;
      expect(sent).toEqual([k, `${k}/still`, `${k}/team`]);
      const before = tries;
      for (const { key, value } of await records.list<{ at: string }>(
        "senior-queue")) {
        await records.put("senior-queue-work", key, { of: value.at,
          done: { at: new Date(START + 961 * 3_600_000).toISOString() } });
      }
      for (let h = 963; h <= 1200; h += 1) await turn(h);
      expect(tries).toBeGreaterThan(before);
      expect(sent).toHaveLength(3);
    });
  }

  it("search order: the same three, over forty days", async () => {
    const records = sending(memoryRecords());
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { searchOrders: { rules: { seat: "account-manager" },
        seen: async () => ({ brief: "b", client: "c", work: "w" }),
        audit: async () => { throw new Error("silent writer"); },
        approve: async () => ({ words: "ok", drop: [] }),
        store: async () => undefined } },
      host: { run: {}, ports: {
        notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          list: async () => ({ ok: true, records: [] }) } } } } as never;
    await startSearchOrder(records, "cafe", "S1", "https://x.example/",
      false, undefined, ["en", "ar"]);
    for (const [step, proof] of [["brief"], ["readback", "yes"],
      ["payment", "evt"]] as const) {
      await recordClientStep(records, "cafe", "S1", step, proof);
    }
    const row = JOBS.find((j) => j.id === "search-order")!;
    const sent: string[] = [];
    for (let h = 0; h <= 40 * 24; h += 1) {
      await searchJobs(e, row, "cafe",
        new Date(START + h * 3_600_000).toISOString());
      for (const m of await queuedMessages(records, "cafe")) {
        if (m.kind === "delay" && !sent.includes(m.key)) sent.push(m.key);
      }
    }
    const k = "delay/search/S1";
    expect(sent).toEqual([k, `${k}/still`, `${k}/team`]);
  }, 120_000);

  it("a day job that fails each day is one matter, not one a day",
    async () => {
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
      const lines = async () => (await queuedMessages(records, "cafe"))
        .filter((m) => m.kind === "delay").length;
      const day = async (d: number, ok: boolean) => {
        const date = new Date(START + d * 86_400_000).toISOString();
        for (let n = 0; n < 8; n += 1) {
          await runSlot(e, { id: "ads-figures", every: "day" } as never,
            "cafe", date.slice(0, 10), "ads-figures",
            new Date(Date.parse(date) + n * 3_600_000).toISOString(),
            "Asia/Dubai", async () => ok ? { ok: true }
              : { ok: false, code: "failed", message: "no answer" });
        }
      };
      for (let d = 0; d < 40; d += 1) await day(d, false);
      expect(await lines()).toBe(1);
      await day(40, true);
      // it really ran, so the promise to say so is kept
      expect(await lines()).toBe(2);
      for (let d = 41; d < 45; d += 1) await day(d, false);
      expect(await lines()).toBe(3);
    });
});

