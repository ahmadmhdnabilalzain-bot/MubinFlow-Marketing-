// The server's clock asks the seats of a chat talk that waits (no seats
// are handed to it, so the tools' own claude is asked): through the
// real door, with the server's own environment.
import {
  chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync,
  readdirSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { chatTalkStep } from "../src/chat-talk-clock";
import { liveAsk } from "../../../tools/lib/client-flow-commands.mjs";
import { withOrderFile } from "../../../tools/lib/sector-bar-door.mjs";
import { freshDb, host } from "./kit";

vi.mock("../../../tools/lib/gen-loop-config.mjs", async (original) => {
  const real = await original<{ loopConfig: () => object }>();
  return { ...real, loopConfig: () => ({ ...real.loopConfig(),
    reviewHold: { held: false } }) };
});

// the last program, stood in: a review's points, and a confirmer that
// says nothing while `silent` stands
const CLAUDE = (log: string) => `#!/usr/bin/env node
const fs = require("node:fs");
const a = process.argv;
const at = (f) => a[a.indexOf(f) + 1];
const all = (a.includes("--system-prompt-file")
  ? fs.readFileSync(at("--system-prompt-file"), "utf8")
  : at("--system-prompt")) + fs.readFileSync(0, "utf8");
fs.appendFileSync(${JSON.stringify(log)}, "called\\n");
const points = JSON.stringify({ adjustments: [{ what: "shorter",
  where: "all", rule: "support/bar" }], checked: [] });
const silent = fs.existsSync(${JSON.stringify(log)} + ".silent");
const result = all.includes('"adjustments"') ? points
  : all.includes('"settled"') ? (silent ? ""
  : '{"settled":true,"words":"This may go out."}') : "the answer";
console.log(JSON.stringify({ type: "result", result, total_cost_usd: 0.001,
  usage: {}, session_id: "s", modelUsage: { [at("--model")]: {} } }));
`;

const box = mkdtempSync(path.join(tmpdir(), "chat-clock-"));
const jobs = path.join(box, "jobs");
const called = path.join(box, "called.log");
const kept = { ...process.env };
const CLIENT = "walk-client";

beforeAll(() => {
  mkdirSync(path.join(box, "bin"));
  writeFileSync(path.join(box, "bin", "claude"), CLAUDE(called));
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  mkdirSync(path.join(box, "orders", CLIENT), { recursive: true });
  writeFileSync(path.join(box, "orders", CLIENT, "order.json"),
    JSON.stringify({ sector: "restaurant" }));
  for (const k of ["MF_USAGE_SERVICE", "MF_ORDER_FILE", "MF_USAGE_ORDER",
    "MF_USAGE_JOB"]) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: jobs,
    MARKETING_ORDERS_DIR: path.join(box, "orders"),
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

const POINTS = JSON.stringify({ adjustments: [{ what: "shorter",
  where: "all", rule: "support/bar" }], checked: [] });

/** A talk left waiting by a silent confirmer, eleven minutes old. */
async function waiting(service: string) {
  const job = `INT-intake-${CLIENT}`;
  const orderFile = path.join(box, "orders", CLIENT, "order.json");
  writeFileSync(`${called}.silent`, "");
  // the flow's own talking seat, the one writer of such a talk
  const talk = liveAsk(job, service, undefined);
  await withOrderFile(orderFile, () => talk({ seat: "account-manager",
    system: "Answer the client.", task: "a question" }))
    .catch((e: Error) => console.log("MADE", e.message));
  rmSync(`${called}.silent`);
  age(11 * 60_000);
}

/** Every time of the waiting talk moved back by `ms`. */
function age(ms: number) {
  const at = path.join(jobs, "internal", `INT-intake-${CLIENT}`, "talks");
  for (const f of readdirSync(at)) {
    const talks = JSON.parse(readFileSync(path.join(at, f), "utf8"));
    for (const t of talks) {
      if (t.askedAt) t.askedAt = back(t.askedAt, ms);
      for (const x of t.turns) x.at = back(x.at, ms);
      // a wait runs from the seat's last call (talk-calls.ts, (c))
      for (const c of t.calls ?? []) c.at = back(c.at, ms);
    }
    writeFileSync(path.join(at, f), JSON.stringify(talks));
  }
}
const back = (at: string, ms: number) =>
  new Date(Date.parse(at) - ms).toISOString();

const asked = () => existsSync(called)
  ? readFileSync(called, "utf8").trim().split("\n").length : 0;

describe("the server's chat-talk clock", () => {
  it("files one row where its own call is refused", async () => {
    rmSync(jobs, { recursive: true, force: true });
    await waiting("website");
    const h = await host(await freshDb());
    const file = path.join(box, "orders", CLIENT, "order.json");
    const had = readFileSync(file, "utf8");
    rmSync(file);
    const step = chatTalkStep(h, process.env, undefined,
      async () => [CLIENT]);
    await step.run().catch(() => undefined);
    await step.run().catch(() => undefined);
    writeFileSync(file, had);
    const rows = await h.ports.store.list(CLIENT, "alarm");
    expect(rows.ok && rows.records.map((r) => r.record.figures))
      .toEqual([expect.stringContaining("is held")]);
    await h.close();
  }, 200_000);
  it("files one row where the seat stays silent", async () => {
    rmSync(jobs, { recursive: true, force: true });
    await waiting("organic-social");
    writeFileSync(`${called}.silent`, "");
    const h = await host(await freshDb());
    const step = chatTalkStep(h, process.env, undefined,
      async () => [CLIENT]);
    for (let day = 0; day < 8; day++) {
      await step.run().catch(() => undefined);
      age(24 * 3_600_000);
    }
    rmSync(`${called}.silent`);
    const rows = await h.ports.store.list(CLIENT, "alarm");
    expect(rows.ok && rows.records.length).toBe(1);
    await h.close();
  }, 200_000);
  for (const service of ["organic-social", "website"]) {
    it(`reaches its seat for a ${service} talk`, async () => {
      rmSync(jobs, { recursive: true, force: true });
      await waiting(service);
      const h = await host(await freshDb());
      const before = asked();
      const step = chatTalkStep(h, process.env, undefined,
        async () => [CLIENT]);
      // the stand-in answers no sector point: the reach is what counts
      await step.run().catch(() => undefined);
      expect(asked()).toBeGreaterThan(before);
      await h.close();
    }, 200_000);
  }
});
