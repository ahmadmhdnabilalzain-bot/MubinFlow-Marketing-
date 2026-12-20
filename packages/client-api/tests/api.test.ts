import { describe, expect, it } from "vitest";
import { ROUTES } from "../src";
import { clock, fakePorts, seatOf } from "./fake";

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

describe("the owner's two words on an order (LEDGER 4te)", () => {
  const route = (id: string) => ROUTES.find((x) => x.id === id)!;
  it("view: the brief first, then the page; 404 for another", async () => {
    const ports = fakePorts();
    const v = route("order-confirm");
    const one = await v.run!(ports, A, { id: "ord-a" });
    expect(one.body).toMatchObject({ next: "sign-brief",
      readBack: null, brief: { version: 6 } });
    expect((await v.run!(ports, A, { id: "ord-b" })).status).toBe(404);
    expect((await v.run!(ports, null, { id: "ord-a" })).status).toBe(401);
  });
  it("sign: a wrong word is refused and signs nothing", async () => {
    const ports = fakePorts();
    const r = await route("order-confirm-brief").run!(ports, A,
      { id: "ord-a", body: { word: "banana" } });
    expect(r.status).toBe(409);
    expect(ports.signed).toEqual([]);
  });
  it("sign: the page cannot be confirmed before the brief", async () => {
    const ports = fakePorts();
    const r = await route("order-confirm-readback").run!(ports, A,
      { id: "ord-a", body: { word: "Confirmed" } });
    expect(r.status).toBe(409);
  });
  it("sign: brief, then page; the view moves on", async () => {
    const ports = fakePorts();
    for (const id of ["order-confirm-brief", "order-confirm-readback"]) {
      const r = await route(id).run!(ports, A,
        { id: "ord-a", body: { word: "Confirmed" } });
      expect(r.status).toBe(200);
    }
    expect(ports.signed).toEqual(["brief", "readback"]);
  });
  it("sign: an empty word is 400; another client's order is 404", async () => {
    const ports = fakePorts();
    const r = route("order-confirm-brief");
    expect((await r.run!(ports, A, { id: "ord-a", body: { word: " " } }))
      .status).toBe(400);
    expect((await r.run!(ports, A, { id: "ord-b",
      body: { word: "Confirmed" } })).status).toBe(404);
  });
});

