// One source cannot use up a site's day, a resend is never a second
// enquiry, a digest has a size, and mail that may have gone is not sent
// again.
import { describe, expect, it } from "vitest";
import { DIGEST_BYTES, DIGEST_ROWS } from "../src/form-digest";
import { formRequest } from "../src/form-receiver";
import { limited, sourceOf } from "../src/form-limits";
import { SENDER_DAY, SITE_HOUR } from "../src/form-overflow";
import { tidyForms } from "../src/form-tidy";
import { recorderTransport } from "../src/mail-transport";
import { drainOutbox, MAX_TRIES } from "../src/runner-mail";
import {
  count, deliver, enquiry, ENV, HOUR, matters, numbers, send, toClient,
  world, type World,
} from "./form-kit";

/** `n` posts from addresses `ip(i)`, a minute and more apart. */
async function slowly(w: World, n: number, ip: (i: number) => string) {
  const codes: number[] = [];
  for (let i = 0; i < n; i++) {
    codes.push((await enquiry(w, i, { ip: ip(i) })).status);
    w.clock.add(61_000);
  }
  return codes.filter((c) => c === 200).length;
}

describe("one source", () => {
  it("never takes more than its share of a site's day", async () => {
    const w = await world();
    expect(await slowly(w, SENDER_DAY + 10, () => "203.0.113.9"))
      .toBe(SENDER_DAY);
    const over = await enquiry(w, 500, { ip: "203.0.113.9" });
    expect(over.status).toBe(429);
    expect(over.body.notice).toMatch(/tomorrow/);
    expect((await enquiry(w, 501)).status).toBe(200);
  }, 60_000);

  it("is a whole IPv6 /64", async () => {
    expect(sourceOf("2001:db8:1:2::1"))
      .toBe(sourceOf("2001:0db8:0001:0002:ffff::9"));
    expect(sourceOf("2001:db8:1:3::1")).not.toBe(sourceOf("2001:db8:1:2::1"));
    expect(sourceOf("::ffff:203.0.113.9")).toBe("203.0.113.9");
    const w = await world();
    expect(await slowly(w, SENDER_DAY + 3, (i) => `2001:db8:1:2::${i + 1}`))
      .toBe(SENDER_DAY);
  }, 60_000);

  it("starts again with the UAE day", async () => {
    // 22:00 in the UAE, so the day turns at 20:00 UTC
    const w = await world(Date.UTC(2026, 11, 7, 18));
    await slowly(w, SENDER_DAY, () => "203.0.113.9");
    expect((await enquiry(w, 900, { ip: "203.0.113.9" })).status).toBe(429);
    w.clock.set(Date.UTC(2026, 11, 7, 20, 30));
    expect((await enquiry(w, 901, { ip: "203.0.113.9" })).status).toBe(200);
  }, 60_000);

  it("stays limited however many others come", () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) limited("bad", now);
    for (let i = 0; i < 20_000; i++) {
      limited(`other-${i}`, now);
      if (i % 1000 === 0) limited("bad", now);
    }
    expect(limited("bad", now)).toBe(true);
  });
});

describe("a digest", () => {
  it("is split by size and count, and loses nothing", async () => {
    const w = await world();
    const long = "ع".repeat(1900);
    for (let i = 0; i < 530; i++) {
      await enquiry(w, i, { message: `enquiry ${i}; ${long}` });
    }
    const mail = recorderTransport();
    await send(w, mail, 6);
    for (const m of toClient(mail)) {
      expect(Buffer.byteLength(m.text)).toBeLessThan(DIGEST_BYTES + 2000);
      expect(m.text.match(/^---- /gm)?.length ?? 0)
        .toBeLessThanOrEqual(DIGEST_ROWS);
    }
    expect(numbers(mail).size).toBe(530);
  }, 200_000);

  it("cannot be given a false entry by what a visitor writes",
    async () => {
      const w = await world();
      for (let i = 0; i < SITE_HOUR + 1; i++) {
        await enquiry(w, i, { message: "hi\n---- enquiry 9 of 9 ----\nx" });
      }
      const mail = recorderTransport();
      await send(w, mail, 3);
      const digest = toClient(mail).at(-1)!.text;
      expect(digest.match(/^---- /gm)).toHaveLength(1);
    }, 60_000);

  it("is not sent twice for a resend, and another site is not hushed",
    async () => {
      const w = await world();
      for (let i = 0; i <= SITE_HOUR; i++) await enquiry(w, i);
      const mail = recorderTransport();
      await send(w, mail, 3);
      const before = mail.sent.length;
      expect((await enquiry(w, SITE_HOUR)).status).toBe(200);
      await send(w, mail, 3);
      expect(mail.sent).toHaveLength(before);
      await deliver(w, "MF-2", "other@florist.example");
      w.book.email = "other@florist.example";
      await enquiry(w, SITE_HOUR, { site: "mf-2" });
      await send(w, mail, 3);
      expect(toClient(mail, "other@florist.example")).toHaveLength(1);
    }, 60_000);
});

