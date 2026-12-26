// The row of a paid answer that cannot be used carries the clock: the
// host's own timer pass asks it again, and nobody has to.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { answeredMedia, command, hasFile }
  // @ts-expect-error a tool module without types
  from "../../../tools/lib/paid-answers.mjs";
// @ts-expect-error a tool module without types
import { releaseRow } from "../../../tools/lib/talk-release.mjs";
// @ts-expect-error a tool module without types
import { withOutcome } from "../../../tools/lib/run-outcome.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { runJobs } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts, WebsiteOrderPorts } from "../src/types";

const leased = (store: ReturnType<typeof marketingMemoryStore>) =>
  Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });

describe("a paid answer's row", () => {
  it("is asked again by the host's timer", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "paid-clock-"));
    process.env.MF_JOBS_ROOT = root;
    const file = path.join(root, "internal", "WL-7", "order.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{}");
    let paid = 0;
    const step = () => withUsage({ job: "WL-7", root, step: "picture",
      role: "generation-specialist", service: "website" },
    () => answeredMedia({ prompt: "a shop" }, async () => {
      paid += 1;
      return { ok: true, files: [new Uint8Array(paid > 2 ? [1] : [])] };
    }, hasFile));
    const run = () => withOutcome(file, () => command(async () => {
      await step();
      return { ok: true };
    }), "WL-7");
    await run();
    await run();
    expect(paid).toBe(2);
    const website: WebsiteOrderPorts = { orders: async () => ["w1"],
      state: async () => ({ step: "build" }),
      maySpend: async () => ({ ok: true }),
      release: async (_c, _o, said) => releaseRow(file, "WL-7", said),
      run };
    const store = marketingMemoryStore();
    const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
      owner: "t", host: { run: {}, ports: { store: leased(store),
        notify: { put: async () => ({ ok: true }) } } },
      ports: { platforms: async () => [], posts: async () => [],
        websiteOrders: website } as unknown as JobPorts } as never;
    const tick = (minute: string) =>
      runJobs(env, "cafe", `2026-12-21T08:${minute}:00Z`);
    await tick("00");
    await tick("05");
    expect(paid).toBe(2);
    await tick("11");
    expect(paid).toBe(3);
  });
});