describe("concepts, pick and brief (LEDGER 4qp)", () => {
  it("concepts: 200 with five, 404 for another client's order", async () => {
    const o = await call("concepts", A, { id: "ord-a" });
    expect(o.status).toBe(200);
    const body = o.body as { state: string; concepts: unknown[] };
    expect(body.state).toBe("ready");
    expect(body.concepts).toHaveLength(5);
    expect((await call("concepts", A, { id: "ord-b" })).status).toBe(404);
    expect((await call("concepts", null, { id: "ord-a" })).status)
      .toBe(401);
  });
  it("pick: 200 once; the actor is the client", async () => {
    const ports = fakePorts();
    const r = ROUTES.find((x) => x.id === "pick")!;
    const body = { concept: "c3", comments: "the colours" };
    const one = await r.run!(ports, A, { id: "ord-a", body });
    expect(one.status).toBe(200);
    expect(ports.picks).toMatchObject([{ client: "a",
      actor: "client", concept: "c3" }]);
  });
  it("pick: change at 4:59 accepted, at 5:01 refused (LEDGER 4rn)",
    async () => {
      const r = ROUTES.find((x) => x.id === "pick")!;
      const get = ROUTES.find((x) => x.id === "concepts")!;
      const ports = fakePorts();
      const t0 = clock.now;
      await r.run!(ports, A, { id: "ord-a", body: { concept: "c3" } });
      clock.now = t0 + 299_000;
      const seen = await get.run!(ports, A, { id: "ord-a" });
      expect((seen.body as any).pick).toMatchObject({ secondsLeft: 1 });
      const ok = await r.run!(ports, A, { id: "ord-a",
        body: { concept: "c4" } });
      expect(ok.status).toBe(200);
      expect(ports.picks[0]!.concept).toBe("c4");
      clock.now = t0 + 301_000;
      const no = await r.run!(ports, A, { id: "ord-a",
        body: { concept: "c1" } });
      expect(no.status).toBe(409);
      expect((no.body as any).error.code).toBe("locked");
      const after = await get.run!(ports, A, { id: "ord-a" });
      expect((after.body as any).pick).toMatchObject({ concept: "c4",
        secondsLeft: 0 });
      clock.now = t0;
    });
  it("pick: operator, member and other clients cannot pick",
    async () => {
    const ports = fakePorts();
    const r = ROUTES.find((x) => x.id === "pick")!;
    const body = { concept: "c1" };
    const op = await r.run!(ports, seatOf(null, "operator"),
      { id: "ord-a", body });
    expect(op.status).toBe(403);
    // another client's seat finds no such order: it can see none of ours
    const other = await r.run!(ports, B, { id: "ord-a", body });
    expect(other.status).toBe(404);
    const member = await r.run!(ports, seatOf("a", "client-member"),
      { id: "ord-a", body });
    expect(member.status).toBe(403);
    expect(ports.picks).toEqual([]);
  });
  it("pick: 400 for a bad body or a concept not shown", async () => {
    const r = ROUTES.find((x) => x.id === "pick")!;
    const bad = await r.run!(fakePorts(), A, { id: "ord-a",
      body: { concept: "C 1" } });
    expect(bad.status).toBe(400);
    const no = await r.run!(fakePorts(), A, { id: "ord-a",
      body: { concept: "c9" } });
    expect(no.status).toBe(400);
  });
  it("more: once for an order, never for others (LEDGER 4rf)",
    async () => {
      const ports = fakePorts();
      const r = ROUTES.find((x) => x.id === "concepts-more")!;
      const body = { why: "not our style" };
      expect((await r.run!(ports, A, { id: "ord-a", body })).status)
        .toBe(200);
      expect((await r.run!(ports, A, { id: "ord-a", body })).status)
        .toBe(409);
      const op = seatOf(null, "operator");
      expect((await r.run!(ports, op, { id: "ord-a", body })).status)
        .toBe(403);
      const member = seatOf("a", "client-member");
      expect((await r.run!(ports, member, { id: "ord-a", body }))
        .status).toBe(403);
      const read = ROUTES.find((x) => x.id === "concepts")!;
      const o = await read.run!(ports, A, { id: "ord-a" });
      expect(o.body).toMatchObject({ state: "more-asked",
        more: "asked" });
    });
  it("concept chat: the owner says, the member only reads (4rq)",
    async () => {
      const ports = fakePorts();
      const say = ROUTES.find((x) => x.id === "concepts-say")!;
      const chat = ROUTES.find((x) => x.id === "concepts-chat")!;
      const a = await say.run!(ports, A, { id: "ord-a",
        body: { text: "none feels right" } });
      expect(a).toMatchObject({ status: 200, body: { adjusted: false } });
      const b = await say.run!(ports, A, { id: "ord-a",
        body: { text: "yes, go ahead" } });
      expect(b.body).toMatchObject({ adjusted: true });
      const seen = await chat.run!(ports, seatOf("a", "client-member"),
        { id: "ord-a" });
      expect(seen.status).toBe(200);
      expect((seen.body as any).turns).toHaveLength(2);
      const member = await say.run!(ports, seatOf("a", "client-member"),
        { id: "ord-a", body: { text: "hi" } });
      expect(member.status).toBe(403);
      const op = await say.run!(ports, seatOf(null, "operator"),
        { id: "ord-a", body: { text: "hi" } });
      expect(op.status).toBe(403);
      expect((await say.run!(ports, A, { id: "ord-a",
        body: { text: " " } })).status).toBe(400);
      expect((await say.run!(ports, B, { id: "ord-a",
        body: { text: "hi" } })).status).toBe(404);
    });
  it("a service's own chat is reached by its service (LEDGER 4rw)",
    async () => {
      const ports = fakePorts();
      const seen: (string | undefined)[] = [];
      const chat = ports.chat;
      ports.chat = async (s, c, service) => (seen.push(service),
        chat(s, c, service));
      const r = ROUTES.find((x) => x.id === "messages")!;
      await r.run!(ports, A, { service: "logo-identity" });
      await r.run!(ports, A, {});
      expect(seen).toEqual(["logo-identity", undefined]);
      expect(r.query).toContain("service");
      const brief = ROUTES.find((x) => x.id === "brief-approve")!;
      await brief.run!(ports, A, { service: "organic-social" });
      expect(ports.said.at(-1)).toBe("approve:");
    });
  it("brief: read back and one click to approve", async () => {
    const b = await call("brief", A);
    expect(b.body).toMatchObject({ state: "ready",
      languages: ["English", "Arabic"] });
    const ports = fakePorts();
    const r = ROUTES.find((x) => x.id === "brief-approve")!;
    expect((await r.run!(ports, A, {})).status).toBe(200);
    expect(ports.said).toEqual(["approve:"]);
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

describe("support (LEDGER 4rm)", () => {
  const post = (seat: typeof A | null, body: unknown, ports = fakePorts()) =>
    ROUTES.find((x) => x.id === "support")!.run!(ports, seat, { body });
  it("the form comes prefilled with the client's e-mail and orders",
    async () => {
      const o = await call("support-form", A);
      expect(o.body).toMatchObject({ email: "a@x.test",
        orders: ["ord-a"] });
    });
  it("files an entry with the seat's own e-mail, never the request's",
    async () => {
      const ports = fakePorts();
      const o = await post(A, { topic: "payment", order: "ord-a",
        message: "My invoice looks wrong" }, ports);
      expect(o.status).toBe(200);
      expect(o.body).toEqual({ ok: true, ref: "sp-a-0001" });
      expect(ports.support).toEqual([{ client: "a", email: "a@x.test",
        topic: "payment", order: "ord-a" }]);
    });
  it("refuses another client's order, an empty message, a bad topic, "
    + "an extra field", async () => {
    expect((await post(A, { topic: "other", order: "ord-b",
      message: "x" })).status).toBe(400);
    expect((await post(A, { topic: "other", message: " " })).status)
      .toBe(400);
    expect((await post(A, { topic: "refund", message: "x" })).status)
      .toBe(400);
    expect((await post(A, { topic: "other", message: "x",
      email: "evil@x.test" })).status).toBe(400);
  });
  it("401 with no seat, 403 for the operator", async () => {
    expect((await post(null, { topic: "other", message: "x" })).status)
      .toBe(401);
    expect((await post(seatOf(null, "operator"), { topic: "other",
      message: "x" })).status).toBe(403);
  });
});
