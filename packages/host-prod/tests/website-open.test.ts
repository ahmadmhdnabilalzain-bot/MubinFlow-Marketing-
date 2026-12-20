// The website order's file is opened from the signed intake the chat
// handed over, through the flow's own `init`, and only then (LEDGER
// 4lc). The journey (tests/journeys/website-launch.test.ts) walks the
// whole order; this holds the refusals: no signed intake opens
// nothing, a flow that is not loaded is named, and a file that stands
// is left as it is while its payment is still recorded once.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadTools } from "../src";
import { openWebsiteOrder } from "../src/website-open";
import { CLIENT, freshDb, host } from "./kit";

const paid = (order: string) => ({ client: CLIENT, order, event: {
  id: "evt_1", amountFils: 250_000 }, at: "2026-12-20T09:00:00.000Z" });

describe("opening a website order's file", () => {
  it("opens nothing for an order whose chat was not handed over",
    async () => {
      const h = await host(await freshDb());
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
      const tools = (await loadTools())!;
      const r = await openWebsiteOrder(h, { files: () => ({}), tools },
        dir, paid("o-1"));
      expect(r).toMatchObject({ ok: false, code: "no-intake" });
      expect(fs.existsSync(path.join(dir, CLIENT, "order.json")))
        .toBe(false);
    });
  it("names a flow that is not loaded", async () => {
    const h = await host(await freshDb());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
    const r = await openWebsiteOrder(h, { files: () => ({}),
      tools: undefined as never }, dir, paid("o-1"));
    expect(r).toMatchObject({ ok: false, code: "no-tools" });
  });
  it("leaves a file that stands as it is", async () => {
    const h = await host(await freshDb());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
    const file = path.join(dir, CLIENT, "order.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ client: CLIENT,
      orderId: "o-1", payments: [] }));
    const tools = (await loadTools())!;
    const d = { files: (c: string) => (c === CLIENT ? { [c]: file } : {}),
      tools };
    const a = await openWebsiteOrder(h, d, dir, paid("o-1"));
    const b = await openWebsiteOrder(h, d, dir, paid("o-1"));
    expect([a, b]).toEqual([{ ok: true, file, opened: false },
      { ok: true, file, opened: false }]);
    const on = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(on.payments).toHaveLength(1);
    expect(on.payments[0]).toMatchObject({ order: "o-1", paid: true });
  });
});
