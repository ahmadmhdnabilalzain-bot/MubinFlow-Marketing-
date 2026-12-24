import os from "node:os";
import { describe, expect, it } from "vitest";
import {
  drainOutbox, hashOf, httpsMailTransport, mailTransportOf,
  microsoftTransport, outboxChannel,
  recorderTransport, runnerTick, runnerSteps, wiringOf, type RunnerStep,
} from "../src";
import { freshDb, hand, host } from "./kit";

// The mail sender (W-MAIL): the outbox's rows leave once each, retried
// with backoff, held in quiet hours, never claimed sent with no provider.
const MIN = 60_000, H = 3_600_000;
const NOON = Date.UTC(2026, 11, 7, 9); // 13:00 in the Gulf
const ADDR = "noor@demo-bakery.example";

async function world(start = NOON) {
  const db = await freshDb(), clock = hand(start);
  const a = await host(db, { now: clock });
  const b = await host(db, { now: clock, migrate: false });
  const queue = (id: string, reason = "preview") => outboxChannel(db,
    clock).send({ id, client: "c1", to: ADDR, subject: "Your preview",
    en: "Your preview is ready", ar: "معاينتك جاهزة", reason } as never);
  return { db, clock, a, b, queue };
}
const tries = async (db: { query: Function }) =>
  (await db.query("select key, value from host_kv where area = "
    + "'mail-try' order by key")).rows as { key: string; value: string }[];

