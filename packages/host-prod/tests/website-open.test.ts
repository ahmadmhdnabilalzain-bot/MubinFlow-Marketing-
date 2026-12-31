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
import { jobDir } from "../../../tools/lib/usage.mjs";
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
  it("gives a new council-path order its names and job folder",
    async () => {
      const h = await host(await freshDb());
      const at = h.time.iso();
      const made = [
        await h.ports.store.create(CLIENT, "signup-account", {
          client: CLIENT, business: "Demo Software", createdAt: at,
          email: "noor@demo-software.example",
          mobile: "+971500000001" } as never),
        await h.ports.store.create(CLIENT, "client-file", {
          client: CLIENT, number: "C-0001", strict: false,
          createdAt: at } as never),
        await h.ports.store.create(CLIENT, "job", { client: CLIENT,
          number: "C-0001-J001", n: 1, kind: "website", order: "o-1",
          title: "Website", revisionRounds: 2, openedAt: at,
          openedBy: { kind: "client", id: "noor" } } as never)];
      const logo = await h.ports.files.put(CLIENT, { purpose: "other",
        extension: "svg", bytes: new TextEncoder().encode("<svg/>") });
      if (!logo.ok) throw new Error(logo.message);
      const signed = { uploads: [{ name: "../logo.svg", ref: logo.ref }] };
      const ref = await h.ports.files.put(CLIENT, { purpose: "other",
        extension: "txt", bytes: new TextEncoder().encode(
          JSON.stringify(signed)) });
      if (!ref.ok) throw new Error(ref.message);
      made.push(await h.ports.store.create(CLIENT, "intake-chat", {
        client: CLIENT, service: "website", order: "o-1",
        status: "handed-over", sector: "food-drink", scenario: null,
        turns: [], brief: {}, briefVersion: 1, uploads: [], study: null,
        ready: true, startedAt: at, floor: {},
        signedRef: ref.ref } as never));
      expect(made.filter((m) => !m.ok)).toEqual([]);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
      const jobsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "wj-"));
      const flow = { main: async (a: string[]) => {
        fs.writeFileSync(a[1]!, JSON.stringify({ client: CLIENT,
          orderId: "o-1", records: [], signed: ["client-brief"],
          payments: [] }));
      } };
      const r = await openWebsiteOrder(h, { files: () => ({}), flow,
        tools: undefined as never, jobsRoot, conceptPath: "council" },
      dir, paid("o-1"));
      expect(r).toMatchObject({ ok: true, opened: true });
      const on = JSON.parse(fs.readFileSync(
        path.join(dir, CLIENT, "order.json"), "utf8"));
      expect(on.names).toEqual({ en: "Demo Software",
        ar: "Demo Software" });
      expect(on.jobNumber).toBe("C-0001-J001");
      // its ruler reads the chat the host writes, or stops (5dp)
      expect(on.fromApp).toBe(true);
      expect(fs.existsSync(jobDir(jobsRoot, on.jobNumber) ?? "")).toBe(true);
      // the client's files stand where the flow looks for them, by
      // their own name only
      expect(fs.readFileSync(path.join(dir, CLIENT, "uploads",
        "logo.svg"), "utf8")).toBe("<svg/>");
      // and they are this order's brand folder (never the agency's)
      expect(on.brandDir).toBe(path.join(dir, CLIENT, "uploads"));
      // where the model door looks for the order's brief
      expect(fs.realpathSync(path.join(jobsRoot, "o-1"))).toBe(
        fs.realpathSync(path.join(dir, CLIENT)));
    });
});
