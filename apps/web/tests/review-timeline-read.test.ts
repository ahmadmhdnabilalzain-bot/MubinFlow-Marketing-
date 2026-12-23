// Review of the timeline's reads (LEDGER 4yn): the client's own records
// only, the right order for the job, no other job's work.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileRecords } from "@payroll/marketing-worker-service";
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
  range: async (client: string, c: string,
    q: { from: string; limit: number }) => ({
    ok: true,
    records: rowsOf(client, c)
      .filter((r) => !r["seq"] || `${r["jobNumber"]}/${String(r["seq"])
        .padStart(6, "0")}` >= q.from)
      .slice(0, q.limit).map((record) => ({ record })),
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

describe("a second job", () => {
  const brief = { client: C, envelope: { artifact: "client-brief",
    version: 1, status: "signed-off", date: "2026-12-01",
    clientApproval: { date: "2026-12-01" } } };
  it("shows no brief approval of an earlier job", async () => {
    hoisted.data = { job: [job(1, "website"), job(2, "website")],
      document: [brief] };
    expect(at(await read(), "brief-signed")).toBeUndefined();
  });
  it("leaves the only job its approval", async () => {
    hoisted.data = { job: [job(1, "website")], document: [brief] };
    expect(at(await read(), "brief-signed")).toBe("2026-12-01");
  });
});

describe("a long job history", () => {
  it("is read past the first thousand events", async () => {
    hoisted.data = { job: [job(1, "website")],
      "job-history": Array.from({ length: 1500 }, (_, i) => ({
        client: C, jobNumber: "J1", seq: i + 1, at: day(3),
        kind: "order-file",
        ref: i === 1499 ? "amendment-1" : "other" })) };
    expect(at(await read(), "brief-amended")).toBe(day(3));
  });
});

describe("a combined logo and website order", () => {
  it("shows both halves, each with its own order's steps", async () => {
    const folder = mkdtempSync(path.join(tmpdir(), "web-combo-"));
    vi.stubEnv("MARKETING_SERVICE_FOLDER", folder);
    await fileRecords(path.join(folder, "service")).put("combo-order",
      `${C}/k-1`, { orders: { logo: "o-1", website: "o-2" } });
    hoisted.data = { "signup-order": [
      { ...order("o-1", 1), service: "logo-identity" },
      { ...order("o-2", 2), service: "website" }] };
    const v = await read();
    expect([v.half, v.service]).toEqual(["website", "website"]);
    expect([v.also?.half, v.also?.service]).toEqual(["logo", "logo"]);
    expect(v.also?.entries.map((e) => e.step))
      .toEqual(["paid", "order-placed"]);
    vi.unstubAllEnvs();
  });
});

describe("the motion choice", () => {
  it("is read from the job's order file", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "timeline-order-"));
    mkdirSync(path.join(dir, C));
    writeFileSync(path.join(dir, C, "order.json"), JSON.stringify(
      { jobNumber: "J1", motion: { motion: "animated" } }));
    vi.stubEnv("MARKETING_ORDERS_DIR", dir);
    hoisted.data = { job: [job(1, "website")] };
    const v = await read();
    vi.unstubAllEnvs();
    expect(v.passed).toContain("motion-applies");
  });
});

describe("a combined logo and website order", () => {
  it("never lists the brief approval as still to come", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "combo-"));
    vi.stubEnv("MARKETING_SERVICE_FOLDER", root);
    await fileRecords(path.join(root, "service")).put("combo-order",
      `${C}/o-1`, { orders: { logo: "o-1", website: "o-2" } });
    hoisted.data = {
      job: [job(1, "logo", "o-1"), job(2, "website", "o-2")],
      "signup-order": [order("o-1", 1), order("o-2", 1)],
      document: [{ client: C, envelope: { artifact: "client-brief",
        version: 1, clientApproval: { date: "2026-12-01" } } }],
    };
    const v = await read();
    vi.unstubAllEnvs();
    expect(v.half).toBe("website");
    expect(v.passed).toContain("brief-signed");
  });
});
