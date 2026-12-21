// Review of the timeline's reads (LEDGER 4yn): the client's own records
// only, the right order for the job, no other job's work.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
const hoisted = vi.hoisted(() => ({
  data: {} as Record<string, Record<string, unknown>[]>,
  reads: [] as string[],
}));

const rowsOf = (client: string, c: string) => {
  hoisted.reads.push(`${client}/${c}`);
  return (hoisted.data[c] ?? []).filter((r) => r["client"] === client);
};
const store = {
  list: async (
    client: string,
    c: string,
    keep: (r: Row) => boolean = () => true,
  ) => ({
    ok: true,
    records: rowsOf(client, c)
      .filter(keep)
      .map((record) => ({ record })),
  }),
  get: async (client: string, c: string, key: string) => {
    const record = rowsOf(client, c).find(
      (r) => r["id"] === key || r["number"] === key,
    );
    return record ? { ok: true, record } : { ok: false };
  },
  range: async (client: string, c: string) => ({
    ok: true,
    records: rowsOf(client, c).map((record) => ({ record })),
  }),
};
vi.mock("../src/server/host", () => ({
  kit: async () => ({
    ports: {
      store,
      identity: {
        require: async (s: unknown, client: string) =>
          s === `seat-of-${client}`
            ? { ok: true }
            : { ok: false, code: "forbidden", message: "not yours" },
      },
    },
  }),
}));
vi.mock("../src/server/flags", () => ({ paymentsOn: () => true }));

const { timelineOfClient } = await import("../src/server/data/mine-timeline");

const C = "C-0001";
const seat = { session: `seat-of-${C}`, client: C } as never;
const day = (d: number) => `2026-12-0${d}T09:00:00.000Z`;
const job = (n: number, kind: string, order?: string) => ({
  client: C,
  number: `J${n}`,
  n,
  kind,
  title: "t",
  openedAt: day(n * 2),
  ...(order ? { order } : {}),
});
const order = (id: string, d: number, paid = true) => ({
  client: C,
  id,
  createdAt: day(d),
  ...(paid ? { paidAt: day(d) } : {}),
});
const read = async () => {
  const r = await timelineOfClient(seat, C);
  if (!r.ok) throw new Error(r.code);
  return r.value;
};
const at = (v: Awaited<ReturnType<typeof read>>, step: string) =>
  v.entries.find((e) => e.step === step)?.at;

beforeEach(() => {
  hoisted.data = {};
  hoisted.reads = [];
});

describe("another client's order", () => {
  it("is refused before anything is read", async () => {
    const r = await timelineOfClient(seat, "C-0002");
    expect(r).toMatchObject({ ok: false, code: "forbidden" });
    expect(hoisted.reads).toEqual([]);
  });
});

describe("the order the timeline is of", () => {
  it("is a newer paid order that has no job yet", async () => {
    hoisted.data = {
      job: [job(1, "website", "o-1")],
      "signup-order": [order("o-1", 1), order("o-2", 5)],
    };
    expect(at(await read(), "order-placed")).toBe(day(5));
  });
  it("stays the job's while the newer order is unpaid", async () => {
    hoisted.data = {
      job: [job(1, "website", "o-1")],
      "signup-order": [order("o-1", 1), order("o-2", 5, false)],
    };
    expect(at(await read(), "order-placed")).toBe(day(1));
  });
  it("is never another job's order", async () => {
    hoisted.data = {
      job: [job(1, "website", "o-1"), job(2, "social")],
      "signup-order": [order("o-1", 1)],
    };
    const v = await read();
    expect(at(v, "order-placed")).toBe(day(4));
    expect(at(v, "paid")).toBeUndefined();
  });
});

describe("work of another job", () => {
  const effort = [{ client: C, artifact: "website-build", startedAt: day(7) }];
  it("never starts a build on a job that is no website", async () => {
    hoisted.data = { job: [job(1, "website"), job(2, "social")], effort };
    expect(at(await read(), "build-started")).toBeUndefined();
  });
  it("is not guessed between two website jobs", async () => {
    hoisted.data = { job: [job(1, "website"), job(2, "website")], effort };
    expect(at(await read(), "build-started")).toBeUndefined();
  });
  it("counts for the only website job", async () => {
    hoisted.data = { job: [job(1, "website")], effort };
    expect(at(await read(), "build-started")).toBe(day(7));
  });
});

describe("the hosting answer", () => {
  it("is known from the job's hosting record", async () => {
    hoisted.data = {
      job: [job(1, "website")],
      "job-hosting": [{ client: C, jobNumber: "J1" }],
    };
    expect((await read()).passed).toEqual(["hosting"]);
  });
});

describe("the flow steps the records answer", () => {
  it("counts a filed design", async () => {
    hoisted.data = { job: [job(1, "website")], document: [{ client: C,
      jobNumber: "J1", envelope: { artifact: "website-design",
        version: 1, status: "signed-off" } }] };
    expect((await read()).passed).toEqual(["website-design"]);
  });
  it("reads a static choice from the job's order file", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "timeline-order-"));
    mkdirSync(path.join(dir, C));
    writeFileSync(path.join(dir, C, "order.json"), JSON.stringify(
      { jobNumber: "J1", motion: { motion: "static" } }));
    vi.stubEnv("MARKETING_ORDERS_DIR", dir);
    hoisted.data = { job: [job(1, "website")] };
    const v = await read();
    vi.unstubAllEnvs();
    expect(v).toMatchObject({ passed: ["website-motion-choice"],
      skipped: ["website-motion"] });
  });
});
