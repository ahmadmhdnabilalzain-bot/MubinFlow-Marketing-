// Shared by the form tests: a host with one delivered site, a visitor's
// post from a chosen address, and the mail sender run for some hours.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { formRequest, receiveSite } from "../src/form-receiver";
import { tidyForms } from "../src/form-tidy";
import { pgRecords } from "../src/kv";
import { recorderTransport } from "../src/mail-transport";
import { drainOutbox } from "../src/runner-mail";
import { listQueue } from "../src/team-queue";
import { CLIENT, freshDb, hand, host } from "./kit";

export const ENV = { MARKETING_BASE_PATH: "" };
export const HOUR = 3_600_000;
export const OWNER = "owner@bakery.example";
const PAGE = `<form action="/api/forms/contact" method="post"></form>`;

// the minute limit is the process's own: each world sends from its own
let worlds = 0;

export async function world(start = Date.UTC(2026, 11, 7, 6)) {
  const clock = hand(start);
  const h = await host(await freshDb(), { now: clock });
  const book = { email: OWNER };
  const hh = { db: h.db, time: h.time,
    emailOf: async () => book.email,
    config: { app: { origin: "https://app.example.ae" } } };
  const w = { h, hh, clock, book, net: ++worlds };
  await deliver(w, "MF-1");
  return w;
}
export type World = Awaited<ReturnType<typeof world>>;

export const deliver = (w: { hh: Parameters<typeof receiveSite>[0] },
  job: string, email = OWNER, named: string | null = null) =>
  receiveSite(w.hh, { client: CLIENT, job, named, email: async () => email,
  orderDir: fs.mkdtempSync(path.join(os.tmpdir(), "rx-")),
  files: [{ path: "c.html", bytes: new TextEncoder().encode(PAGE) }] },
ENV);

export type Sending = { ip?: string; site?: string; message?: string };

/** The `i`th enquiry; each from an address of its own unless given. */
export async function enquiry(w: World, i: number, o: Sending = {}) {
  const r = await formRequest(w.hh, new Request("https://a.example.ae/f", {
    method: "POST", headers: { accept: "*/*",
      "x-forwarded-for": o.ip ?? `${20 + w.net}.${i >> 8}.${i & 255}.1`,
      "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ formId: "contact", lang: "en",
      submissionId: `sub-flood-${100000 + i}`, name: "Amal Haddad",
      email: `v${i}@customers.example`,
      message: o.message ?? `enquiry ${i};`,
      consent: "yes", filledMs: "9000", website: "" }) }),
  o.site ?? "mf-1", "contact", ENV);
  return { status: r.status, body: await r.json() as
    { ok: boolean; code?: string; notice?: string } };
}

export type Mail = ReturnType<typeof recorderTransport>;

/** Runs the sender and the tidy step, an hour at a time. */
export async function send(w: World, mail: Mail, hours = 30) {
  for (let hour = 0; hour < hours; hour++) {
    w.clock.add(HOUR);
    await tidyForms(w.hh, "ops@mail.invalid");
    for (let i = 0; i < 4; i++) await drainOutbox(w.h, mail);
  }
}

export const toClient = (mail: Mail, to = OWNER) =>
  mail.sent.filter((m) => m.to === to);

export const numbers = (mail: Mail) => new Set(toClient(mail).flatMap((m) =>
  [...m.text.matchAll(/enquiry (\d+);/g)].map((x) => Number(x[1]))));

export const matters = async (w: World, kind: string) => (await listQueue(
  pgRecords(w.hh.db, w.hh.time.iso))).filter((q) => q.kind === kind);

export const count = async (w: World, area: string) => Number((await w.hh.db
  .query("select count(*) as n from host_kv where area = $1", [area]))
  .rows[0]?.n);
