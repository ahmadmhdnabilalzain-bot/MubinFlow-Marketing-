// Owner's order, task 4: a held row reaches its agent by both roads,
// proved by run: an order's row by its run (holdRun), a list with no
// order by the clock's job-rows step. One constant says whom.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { holdRun } from "../../worker-service/src/order-held";
import { fileHeld } from "../../../tools/lib/held-file.mjs";
import { orderRows } from "../../../tools/lib/held-rows.mjs";
import { heldRow } from "../../../tools/lib/held-row.mjs";
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, host } from "./kit";

const row = (order: string) => ({ order, matter: "talk-1",
  seat: "copywriter", why: "the maker gave no answer" });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "held-"));
type H = Awaited<ReturnType<typeof host>>;
const owners = async (h: H) => {
  const got = await h.ports.store.list(CLIENT, "alarm",
    (a) => a.kind === "talk-held");
  return got.ok ? got.records.map((r) => (r.record as { owner: string })
    .owner) : [];
};

describe("a held row reaches its agent", () => {
  it("an order's row, by its run", async () => {
    const h = await host(await freshDb());
    const dir = tmp(), order = path.join(dir, "order.json");
    fs.writeFileSync(order, JSON.stringify({ jobNumber: "J-1" }));
    // filed as the tools file it: on the order's approval road
    fileHeld(order, row("J-1"));
    const held = orderRows(order, "J-1");
    expect(held.map((r: { to: string }) => r.to)).toEqual([HELD_TO]);
    await holdRun({ host: { ports: { store: h.ports.store } } } as never,
      CLIENT, "J-1", {}, { ok: false, code: "held", message: "held",
        held } as never, new Date().toISOString());
    expect(await owners(h)).toEqual([HELD_TO]);
    await h.close();
  });

  it("a list with no order, by the clock's step", async () => {
    const h = await host(await freshDb());
    const root = tmp();
    const file = path.join(root, `clients/${CLIENT}/jobs/j1/held.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify([heldRow({ ...row("J-2"),
      at: "2026-12-26T10:00:00.000Z" })]));
    const step = runnerSteps(h, {}, "t").find((s) => s.id === "job-rows")!;
    const before = process.env["MF_JOBS_ROOT"];
    process.env["MF_JOBS_ROOT"] = root;
    try { await step.run(); } finally {
      if (before === undefined) delete process.env["MF_JOBS_ROOT"];
      else process.env["MF_JOBS_ROOT"] = before;
    }
    expect(await owners(h)).toEqual([HELD_TO]);
    await h.close();
  });
});
