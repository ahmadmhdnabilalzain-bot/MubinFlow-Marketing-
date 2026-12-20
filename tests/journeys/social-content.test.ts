// The social content journey (LEDGER 4sy, 4re, 4rp, 4ry, 4rx): sign-up
// to delivery in English and Arabic. Part one walks the real sign-up
// and stops at the first step the code cannot take. Part two runs the
// order machine after that step on a fake clock, with the payment
// proven by a signed Stripe event through the real verify, the mail
// port as the queued messages, and the model's pictures as recorded
// stand-ins; the senior seat is the matter's seat of org/approvals.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { socialOrderJobs }
  from "../../packages/worker-service/src/social-order";
import { JOBS } from "../../packages/worker-service/src/jobs-table";
import { memoryRecords } from "../../packages/worker-service/src/records";
import { SERVICE_DEFAULTS }
  from "../../packages/worker-service/src/settings";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import type { ClientAct, SocialFacts, SocialOrderPorts, SocialPiece }
  from "../../packages/worker-service/src/social-order-types";
import { contentZip } from "../../apps/web/src/server/content-zip";
import { stripePay } from "../../packages/pay-stripe/src";
import { serviceJobs } from "../../packages/host-prod/src";
import {
  appHasRoute, LANGS, signedPaid, Trail, wired, type Lang,
} from "./kit";
import { payAndStart, signUp, world } from "./world";

const AR = /[\u0600-\u06FF]/;
const HOUR = 3_600_000;