describe("the mail sender drains the outbox", () => {
  it("sends one mail for each id under two concurrent ticks", async () => {
    const w = await world();
    for (const id of ["m1", "m2", "m3", "m4"]) await w.queue(id);
    const t = recorderTransport({ hold: () => new Promise((r) =>
      setTimeout(r, 5)) });
    const [x, y] = await Promise.all([drainOutbox(w.a, t),
      drainOutbox(w.b, t)]);
    expect(t.sent.map((m) => m.id).sort()).toEqual(["m1", "m2", "m3",
      "m4"]);
    expect(x.sent + y.sent).toBe(4);
    expect(t.sent[0]!.html).toContain('dir="rtl"');
  });

  it("writes a record for each attempt with the hash, not the address",
    async () => {
      const w = await world();
      await w.queue("m1");
      await drainOutbox(w.a, recorderTransport());
      const [r] = await tries(w.db);
      const v = JSON.parse(r!.value);
      expect(v).toMatchObject({ id: "m1", result: "sent",
        providerId: "rec-1", toHash: hashOf(ADDR) });
      expect(typeof v.at).toBe("string");
      expect(r!.value).not.toContain("demo-bakery");
    });

  it("retries a failed send with backoff, then sends it once",
    async () => {
      const w = await world();
      await w.queue("m1");
      const t = recorderTransport({ fail: 1 });
      await drainOutbox(w.a, t);
      expect(t.calls).toBe(1);
      w.clock.add(2 * MIN);
      await drainOutbox(w.a, t);
      expect(t.calls).toBe(1); // still inside the 5 minutes
      w.clock.add(4 * MIN);
      await drainOutbox(w.a, t);
      expect(t.sent).toHaveLength(1);
      await drainOutbox(w.a, t);
      expect(t.calls).toBe(2);
      expect((await tries(w.db)).map((r) => JSON.parse(r.value).result))
        .toEqual(["failed", "sent"]);
    });

  it("gives up after 5 tries and surfaces it in the report", async () => {
    const w = await world();
    await w.queue("m1");
    const t = recorderTransport({ fail: 99 });
    const steps = runnerSteps(w.a, { mail: { transport: t, why: "" } });
    for (let i = 0; i < 8; i++) {
      await runnerTick(w.a, steps, "r");
      w.clock.add(H);
    }
    expect(t.calls).toBe(5);
    expect(t.sent).toHaveLength(0);
    const said = JSON.stringify(w.a.report());
    expect(said).toContain("mail failed: 1 message not sent after 5 tries");
  });

  it("sends nothing with no provider, keeps the rows, says so",
    async () => {
      const w = await world();
      await w.queue("m1"); await w.queue("m2");
      const wiring = await wiringOf(w.a, {});
      const steps = runnerSteps(w.a, wiring);
      const r = await runnerTick(w.a, steps, "r");
      expect(r.find((s) => s.step === "mail-outbox")?.error).toBeUndefined();
      expect(await tries(w.db)).toHaveLength(0);
      const left = await w.db.query("select key from host_kv where area "
        + "= 'outbox'");
      expect(left.rows).toHaveLength(2);
      const said = JSON.stringify(w.a.report());
      expect(said).toContain("mail not sent: no provider configured");
      expect(said).toContain("2 queued");
      expect(said).not.toContain("mail goes through");
    });

  it("names a missing MARKETING_ORDERS_DIR in the report", async () => {
    const w = await world();
    await wiringOf(w.a, {});
    expect(JSON.stringify(w.a.report())).toContain("MARKETING_ORDERS_DIR "
      + "is not set");
  });

  it("says at start whether made 3D can be rendered here", async () => {
    const dir = os.tmpdir();
    const env = { MARKETING_ORDERS_DIR: dir, MF_JOBS_ROOT: dir,
      MARKETING_MOTION_MAKER: "on" };
    for (const [found, note] of [
      [undefined, "made 3D is not offered: no Blender was found"],
      ["/stand-in/python", "made 3D can be rendered here"]] as const) {
      const w = await world();
      await wiringOf(w.a, env, { website: { findBpy: () => found } });
      expect(JSON.stringify(w.a.report())).toContain(note);
    }
  });

  it("holds all but a live site in the quiet hours", async () => {
    const w = await world();
    await w.queue("m1"); await w.queue("m2", "site-live");
    w.clock.set(Date.UTC(2026, 11, 7, 19)); // 23:00 in the Gulf
    const t = recorderTransport();
    const out = await drainOutbox(w.a, t);
    expect(t.sent.map((m) => m.id)).toEqual(["m2"]);
    expect(out.held).toBe(1);
    w.clock.set(Date.UTC(2026, 11, 8, 5)); // 09:00 in the Gulf
    await drainOutbox(w.a, t);
    expect(t.sent.map((m) => m.id)).toEqual(["m2", "m1"]);
  });

  it("an id inside another id's name does not take its attempts",
    async () => {
      const w = await world();
      await w.queue("o1"); await w.queue("o1/nudge-1");
      const t = recorderTransport();
      await drainOutbox(w.a, t);
      expect(t.sent.map((m) => m.id).sort()).toEqual(["o1",
        "o1/nudge-1"]);
    });

  it("planted: a second sender on the same row does not send again",
    async () => {
      const w = await world();
      await w.queue("m1");
      const t = recorderTransport();
      await drainOutbox(w.a, t);
      // the second sender had read the row before it was sent: its
      // 'done' mark is gone, as if it never saw it
      await w.db.query("delete from host_kv where area = 'mail-done'");
      await drainOutbox(w.b, t);
      expect(t.sent).toHaveLength(1);
      // and a claim another sender holds now is not taken over
      await w.queue("m2");
      await w.db.query("insert into host_kv values ('mail-try', 'm2/1', "
        + "$1, $2)", [JSON.stringify({ id: "m2", attempt: 1, toHash: "x",
        at: w.a.time.iso(), result: "claimed" }), w.a.time.iso()]);
      await drainOutbox(w.b, t);
      expect(t.sent).toHaveLength(1);
    });

  it("a claim left 30 minutes with no result is not sent again",
    async () => {
      const w = await world();
      await w.queue("m1");
      await w.db.query("insert into host_kv values ('mail-try', 'm1/1', "
        + "$1, $2)", [JSON.stringify({ id: "m1", attempt: 1, toHash: "x",
        at: w.a.time.iso(), result: "claimed" }), w.a.time.iso()]);
      w.clock.add(31 * MIN);
      const t = recorderTransport();
      const out = await drainOutbox(w.a, t);
      expect(t.calls).toBe(0);
      expect(out.gaveUp).toBe(1);
      expect(JSON.stringify(await tries(w.db))).toContain(
        "outcome unknown");
    });
});

