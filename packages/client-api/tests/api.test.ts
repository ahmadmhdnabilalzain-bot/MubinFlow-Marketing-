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
const writes = ROUTES.filter((r) => r.auth === "seat" && r.run
  && r.method === "POST" && !r.body);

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
  for (const r of writes) {
    it(`${r.id}: 401 with no seat, 403 for the operator`, async () => {
      expect((await call(r.id, null)).status).toBe(401);
      expect((await call(r.id, seatOf(null, "operator"))).status)
        .toBe(403);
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
  it("messages: one thread in time order, in both languages", async () => {
    const o = await call("messages", A);
    const b = o.body as { entries: { at: string; text: { en: string;
      ar: string }; unread: boolean }[]; unread: number;
      reply: { chat: string } | null };
    expect(b.entries.map((e) => e.at)).toEqual(
      b.entries.map((e) => e.at).sort());
    expect(b.entries.every((e) => e.text.en && e.text.ar)).toBe(true);
    expect(b.unread).toBe(2);
    expect(b.reply).toEqual({ chat: "intake", job: null });
    expect(JSON.stringify(b)).toContain("Hello a");
    expect(JSON.stringify(b)).not.toContain("Hello b");
  });
  it("a reply goes to the chat that takes one; read marks read",
    async () => {
      const p = fakePorts();
      const r = ROUTES.find((x) => x.id === "say")!;
      expect((await r.run!(p, A, { body: { text: "Hi" } })).status)
        .toBe(200);
      expect((await r.run!(p, A, { body: { text: "Hi", chat: "adjust",
        job: "J-a" } })).status).toBe(200);
      expect(p.said).toEqual(["intake:Hi", "adjust:Hi"]);
      expect((await r.run!(p, A, { body: { text: " " } })).status)
        .toBe(400);
      expect((await r.run!(p, A, { body: { text: "Hi", extra: 1 } }))
        .status).toBe(400);
      const rd = await call("read", A);
      expect(rd).toMatchObject({ status: 200,
        body: { ok: true, marked: 2 } });
    });
  it("a reply is refused where no chat takes one", async () => {
    const p = fakePorts();
    const none = { ...p, thread: async () => ({ ok: true as const,
      value: { entries: [], unread: 0, reply: null, intake: null } }) };
    const r = ROUTES.find((x) => x.id === "say")!;
    expect((await r.run!(none, A, { body: { text: "Hi" } })).status)
      .toBe(409);
  });
  it("a reply into another client's chat is refused", async () => {
    const r = ROUTES.find((x) => x.id === "say")!;
    const p = { ...fakePorts(), thread: async () => ({ ok: true as const,
      value: { entries: [], unread: 0, intake: null,
        reply: { chat: "intake" as const, job: null } } }),
    reply: async () => ({ ok: false as const, code: "not-permitted",
      message: "not your client" }) };
    expect((await r.run!(p, B, { body: { text: "x" } })).status)
      .toBe(409);
  });
  it("the brief word: 200, 400 when empty", async () => {
    for (const id of ["confirm"]) {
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
