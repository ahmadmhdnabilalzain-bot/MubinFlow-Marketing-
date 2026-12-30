// Owner's order, task 4: a step that breaks is told to the seat
// declared for it (step-seats.ts), proved by breaking the job.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runJobs, runSlot, type JobEnv } from "../src/jobs";
import { JOBS } from "../src/jobs-table";
import { isReading } from "../src/readings";
import { seatOf } from "../src/step-seats";
import { rig as adsRig } from "./ads-kit";
import { rig as scheduleRig } from "./schedule-kit";

const queue = async (e: JobEnv) => (await e.records.list<{ seat: string;
  status: string; reasons: string[] }>("senior-queue"))
  .map((x) => x.value);

/** A job that fails every time it is tried, run as the clock runs it. */
async function broken(job: string, slot: string, times = [
  "2026-12-23T08:00:00.000Z", "2026-12-23T08:10:00.000Z",
  "2026-12-23T08:20:00.000Z"]) {
  const yes = async () => ({ ok: true, lease: {} });
  const e = { records: memoryRecords(), owner: "o", ports: {},
    settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
    host: { run: {}, ports: { store: { acquireRunLease: yes,
      renewRunLease: yes, releaseRunLease: yes,
      create: async () => ({ ok: true }),
      get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }) } } },
  } as unknown as JobEnv;
  for (const at of times) {
    await runSlot(e, { id: job.split(":")[0], every: "order" } as never,
      "cafe", slot, job, at, "Asia/Dubai", async () => ({ ok: false,
        code: "failed", message: "the maker broke" }));
  }
  return queue(e);
}

describe("a broken step reaches its seat", () => {
  it.each([
    ["website-order:j1", "j1:website-copy", "copywriter"],
    ["website-order:j1", "j1:build-match", "creative-director"],
    ["search-order:s1", "s1:audit-local", "seo-specialist"],
    ["logo-order:l1", "l1:routes", "logo-designer"],
    ["logo-order:l1", "l1:facts", "client-onboarding"],
  ])("%s at %s: %s", async (job, slot, seat) => {
    expect(await broken(job, slot)).toMatchObject([{ seat,
      status: "open" }]);
  });

  it("ads: a broken link reaches onboarding", async () => {
    const r = adsRig();
    r.ports.order.orders = async () => ["o1"];
    await r.pay();
    r.ports.accounts.linked = async () => {
      throw new Error("the accounts cannot be read");
    };
    for (let i = 0; i < 4; i += 1) {
      await r.tick(`2026-12-0${i + 2}T09:00:00.000Z`);
    }
    expect(await queue(r.e)).toContainEqual(expect.objectContaining(
      { seat: "client-onboarding", status: "open" }));
  });

  it("schedule: a broken link reaches onboarding", async () => {
    const r = scheduleRig();
    r.ports.zernio = new Proxy(r.ports.zernio, { get: () => async () => {
      throw new Error("the accounts cannot be read");
    } });
    const yes = async () => ({ ok: true, lease: {} });
    Object.assign(r.e, { ports: { scheduleOrders: r.ports,
      posts: async () => [], platforms: async () => [] } });
    Object.assign(r.e.host.ports.store, { acquireRunLease: yes,
      renewRunLease: yes, releaseRunLease: yes });
    for (let i = 0; i < 4; i += 1) {
      await runJobs(r.e, "demo-bakery", `2026-12-0${i + 2}T09:00:00.000Z`);
    }
    expect(await queue(r.e)).toContainEqual(expect.objectContaining(
      { seat: "client-onboarding", status: "open" }));
  });
});

describe("a broken clock job reaches its declared agent", () => {
  // a reading is never given up: its row opens once a day is missed
  const DAY_LATER = ["2026-12-23T08:00:00.000Z",
    "2026-12-24T09:00:00.000Z"];
  it.each(JOBS.filter((j) => j.agent))("$id", async (j) => {
    const times = isReading(j.id) ? DAY_LATER : undefined;
    expect(await broken(j.id, "2026-12-23", times)).toMatchObject(
      [{ seat: j.agent, status: "open" }]);
  });

  it("a row that throws outright is told too, then cleared", async () => {
    const e = { records: memoryRecords(), owner: "o",
      settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
      ports: { posts: async () => { throw new Error("no posts read"); },
        platforms: async () => [] },
      host: { ports: { store: { list: async () => ({ ok: true,
        records: [] }) } } } } as unknown as JobEnv;
    await runJobs(e, "cafe", "2026-12-23T08:00:00.000Z");
    expect(await queue(e)).toContainEqual(expect.objectContaining(
      { seat: "marketing-analyst", status: "open" }));
    e.ports.posts = async () => [];
    await runJobs(e, "cafe", "2026-12-23T09:00:00.000Z");
    expect((await queue(e)).filter((m) => m.reasons[0]!
      .startsWith("read-post broke"))).toMatchObject(
      [{ status: "cleared" }]);
  });
});

describe("a day row's matter waits for its own good run", () => {
  it("stays open while the row is not due, closes once it ran", async () => {
    let broken = true;
    const kept = memoryRecords();
    const records = { ...kept, get: async (c: string, k: string) => {
      if (broken && k === "cafe/disk-clean") throw new Error("no state");
      return kept.get(c, k);
    } } as typeof kept;
    const yes = async () => ({ ok: true, lease: {} });
    const e = { records, owner: "o",
      settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
      ports: { posts: async () => [], platforms: async () => [],
        cleanDisk: async () => ({ ok: true }) },
      host: { run: {}, ports: { store: { acquireRunLease: yes,
        renewRunLease: yes, releaseRunLease: yes,
        list: async () => ({ ok: true, records: [] }) } } },
    } as unknown as JobEnv;
    const matter = async () => (await records.get<{ status: string }>(
      "senior-queue", "cafe/step/disk-clean"))?.status;
    await runJobs(e, "cafe", "2026-12-23T08:00:00.000Z");
    expect(await matter()).toBe("open");
    broken = false;
    // 02:00 of the client's next day: before the row's hour, not run
    await runJobs(e, "cafe", "2026-12-23T22:00:00.000Z");
    expect(await matter()).toBe("open");
    await runJobs(e, "cafe", "2026-12-24T08:00:00.000Z");
    expect(await matter()).toBe("cleared");
  });
});

describe("the declaration is who really runs the step", () => {
  const code = (rel: string) => readFileSync(new URL(
    `../../../${rel}`, import.meta.url), "utf8");
  it.each([
    ["website", "build-match", "tools/lib/build-match-step.mjs",
      /role: '([a-z-]+)'/],
    ["ads", "creatives", "packages/host-prod/src/ads-maker.ts",
      /role: "([a-z-]+)"/],
    ["logo", "routes", "tools/logo-live-run.mjs",
      /step: 'logo-routes', seat: '([a-z-]+)'/],
  ])("%s %s is the seat of %s", (kind, step, file, at) => {
    expect(seatOf(kind, step)).toBe(at.exec(code(file))?.[1]);
  });
});