describe("the HTTPS adapter", () => {
  const msg = { id: "m1", to: ADDR, subject: "S", html: "<p>x</p>",
    text: "x" };
  it("posts once with the id as the key and holds no credential",
    async () => {
      let seen: { url: string; init: RequestInit } | undefined;
      const { transport } = httpsMailTransport({
        MAIL_PROVIDER_URL: "https://mail.example/v1/send",
        MAIL_FROM: "hello@mubinflow.example" },
      async (url, init) => { seen = { url, init };
        return new Response(JSON.stringify({ id: "prov-9" })); });
      expect(await transport!.send(msg)).toEqual({ ok: true,
        providerId: "prov-9" });
      const h = seen!.init.headers as Record<string, string>;
      expect(h["idempotency-key"]).toBe("m1");
      expect(Object.keys(h).join()).not.toMatch(/authorization|api-key/i);
      expect(JSON.parse(String(seen!.init.body)).from).toBe(
        "hello@mubinflow.example");
    });
  it("is not made without an https address and a sender", () => {
    expect(httpsMailTransport({}).why).toContain("MAIL_PROVIDER_URL");
    expect(httpsMailTransport({ MAIL_PROVIDER_URL: "https://m.example" })
      .why).toContain("MAIL_FROM");
    expect(httpsMailTransport({ MAIL_PROVIDER_URL: "http://m.example",
      MAIL_FROM: "a@b.example" }).transport).toBeNull();
  });
  it("reports a refusal as a failed send", async () => {
    const { transport } = httpsMailTransport({
      MAIL_PROVIDER_URL: "https://mail.example", MAIL_FROM: "a@b.example" },
    async () => new Response("no", { status: 503 }));
    expect(await transport!.send(msg)).toEqual({ ok: false,
      error: "provider answered 503" });
  });
});

describe("the Microsoft mailbox transport (4ug)", () => {
  const msg = { id: "m1", to: ADDR, subject: "S", html: "<p>x</p>",
    text: "x" };
  const env = { MAIL_PROVIDER: "microsoft", MAIL_FROM: "box@owner.example",
    MICROSOFT_MAIL_LINKED: "yes" };
  it("posts Graph sendMail for the from-address, holding no token",
    async () => {
      let seen: { url: string; init: RequestInit } | undefined;
      const { transport } = microsoftTransport(env, async (url, init) => {
        seen = { url, init };
        return new Response(null, { status: 202,
          headers: { "request-id": "req-7" } }); });
      expect(await transport!.send(msg)).toEqual({ ok: true,
        providerId: "req-7" });
      expect(seen!.url).toBe("https://graph.microsoft.com/v1.0/users/"
        + "box%40owner.example/sendMail");
      const b = JSON.parse(String(seen!.init.body));
      expect(b.message.toRecipients).toEqual([{ emailAddress: {
        address: ADDR } }]);
      expect(b.message.body.contentType).toBe("HTML");
      expect(JSON.stringify(seen!.init.headers)).not.toMatch(
        /authorization|bearer/i);
    });
  it("is not made until the owner links it; the mail stays queued and "
    + "the report says so", async () => {
    const w = await world();
    await w.queue("m1");
    const none = mailTransportOf({ MAIL_PROVIDER: "microsoft",
      MAIL_FROM: "box@owner.example" });
    expect(none.transport).toBeNull();
    const steps = runnerSteps(w.a, { mail: none });
    await runnerTick(w.a, steps, "r");
    expect(await tries(w.db)).toHaveLength(0);
    const said = JSON.stringify(w.a.report());
    expect(said).toContain("mail not sent: no provider configured");
    expect(said).toContain("Microsoft mailbox is not linked yet");
    expect(said).toContain("1 queued");
  });
  it("needs its from-address; a refusal is a failed send", async () => {
    expect(microsoftTransport({ ...env, MAIL_FROM: "" }).why)
      .toContain("MAIL_FROM");
    const { transport } = microsoftTransport(env, async () =>
      new Response("x", { status: 403 }));
    expect(await transport!.send(msg)).toEqual({ ok: false,
      error: "Microsoft Graph answered 403" });
    expect(mailTransportOf(env).transport!.name).toBe("microsoft graph");
  });
});
