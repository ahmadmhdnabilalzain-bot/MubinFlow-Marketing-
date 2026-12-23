// A client site hosted elsewhere: its delivered copy posts to our
// receiver, which keeps the enquiry for the mail sender and says
// "sent" only once it is kept.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { recorderTransport } from "../src/mail-transport";
import { formRequest, receiveSite, SITE_DAY, SITE_HOUR,
  tidyForms }
  from "../src/form-receiver";
import { drainOutbox } from "../src/runner-mail";
import { CLIENT, freshDb, hand, host } from "./kit";

const ENV = { MARKETING_BASE_PATH: "", MAIL_PROVIDER_URL:
  "https://mail.invalid/send", MAIL_FROM: "a@mail.invalid" };
const PAGE = `<meta content="connect-src 'self' blob:; form-action 'self'">`
  + `<form id="contact" action="/api/forms/contact" method="post"></form>`;
const bytes = (s: string) => new TextEncoder().encode(s);
const str = (b: Uint8Array) => new TextDecoder().decode(b);

async function world() {
  // daytime in the Gulf: client mail is not held
  const clock = hand(Date.UTC(2026, 11, 7, 9));
  const h = await host(await freshDb(), { now: clock });
  const hh = { db: h.db, time: h.time, host: h,
    config: { app: { origin: "https://app.example.ae" } } };
  return { h, hh, clock };
}

const deliver = (hh: Awaited<ReturnType<typeof world>>["hh"],
  email: string | null = "owner@bakery.example") => receiveSite(hh, {
  client: CLIENT, job: "MF-1", email: async () => email,
  orderDir: fs.mkdtempSync(path.join(os.tmpdir(), "rx-")),
  files: [{ path: "contact.html", bytes: bytes(PAGE) }] }, ENV);

let n = 0;
const post = (over: Record<string, string> = {}, accept = "*/*") =>
  new Request("https://app.example.ae/forms/mf-1/contact", {
    method: "POST", headers: { accept, "x-forwarded-for": `10.0.0.${++n}`,
      "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ formId: "contact", lang: "en",
      submissionId: "sub-0000-0001", name: "Amal Haddad",
      email: "amal@customers.example", message: "Do you deliver?",
      consent: "yes", filledMs: "9000", website: "", ...over }) });

const rows = async (hh: { db: { query: (q: string) => Promise<{
  rows: Record<string, unknown>[] }> } }) => (await hh.db.query(
  "select key, value from host_kv where area = 'outbox'")).rows;

const send = async (w: Awaited<ReturnType<typeof world>>, r: Request) => {
  const a = await formRequest(w.hh, r, "mf-1", "contact", ENV);
  return { status: a.status, cors: a.headers.get(
    "access-control-allow-origin"), text: await a.text() };
};

