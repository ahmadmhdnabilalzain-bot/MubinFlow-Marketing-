// LEDGER 4rm, 4rd: a support entry is filed for a signed-in client or
// a visitor, routed to the senior agent for its matter, and the same
// act serves the page and the API. Run on a real host folder.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ROUTES, type ApiSeat } from "@payroll/marketing-client-api";
import { MARKETING_SUPPORT_ROUTES } from "@payroll/marketing/marketing";
import { apiPorts } from "../src/server/api-ports";
import { fileSupport, supportPrefill } from "../src/server/data/support";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const list = async (client: string) => {
  const r = await w.kit.ports.store.list(client, "support-entry");
  return r.ok ? r.records.map((x) => x.record) : [];
};

describe("filing from the page", () => {
  it("prefills a client's own e-mail and orders", async () => {
    const p = await supportPrefill(w.owner, CLIENT);
    expect(p.email).toBe("owner@kestrel.example");
    expect(p.orders).toContain(w.orderId);
  });
  it("files a signed-in entry with the client's e-mail and its seat",
    async () => {
      const r = await fileSupport(w.owner, CLIENT, { topic: "payment",
        email: "someone-else@evil.example", order: w.orderId,
        message: "My invoice shows the wrong name", lang: "en" });
      expect(r.ok).toBe(true);
      const e = (await list(CLIENT)).at(-1)!;
      expect(e).toMatchObject({ client: CLIENT, signedIn: true,
        email: "owner@kestrel.example", topic: "payment",
        order: w.orderId, seat: MARKETING_SUPPORT_ROUTES.payment.seat,
        forward: "no-address",
        escalatesTo: MARKETING_SUPPORT_ROUTES.payment.escalatesTo,
        state: "open", lang: "en" });
    });
  it("refuses an order that is not the client's", async () => {
    const r = await fileSupport(w.owner, CLIENT, { topic: "other",
      order: "ord-not-mine", message: "x", lang: "en" });
    expect(r.ok).toBe(false);
  });
  it("files a visitor's entry under the operator's own client",
    async () => {
      const r = await fileSupport(null, null, { topic: "complaint",
        email: "Visitor@Shop.example", order: "ord-anything",
        message: "Nobody answered me", lang: "ar" });
      expect(r.ok).toBe(true);
      const e = (await list("operator-own")).at(-1)!;
      expect(e).toMatchObject({ signedIn: false, lang: "ar",
        email: "visitor@shop.example", seat: "account-manager" });
      expect(e.order).toBeUndefined();
    });
  it("refuses a visitor with no e-mail, and an unknown topic",
    async () => {
      expect((await fileSupport(null, null, { topic: "other", email: "x",
        message: "hi", lang: "en" })).ok).toBe(false);
      expect((await fileSupport(null, null, { topic: "refund",
        email: "a@b.example", message: "hi", lang: "en" })).ok).toBe(false);
    });
  it("queues a copy for the management address, from the environment",
    async () => {
      process.env["SUPPORT_FORWARD_TO"] = "forward@placeholder.example";
      try {
        await fileSupport(w.owner, CLIENT, { topic: "other",
          message: "Line one\nLine two", lang: "en" });
      } finally { delete process.env["SUPPORT_FORWARD_TO"]; }
      const e = (await list(CLIENT)).at(-1)!;
      expect(e).toMatchObject({ forward: "queued",
        message: "Line one Line two" });
      const m = await w.kit.ports.store.list(CLIENT, "client-message");
      expect(m.ok && m.records.some((x) => x.record.reason
        === "support-forward" && x.record.to
        === "forward@placeholder.example")).toBe(true);
    });
  it("queues an acknowledgement, and tells no person", async () => {
    const m = await w.kit.ports.store.list(CLIENT, "client-message");
    expect(m.ok && m.records.some((x) => x.record.reason
      === "support-received" && x.record.state === "queued")).toBe(true);
    const inbox = await w.kit.ports.notify.list(CLIENT,
      { kind: "operator" });
    expect(inbox.ok && inbox.items.filter((i) =>
      i.refersTo.some((r) => r.startsWith("sp-")))).toEqual([]);
  });
});

describe("filing from the API", () => {
  const seat = (): ApiSeat => w.owner as ApiSeat;
  const run = (id: string, body?: unknown) =>
    ROUTES.find((r) => r.id === id)!.run!(apiPorts, seat(),
      { body: body ?? {} });
  it("reads the prefilled form", async () => {
    const o = await run("support-form");
    expect(o.body).toMatchObject({ email: "owner@kestrel.example",
      orders: [w.orderId] });
  });
  it("files an entry for the seat's client", async () => {
    const before = (await list(CLIENT)).length;
    const o = await run("support", { topic: "delivery",
      message: "I cannot open the zip" });
    expect(o.status).toBe(200);
    expect(o.body).toMatchObject({ ok: true });
    const all = await list(CLIENT);
    expect(all).toHaveLength(before + 1);
    expect(all.at(-1)).toMatchObject({ seat: "operations-manager",
      email: "owner@kestrel.example" });
  });
  it("refuses another client's order and a bad form", async () => {
    expect((await run("support", { topic: "other", order: "ord-zz",
      message: "x" })).status).toBe(400);
    expect((await run("support", { topic: "other" })).status).toBe(400);
  });
});