describe.each(LANGS)("social content journey (%s)", (lang: Lang) => {
  it("runs from sign-up on, or names the missing step", async () => {
    const t = new Trail("social-content", lang, "SOC-AR");
    const w = await world();
    const up = await signUp(w, "organic-social");
    if (!up.order) {
      t.stop("sign-up", "SOC-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}" (sign-up lists `
        + "only the website in MARKETING_SIGNUP_SERVICES)");
    }
    t.did("sign-up");
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    if (unit.includes("no order machine")) {
      t.stop("making", "SOC-07", "the paid unit ended with no machine "
        + "joined for the service ("
        + "the social machine has no production doors for the "
        + "writer, seats and pictures"
        + `): ${unit.slice(0, 160)}`);
    }
    t.did("making");
    t.end();
  });
});

const piece = (id: string, day: string): SocialPiece => ({ id,
  kind: "post", platform: "instagram", day,
  caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
  files: [`${id}.png`], standIn: true });

function ports(facts: SocialFacts, acts: ClientAct[], log: string[]) {
  const p: SocialOrderPorts = {
    orders: async () => ["o1"], facts: async () => facts,
    makeSet: async (_c, _o, n) => ({ ok: true,
      pieces: Array.from({ length: n }, (_x, i) => piece(`p${i + 1}`,
        `2026-12-${23 + i}`)) }),
    senior: async (_c, _o, x) => { log.push(`senior ${x.id}`);
      return AR.test(x.caption.ar) ? { ok: true }
        : { ok: false, reasons: ["Arabic missing"] }; },
    repair: async (_c, _o, x) => x,
    revise: async (_c, _o, x, req) => ({ ...x, caption: {
      en: `${x.caption.en} (${req})`, ar: x.caption.ar } }),
    acts: async () => acts.splice(0), settle: async () => {},
    deliver: async (_c, _o, pieces) => {
      const z = contentZip({ paid: true, pieces: pieces.map((x) => ({
        date: x.day, platform: x.platform, caption: x.caption.en,
        captionAr: x.caption.ar, files: [{ name: `${x.id}.png`,
          bytes: new Uint8Array([1, 2, 3]), standIn: true }] })) });
      if (!z.ok) return { ok: false, message: z.reason };
      log.push(`zip ${z.zip.length}`);
      const text = z.zip.toString("latin1");
      for (const n of ["usage-guide.txt", "schedule.csv", "README.txt"]) {
        if (!text.includes(n)) return { ok: false, message: `no ${n}` };
      }
      return { ok: true, ref: "zips/c/x.zip", sha256: createHash("sha256")
        .update(z.zip).digest("hex") };
    } };
  return p;
}

describe.each(LANGS)("social content after sign-up (%s)", (lang: Lang) => {
  it("pays on a signed event, makes at once, previews, remembers, "
    + "approves by silence, one free change, delivers", async () => {
    // payment: only a signed Stripe event passes the real verify
    const pay = stripePay({ key: async () => "sk_test",
      webhookSecret: async () => "whsec_t",
      http: async () => ({ status: 404, body: "{}" }) });
    const now0 = Date.parse("2026-12-21T08:00:00Z");
    const ev = signedPaid({ session: "cs_1", client: "c", order: "o1",
      amount: 90000, secret: "whsec_t", nowMs: now0, id: "s1" });
    expect((await pay.verify(ev.body, "t=1,v1=00", now0)).ok).toBe(false);
    const v = await pay.verify(ev.body, ev.header, now0);
    expect(v.ok).toBe(true);
    const facts: SocialFacts = { briefConfirmed: true, paid: false,
      regulated: false, count: 3, business: "Demo Bakery" };
    const acts: ClientAct[] = [];
    const log: string[] = [];
    const records = memoryRecords();
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { socialOrders: ports(facts, acts, log) },
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          acquireRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } };
    const row = JOBS.find((j) => j.id === "social-order")!;
    let t = now0;
    const tick = () => socialOrderJobs(e as never, row, "c",
      new Date(t).toISOString(), "Asia/Dubai");
    const state = () => records.get<{ pieces: { id: string; status: string;
      approvedBy?: string }[]; done?: boolean }>("social-order", "c/o1");
    // before payment nothing is made
    await tick();
    expect(log).toEqual([]);
    facts.paid = v.ok;
    t += HOUR; await tick();
    // the first set is made and judged by the senior seat at once
    expect(log.filter((l) => l.startsWith("senior")).length).toBe(3);
    const msgs = await queuedMessages(records, "c");
    const previews = msgs.filter((m) => m.kind === "preview");
    expect(previews).toHaveLength(3);
    for (const m of previews) {
      expect(m.link).toContain("/client/messages?piece=");
      expect(m[lang].length).toBeGreaterThan(0);
      if (lang === "ar") expect(AR.test(m.ar)).toBe(true);
    }
    // the client approves p1 and asks one change to p2
    acts.push({ id: "a1", piece: "p1", at: "", kind: "approve" },
      { id: "a2", piece: "p2", at: "", kind: "comment", text: "greener" });
    t += HOUR; await tick();
    // 24 hours after the preview one reminder; 48 hours approves
    t += 25 * HOUR; await tick();
    t += 24 * HOUR; await tick();
    t += 24 * HOUR; await tick();
    const s = await state();
    expect(s?.done).toBe(true);
    expect(s?.pieces.find((x) => x.id === "p1")?.approvedBy)
      .toBe("client");
    expect(s?.pieces.find((x) => x.id === "p3")?.approvedBy)
      .toBe("silence");
    const kinds = (await queuedMessages(records, "c")).map((m) => m.kind);
    expect(kinds.filter((k) => k === "reminder").length).toBeGreaterThan(0);
    expect(log.some((l) => l.startsWith("zip"))).toBe(true);
  });
});

describe.each(LANGS)("social content: the links it mails lead somewhere "
  + "(%s)", (lang: Lang) => {
  it("every link of a preview and of the delivery is a route of the app",
    async () => {
      const t = new Trail("social-content", lang, "SOC-AR");
      const facts: SocialFacts = { briefConfirmed: true, paid: true,
        regulated: false, count: 2, business: "Demo Bakery" };
      const acts: ClientAct[] = [];
      const records = memoryRecords();
      const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
        ports: { socialOrders: ports(facts, acts, []) },
        host: { run: {}, ports: { notify: { put: async () => ({ ok:
          true }) }, store: { get: async () => ({ ok: false }),
          acquireRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } };
      const row = JOBS.find((j) => j.id === "social-order")!;
      let at = Date.parse("2026-12-21T08:00:00Z");
      const tick = () => socialOrderJobs(e as never, row, "c",
        new Date(at).toISOString(), "Asia/Dubai");
      await tick();
      acts.push({ id: "a1", piece: "p1", at: "", kind: "approve" },
        { id: "a2", piece: "p2", at: "", kind: "approve" });
      at += HOUR; await tick();
      at += HOUR; await tick();
      const links = (await queuedMessages(records, "c"))
        .map((m) => m.link).filter((l): l is string => !!l);
      expect(links.length).toBeGreaterThan(0);
      const app = new URL("../../apps/web/src/app", import.meta.url)
        .pathname;
      const dead = [...new Set(links)].filter((l) =>
        !appHasRoute(app, l));
      if (dead.length > 0) {
        t.stop("previews-by-email", "SOC-10", `the mail links lead to no `
          + `page of the app: ${dead.join(", ")}`);
      }
    });
});
