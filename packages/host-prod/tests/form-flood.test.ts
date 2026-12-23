// A busy day loses no enquiry, and a flood does not fill the client's
// mailbox: past a site's ceiling each one is kept and thanked, sent in
// one digest an hour, and our team is told to look.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { listQueue } from "../src/team-queue";
import { pgRecords } from "../src/kv";
import { SITE_HARD, SITE_HOUR } from "../src/form-overflow";
import { formRequest, receiveSite, tidyForms } from "../src/form-receiver";
import { recorderTransport } from "../src/mail-transport";
import { drainOutbox } from "../src/runner-mail";
import { CLIENT, freshDb, hand, host } from "./kit";

const ENV = { MARKETING_BASE_PATH: "" };
const HOUR = 3_600_000;

async function world() {
  const clock = hand(Date.UTC(2026, 11, 7, 6));
  const h = await host(await freshDb(), { now: clock });
  const hh = { db: h.db, time: h.time,
    config: { app: { origin: "https://app.example.ae" } } };
  await receiveSite(hh, { client: CLIENT, job: "MF-1",
    email: async () => "owner@bakery.example",
    orderDir: fs.mkdtempSync(path.join(os.tmpdir(), "rx-")),
    files: [{ path: "c.html", bytes: new TextEncoder().encode(
      `<form action="/api/forms/contact" method="post"></form>`) }] }, ENV);
  return { h, hh, clock };
}
type World = Awaited<ReturnType<typeof world>>;

/** The `i`th enquiry, each from an address of its own. */
async function enquiry(w: World, i: number) {
  const r = await formRequest(w.hh, new Request("https://a.example.ae/f", {
    method: "POST", headers: { accept: "*/*",
      "x-forwarded-for": `10.${i >> 8}.${i & 255}.1`,
      "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ formId: "contact", lang: "en",
      submissionId: `sub-flood-${100000 + i}`, name: "Amal Haddad",
      email: `v${i}@customers.example`, message: `enquiry ${i};`,
      consent: "yes", filledMs: "9000", website: "" }) }),
  "mf-1", "contact", ENV);
  return { status: r.status, body: await r.json() as
    { ok: boolean; notice?: string } };
}

/** Sends what is queued until nothing is left, an hour at a time. */
async function send(w: World, mail: ReturnType<typeof recorderTransport>) {
  for (let hour = 0; hour < 30; hour++) {
    w.clock.add(HOUR);
    await tidyForms(w.hh, "ops@mail.invalid");
    for (let i = 0; i < 4; i++) await drainOutbox(w.h, mail);
  }
}

const toClient = (mail: ReturnType<typeof recorderTransport>) =>
  mail.sent.filter((m) => m.to === "owner@bakery.example");
const numbers = (mail: ReturnType<typeof recorderTransport>) => new Set(
  toClient(mail).flatMap((m) => [...m.text.matchAll(/enquiry (\d+);/g)]
    .map((x) => Number(x[1]))));
const floods = async (w: World) => (await listQueue(pgRecords(w.hh.db,
  w.hh.time.iso))).filter((q) => q.kind === "form-flood");

describe("a busy form", () => {
  it("loses none of 150 enquiries in a day", async () => {
    const w = await world();
    for (let i = 0; i < 150; i++) {
      const a = await enquiry(w, i);
      expect(a.status).toBe(200);
      expect(a.body.notice).toMatch(/Thank you/);
    }
    const mail = recorderTransport();
    await send(w, mail);
    expect(numbers(mail).size).toBe(150);
    expect(toClient(mail)).toHaveLength(SITE_HOUR + 1);
    expect(toClient(mail).at(-1)!.text).toContain("120 more enquiries");
    expect(await floods(w)).toHaveLength(1);
  }, 200_000);

  it("keeps a flood of 5,000 out of the inbox and refuses only past "
    + "the hard ceiling, telling the team", async () => {
    const w = await world();
    let taken = 0, refused = 0;
    for (let i = 0; i < 5000; i++) {
      const a = await enquiry(w, i);
      if (a.status === 200) taken++;
      else {
        refused++;
        expect(a.status).toBe(429);
        expect(a.body.notice).toMatch(/again/);
      }
    }
    expect([taken, refused]).toEqual([SITE_HARD, 5000 - SITE_HARD]);
    const mail = recorderTransport();
    await send(w, mail);
    expect(toClient(mail).length).toBeLessThanOrEqual(SITE_HOUR + 1);
    expect(numbers(mail).size).toBe(SITE_HARD);
    const told = await floods(w);
    expect(told).toHaveLength(2);
    expect(told.flatMap((q) => q.reasons).join()).toMatch(/refus/);
  }, 600_000);
});