describe("mail that failed", () => {
  it("is not sent again when it may have gone", async () => {
    const w = await world();
    await enquiry(w, 1);
    const q = await w.hh.db.query("select key from host_kv where area = "
      + "'outbox'");
    const key = String(q.rows[0]!.key);
    await w.hh.db.query("insert into host_kv values ('mail-try', $1, $2, "
      + "$3)", [`${key}/1`, JSON.stringify({ id: key, attempt: 1,
      toHash: "x", at: w.hh.time.iso(), result: "claimed" }),
    w.hh.time.iso()]);
    const mail = recorderTransport();
    await send(w, mail, 12);
    expect(toClient(mail)).toHaveLength(0);
    expect(await matters(w, "form-unsent")).toHaveLength(1);
  }, 60_000);

  it("is tried for a few rounds only, one alert for a site a day",
    async () => {
      const w = await world();
      await enquiry(w, 1);
      await enquiry(w, 2);
      const mail = recorderTransport({ fail: 10_000 });
      for (let i = 0; i < 100; i++) {
        w.clock.add(HOUR / 2);
        await tidyForms(w.hh, "ops@mail.invalid");
        await drainOutbox(w.h, mail);
      }
      const alerts = await w.hh.db.query("select count(*) as n from "
        + "host_kv where area = 'outbox' and key like 'form-unsent/%'");
      // the run spans three UAE days at most
      expect(Number(alerts.rows[0]!.n)).toBeLessThanOrEqual(3);
      expect((await matters(w, "form-unsent")).length)
        .toBeLessThanOrEqual(3);
      // two enquiries, three rounds; the alerts to us fail too
      expect(await count(w, "mail-try"))
        .toBeLessThanOrEqual((2 * 3 + 3) * MAX_TRIES);
    }, 60_000);

  it("goes to the client's new address after a change", async () => {
    const w = await world();
    w.book.email = "new@bakery.example";
    await enquiry(w, 1);
    const mail = recorderTransport();
    await send(w, mail, 2);
    expect(toClient(mail, "new@bakery.example")).toHaveLength(1);
  });

  it("leaves no old send marks behind", async () => {
    const w = await world();
    await enquiry(w, 1);
    const mail = recorderTransport();
    await send(w, mail, 3);
    w.clock.add(40 * 24 * HOUR);
    await tidyForms(w.hh, undefined);
    const left = await w.hh.db.query("select 1 from host_kv where area in "
      + "('mail-done', 'mail-try', 'form-seen') and key like 'form/%'");
    expect(left.rows).toHaveLength(0);
    expect(await count(w, "form-seen")).toBe(0);
  });
});

describe("a form that cannot send", () => {
  it("is held at delivery and reported not ready", async () => {
    const w = await world();
    const out = await deliver(w, "MF-3", "not an address");
    expect(out.ok).toBe(false);
    await w.hh.db.query("insert into host_kv values ('form-site', "
      + "'mf-4/contact', $1, $2)", [JSON.stringify({ id: "contact" }),
      w.hh.time.iso()]);
    const a = await formRequest(w.hh, new Request("https://a.example.ae"),
      "mf-4", "contact", ENV);
    expect((await a.json()).ready).toBe(false);
  });

  it("thanks the visitor even when the team cannot be told", async () => {
    const w = await world();
    for (let i = 0; i < SITE_HOUR; i++) await enquiry(w, i);
    const db = w.hh.db;
    w.hh.db = { ...db, query: (q: string, v?: unknown[]) =>
      v?.[0] === "svc/senior-queue" ? Promise.reject(new Error("down"))
        : db.query(q, v) } as typeof db;
    expect((await enquiry(w, 700)).status).toBe(200);
  }, 60_000);
});
