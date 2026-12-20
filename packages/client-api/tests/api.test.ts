import { describe, expect, it } from "vitest";
import { ROUTES } from "../src";
import { fakePorts, seatOf } from "./fake";

const A = seatOf("a"), B = seatOf("b");
const call = (id: string, seat: typeof A | null, input = {}) => {
  const r = ROUTES.find((x) => x.id === id)!;
  return r.run!(fakePorts(), seat, input);
};
const reads = ROUTES.filter((r) => r.auth === "seat" && r.run
  && r.method === "GET" && !r.path.includes("{"));

describe("every endpoint", () => {
  for (const r of reads) {
    it(`${r.id}: 200 with its schema for a client`, async () => {
      const o = await call(r.id, A);
      expect(o.status).toBe(200);
      expect(r.response.safeParse(o.body).success).toBe(true);
    });
    it(`${r.id}: 401 with no seat, 403 for the operator`, async () => {
      expect((await call(r.id, null)).status).toBe(401);
      const op = await call(r.id, seatOf(null, "operator"));
      expect(op.status).toBe(403);
    });
  }
  it("order detail: 200, 404 for another client's order", async () => {
    const o = await call("order", A, { id: "ord-a" });
    expect(o.status).toBe(200);
    expect(o.body).toMatchObject({ stage: "delivered", job: "J-a" });
    expect((await call("order", A, { id: "ord-b" })).status).toBe(404);
  });
  it("the timeline leaves out the agency's own events", async () => {
    const o = await call("order", A, { id: "ord-a" });
    const kinds = (o.body as { timeline: { kind: string }[] })
      .timeline.map((t) => t.kind);
    expect(kinds).toEqual(["opened", "delivered"]);
  });
  it("answers: 200, 400 on a bad field", async () => {
    expect((await call("answer", A, { body: { answers: { a: "x" } } }))
      .status).toBe(200);
    expect((await call("answer", A, { body: { answers: { "a b": "x" } } }))
      .status).toBe(400);
  });
  it("messages and the brief word: 200, 400 when empty", async () => {
    for (const id of ["say", "confirm"]) {
      expect((await call(id, A, { body: { text: "yes" } })).status)
        .toBe(200);
      expect((await call(id, A, { body: { text: " " } })).status)
        .toBe(400);
    }
  });
});

describe("seat isolation", () => {
  it("a client never reads another's: ids come from the seat", async () => {
    const a = await call("questions", A);
    const b = await call("questions", B);
    expect(JSON.stringify(a.body)).toContain("f-a");
    expect(JSON.stringify(a.body)).not.toContain("f-b");
    expect(JSON.stringify(b.body)).toContain("f-b");
    const me = await call("me", B);
    expect(me.body).toMatchObject({ client: "b", business: "Biz b" });
  });
  it("a seat can take no client from the input", async () => {
    const o = await call("orders", A, { id: "b", body: { client: "b" } });
    expect(JSON.stringify(o.body)).not.toContain("ord-b");
  });
});

describe("no price in any response (LEDGER 4qq, 4qp)", () => {
  it("names no price, cost, fee, VAT or payment", async () => {
    const all: string[] = [];
    for (const r of reads) {
      all.push(JSON.stringify((await call(r.id, A)).body));
    }
    all.push(JSON.stringify((await call("order", A,
      { id: "ord-a" })).body));
    const keys = [...all.join("").matchAll(/"([a-zA-Z]+)":/g)]
      .map((m) => m[1]!);
    const priced = /price|cost|fils|aed|net|gross|vat|fee|pay|invoice/i;
    expect(keys.filter((k) => priced.test(k))).toEqual([]);
  });
  it("lists no payment or operator route", () => {
    expect(ROUTES.filter((r) => /pay|invoice|checkout|operator/i
      .test(r.path))).toEqual([]);
  });
  it("shows the phone as a profile field only", async () => {
    const o = await call("me", A);
    expect(o.body).toMatchObject({ phone: "+971500000001" });
    expect(ROUTES.filter((r) => /phone|sms|mobile/i.test(r.path
      + JSON.stringify(r.body ? Object.keys((r.body as any).shape) : [])))
      .map((r) => r.id)).toEqual([]);
  });
});

describe("notifications and devices", () => {
  const web = { kind: "web", endpoint: "https://push.example/abc",
    keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) }, lang: "ar" };
  const phone = { kind: "mobile", platform: "ios", token: "t".repeat(40) };
  it("a web device and a phone token are kept (200 with an id)",
    async () => {
      for (const body of [web, phone]) {
        const o = await call("push-save", A, { body });
        expect(o.status).toBe(200);
        expect(o.body).toMatchObject({ ok: true });
      }
    });
  it("a device with the wrong fields is refused (400)", async () => {
    for (const body of [{ kind: "web" }, { ...web, token: "x".repeat(20) },
      { kind: "mobile", platform: "ios" }, { ...web, endpoint: "http://x" },
      { ...web, client: "b" }]) {
      expect((await call("push-save", A, { body })).status).toBe(400);
    }
  });
  it("is kept only for the seat's own client", async () => {
    const ports = fakePorts();
    const save = ROUTES.find((r) => r.id === "push-save")!;
    await save.run!(ports, A, { body: web });
    await save.run!(ports, B, { body: web });
    expect(ports.devices.map((d) => d.client)).toEqual(["a", "b"]);
  });
  it("one client cannot remove another's device (404)", async () => {
    const ports = fakePorts();
    const run = (id: string, s: typeof A | null, i = {}) =>
      ROUTES.find((r) => r.id === id)!.run!(ports, s, i);
    const saved = await run("push-save", A, { body: web });
    const id = (saved.body as { id: string }).id;
    expect((await run("push-remove", B, { id })).status).toBe(404);
    expect(ports.devices).toHaveLength(1);
    expect((await run("push-remove", A, { id })).status).toBe(200);
    expect(ports.devices).toHaveLength(0);
  });
  it("401 with no seat, 403 for the operator", async () => {
    for (const id of ["push-save", "push-remove", "push-key"]) {
      expect((await call(id, null, { body: web, id: "x" })).status)
        .toBe(401);
      expect((await call(id, seatOf(null, "operator"),
        { body: web, id: "x" })).status).toBe(403);
    }
  });
  it("lists what I was told, with the unread count", async () => {
    const o = await call("notifications", A);
    expect(o.body).toMatchObject({ unread: 1 });
    expect(JSON.stringify(o.body)).toContain("n-a");
    expect(JSON.stringify(o.body)).not.toContain("n-b");
    expect((await call("notifications-read", A)).status).toBe(200);
  });
});