describe("the form receiver", () => {
  it("points the delivered pages at the receiver", async () => {
    const { hh } = await world();
    const out = await deliver(hh);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const html = str(out.files[0]!.bytes);
    expect(html).toContain(
      'action="https://app.example.ae/forms/mf-1/contact"');
    expect(html).toContain("form-action 'self' https://app.example.ae");
    expect(html).toContain("connect-src 'self' https://app.example.ae");
  });

  it("holds a site with a form and no mailbox", async () => {
    const { hh } = await world();
    expect((await deliver(hh, null)).ok).toBe(false);
  });

  it("keeps an enquiry, mails it to the client, removes the copy",
    async () => {
      const w = await world();
      await deliver(w.hh);
      const a = await send(w, post());
      expect(a.status).toBe(200);
      expect(JSON.parse(a.text).ok).toBe(true);
      expect(a.cors).toBe("*");
      await send(w, post());
      expect(await rows(w.hh)).toHaveLength(1);
      const mail = recorderTransport();
      await drainOutbox(w.h, mail);
      expect(mail.sent.map((m) => m.to)).toEqual(["owner@bakery.example"]);
      expect(mail.sent[0]!.text).toContain("Do you deliver?");
      await tidyForms(w.hh, undefined);
      expect(await rows(w.hh)).toHaveLength(0);
    });

  it("keeps an enquiry the mail provider refused, and tries again",
    async () => {
      const w = await world();
      await deliver(w.hh);
      await send(w, post());
      const mail = recorderTransport({ fail: 5 });
      for (let i = 0; i < 6; i++) {
        await drainOutbox(w.h, mail);
        w.clock.add(60 * 60_000);
      }
      expect(mail.sent).toHaveLength(0);
      w.clock.add(2 * 3_600_000);
      expect((await tidyForms(w.hh, "ops@mail.invalid")).requeued).toBe(1);
      await drainOutbox(w.h, mail);
      expect(mail.sent.map((m) => m.to)).toContain("owner@bakery.example");
    });

  it("shows failed when the database cannot keep it", async () => {
    const w = await world();
    await deliver(w.hh);
    const db = w.hh.db;
    const broken = { ...w.hh, db: { ...db, query: (q: string,
      v?: unknown[]) => q.includes("'outbox'")
      ? Promise.reject(new Error("down")) : db.query(q, v) } };
    const a = await formRequest(broken as never, post(), "mf-1",
      "contact", ENV);
    expect(a.status).toBe(422);
    expect((await a.json()).code).toBe("held");
  });

  it("says when it is not ready, and refuses an unknown form",
    async () => {
      const w = await world();
      const get = () => new Request("https://app.example.ae/forms/x/y");
      const before = await (await formRequest(w.hh, get(), "mf-1",
        "contact", ENV)).json();
      expect(before.ready).toBe(false);
      expect((await send(w, post())).status).toBe(404);
      await deliver(w.hh);
      const after = await (await formRequest(w.hh, get(), "mf-1",
        "contact", ENV)).json();
      expect(after).toMatchObject({ handler: "mf-form-server",
        ready: true });
    });

  it("takes a post made without the script and answers with a page",
    async () => {
      const w = await world();
      await deliver(w.hh);
      const a = await send(w, post({ formId: "", submissionId: "",
        filledMs: "", lang: "" }, "text/html"));
      expect(a.status).toBe(200);
      expect(a.text).toContain("<p>Thank you.");
    });

  it("reads the address our proxy added, not the one a sender wrote",
    async () => {
      const w = await world();
      await deliver(w.hh);
      const codes: number[] = [];
      for (let i = 0; i < 7; i++) {
        const r = post({ submissionId: `sub-spoof-000${i}` });
        r.headers.set("x-forwarded-for", `9.9.9.${i}, 203.0.113.7`);
        codes.push((await send(w, r)).status);
      }
      expect(codes).toEqual([200, 200, 200, 200, 200, 429, 429]);
    });

  it("caps a site however many addresses send, and says try later",
    async () => {
      const w = await world();
      await deliver(w.hh);
      const one = (i: number) => send(w,
        post({ submissionId: `sub-flood-${1000 + i}` }));
      for (let i = 0; i < SITE_HOUR; i++) {
        expect((await one(i)).status).toBe(200);
      }
      const over = await one(SITE_HOUR);
      expect(over.status).toBe(429);
      expect(JSON.parse(over.text)).toMatchObject({ ok: false,
        code: "rate-limited" });
      expect(JSON.parse(over.text).notice).toMatch(/again/);
      expect(await rows(w.hh)).toHaveLength(SITE_HOUR);
      w.clock.add(3_600_000);
      expect((await one(SITE_HOUR)).status).toBe(200);
    }, 60_000);

  it("caps a site for the day as well", async () => {
    const w = await world();
    await deliver(w.hh);
    let taken = 0;
    for (let i = 0; i < SITE_DAY + 1; i++) {
      if (i % SITE_HOUR === 0) w.clock.add(3_600_000);
      const a = await send(w, post({ submissionId: `sub-day-${2000 + i}` }));
      if (a.status === 200) taken++;
    }
    expect(taken).toBe(SITE_DAY);
  }, 60_000);

  it("refuses a card number and keeps nothing", async () => {
    const w = await world();
    await deliver(w.hh);
    const a = await send(w, post({ message: "4111 1111 1111 1111" }));
    expect(JSON.parse(a.text).code).toBe("card-number");
    expect(await rows(w.hh)).toHaveLength(0);
  });
});
