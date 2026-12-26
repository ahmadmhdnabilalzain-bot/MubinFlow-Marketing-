// A held row in a job folder that holds no order is read by the host's own
// pass, which raises the Account Manager's alarm once (LEDGER 5ef).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, host } from "./kit";

const row = (order: string) => [{ kind: "held", order, matter: "talk-1",
  seat: "copywriter", to: "account-manager",
  why: "Talk talk-1 is held: no answer.", at: "2026-12-26T10:00:00.000Z" }];

const put = (root: string, at: string, rows: unknown) => {
  const file = path.join(root, at);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(rows));
};

async function pass(root: string) {
  const h = await host(await freshDb());
  const step = runnerSteps(h, {}, "runner").find((s) => s.id === "job-rows")!;
  const before = process.env["MF_JOBS_ROOT"];
  process.env["MF_JOBS_ROOT"] = root;
  try {
    await step.run();
    await step.run();
  } finally {
    if (before === undefined) delete process.env["MF_JOBS_ROOT"];
    else process.env["MF_JOBS_ROOT"] = before;
  }
  const got = await h.ports.store.list(CLIENT, "alarm",
    (a) => a.kind === "talk-held");
  await h.close();
  return got.ok ? got.records.map((r) => r.record) : [];
}

describe("held rows of a job folder with no order", () => {
  it("raises one alarm each, for the folder's client", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    put(root, `clients/${CLIENT}/jobs/j1/held.json`, row("J-1"));
    put(root, `clients/${CLIENT}/jobs/j2/people/held.json`, row("J-2"));
    // a folder with an order is the order's own run's to tell
    put(root, `clients/${CLIENT}/jobs/j3/order.json`, {});
    put(root, `clients/${CLIENT}/jobs/j3/held.json`, row("J-3"));
    const alarms = await pass(root);
    expect(alarms.map((a) => a.figures).sort()).toEqual([
      "job J-1: Talk talk-1 is held: no answer.",
      "job J-2: Talk talk-1 is held: no answer."]);
    expect(alarms.every((a) => a.owner === "account-manager")).toBe(true);
  });
});
