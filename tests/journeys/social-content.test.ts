// The social content journey (LEDGER 4sy, 4re, 4rp, 4ry, 4rx): sign-up
// to delivery in English and Arabic. Part one walks the real sign-up
// and stops at the first step the code cannot take. Part two runs the
// order machine after that step on a fake clock, with the payment
// proven by a signed Stripe event through the real verify, the mail
// port as the queued messages, and the model's pictures as recorded
// stand-ins; the senior seat is the matter's seat of org/approvals.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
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
import {
  confirmSocialBrief, openSocialOrder, recordSocialAct, runJobs,
} from "../../packages/worker-service/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { readZip } from "../../packages/worker-service/src/zip-store";
import { contentZip } from "../../apps/web/src/server/content-zip";
import { stripePay } from "../../packages/pay-stripe/src";
import { serviceJobs } from "../../packages/host-prod/src";
import {
  appHasRoute, isHeldLine, LANGS, signedPaid, Trail, wired, type Lang,
} from "./kit";
import { payAndStart, signUp, world } from "./world";
import { whyNotShown } from "./why-shown";
import { sendMail } from "./mail";
import {
  briefByChat, fileForm, studyByStep, useBookBrief,
} from "./social-wire";
import { approveScripts } from "./social-writer";
import { piecesForPackage }
  from "../../packages/host-prod/src/social-form";

const AR = /[\u0600-\u06FF]/;
const HOUR = 3_600_000;

describe.each(LANGS)("social content journey (%s)", (lang: Lang) => {
  it("runs from sign-up on to the delivered zip, through the "
    + "production machine (seats scripted at the seat boundary)", async () => {
    const t = new Trail("social-content", lang, "SOC-AR");
    process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
      os.tmpdir(), "sj-zips-"));
    const w = await world({ social: true });
    const up = await signUp(w, "organic-social");
    if (!up.order) {
      t.stop("sign-up", "SOC-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}"`);
    }
    t.did("sign-up");
    const { client, order, job } = up as Required<typeof up>;
    // what the chat's hand-over files (W-C6): the order and its brief
    const rec = pgRecords(w.db, w.h.time.iso);
    await openSocialOrder(rec, { client, order: order.id,
      business: "Demo Bakery", count: 12, regulated: false });
    await confirmSocialBrief(rec, client, order.id, { business: "Demo Bakery",
      sector: "food", goals: "orders", tone: "warm", days: [],
      languages: ["en", "ar"] });
    // the joined front: the form filed once, the briefing chat over
    // the form record, the profile study as the order's step (4um)
    const f = await fileForm(w, client, order.id);
    expect(f.first.ok).toBe(true);
    expect(f.again).toMatchObject({ ok: false, code: "already-filed" });
    const chat = await briefByChat(w, client, order.id);
    expect(chat.said.every((r) => r.ok)).toBe(true);
    expect(chat.answers).toMatchObject({ music: "calm", voiceover: {
      dialect: "Modern Standard Arabic" } });
    t.did("form-and-chat");
    const study = await studyByStep(w, client, order.id);
    expect(study.done.ok).toBe(true);
    expect(study.record).toMatchObject({ state: "done" });
    expect((study.record as { report: { made: { total: number } } })
      .report.made.total).toBe(4);
    t.did("profile-study");
    const unit = await payAndStart(w, t, { client, order, job });
    if (unit.includes("no order machine")) {
      t.stop("making", "SOC-07", `no machine joined: ${unit.slice(0, 160)}`);
    }
    t.did("making");
    expect((await rec.get<{ paid: boolean }>("social-facts",
      `${client}/${order.id}`))?.paid).toBe(true);
    const tick = (hours: number) => runJobs(jobsEnv(w.h, w.wiring,
      "journey"), client, new Date(w.h.time.ms() + hours * HOUR)
      .toISOString());
    // the profile does not say who buys: the client is asked once, and
    // the order goes on after a day without an answer (4zd)
    expect((await queuedMessages(rec, client)).filter((m) =>
      m.key.endsWith("/buyer-ask"))).toHaveLength(1);
    w.clock.add(25 * HOUR);
    await tick(0);
    await approveScripts(rec, client, order.id,
      new Date(w.h.time.ms()).toISOString(), () => tick(0));
    // previews then, each with a link that is a route of the app
    const app = new URL("../../apps/web/src/app", import.meta.url).pathname;
    const previews = (await queuedMessages(rec, client))
      .filter((m) => m.kind === "preview");
    // the month is shown whole (4wm): one email for every piece
    expect(previews.length, await whyNotShown(rec,
      `${client}/${order.id}`)).toBe(1);
    for (const m of previews) {
      expect(m.link).toContain(`/client/month/${order.id}`);
      expect(appHasRoute(app, m.link!)).toBe(true);
      t.line("preview", m);
    }
    t.did("previews");
    // the client's acts: what the Messages tab writes (SOC-11, SOC-12)
    const at = new Date(w.h.time.ms()).toISOString();
    for (let i = 1; i <= 12; i++) {
      await recordSocialAct(rec, client, order.id,
        { piece: `p${i}`, kind: "approve" }, at);
    }
    t.did("client-acts");
    await tick(1); await tick(2);
    const d = await rec.get<{ name: string; ref: string; sha256: string }>(
      "social-delivery", `${client}/${order.id}`);
    expect(d?.sha256).toMatch(/^[0-9a-f]{64}$/);
    const bytes = readZip(client, d!.ref)!;
    expect(createHash("sha256").update(bytes).digest("hex"))
      .toBe(d!.sha256);
    expect((await queuedMessages(rec, client)).some((m) =>
      m.key === `social/${order.id}/delivery`)).toBe(true);
    // the kept zip is served by the download route of the app, to the
    // order's own client only (apps/web/tests/social-download.test.ts)
    expect(appHasRoute(app, `/client/messages/download/${order.id}/1`))
      .toBe(true);
    t.did("delivery");
    t.end();
  }, 120_000);
});

const piece = (id: string, day: string): SocialPiece => ({ id,
  kind: "post", platform: "instagram", day,
  caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
  // filed as made: a flagged stand-in is never shown to the client
  files: [`${id}.png`], standIn: false });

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
    + "approves by silence, a revision round, delivers", async () => {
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
      regulated: false, count: 3, business: "Demo Bakery",
      // these pieces are posts: the order bought says so (5dj)
      perPeriod: { static: 3 } };
    const acts: ClientAct[] = [];
    const log: string[] = [];
    // a signed-up client over the host's records, so that the runner's
    // own steps send the mail and silence reads a real send
    const w = await world();
    const { client } = await signUp(w, "organic-social");
    const records = pgRecords(w.db, w.h.time.iso);
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { socialOrders: ports(facts, acts, log) },
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          // the host's own records: delivery reads the talks open (4sm)
          list: w.h.ports.store.list.bind(w.h.ports.store),
          acquireRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } };
    const row = JOBS.find((j) => j.id === "social-order")!;
    let t = now0;
    const tick = async () => {
      w.clock.set(t);
      await socialOrderJobs(e as never, row, client,
        new Date(t).toISOString(), "Asia/Dubai");
      await sendMail(w);
    };
    const state = () => records.get<{ pieces: { id: string; status: string;
      approvedBy?: string }[]; done?: boolean }>("social-order",
      `${client}/o1`);
    // before payment nothing is made
    await tick();
    expect(log).toEqual([]);
    facts.paid = v.ok;
    t += HOUR; await tick();
    // the first set is made and judged by the senior seat at once
    expect(log.filter((l) => l.startsWith("senior")).length).toBe(3);
    const msgs = await queuedMessages(records, client);
    const previews = msgs.filter((m) => m.kind === "preview");
    // the month is shown whole (4wm): one email, three pieces waiting
    expect(previews).toHaveLength(1);
    expect((await state())!.pieces.map((x) => x.status))
      .toEqual(["waiting", "waiting", "waiting"]);
    for (const m of previews) {
      expect(m.link).toContain("/client/month/o1");
      expect(m[lang].length).toBeGreaterThan(0);
      // the month line is held in English until its Arabic is gated
      if (lang === "ar") expect(AR.test(m.ar) || isHeldLine(m.en))
        .toBe(true);
    }
    // the client approves p1 and asks a change to p2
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
    const kinds = (await queuedMessages(records, client)).map((m) => m.kind);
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
          // delivery reads the talks: none are open here
          list: async () => ({ ok: true, records: [] }),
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

describe("social content: one paid order from the form to the first set, "
  + "through the production route (GU_PROOF_FILE files the run)", () => {
  it("sizes the first set from the form, reads the brief from the "
    + "signed document, and keeps no price", async () => {
    const L: string[] = [];
    const say = (x: string) => { L.push(x); };
    process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
      os.tmpdir(), "sj-zips-"));
    const w = await world({ social: true });
    await useBookBrief(w);
    const up = await signUp(w, "organic-social");
    const { client, order, job } = up as Required<typeof up>;
    const rec = pgRecords(w.db, w.h.time.iso);
    say("door: production records on an in-process PostgreSQL; sign-up, "
      + "queue and order machine of the host (model steps recorded, 4sm)");
    const f = await fileForm(w, client, order.id);
    say(`form: first filing ok=${f.first.ok}; second ok=${f.again.ok} `
      + `(${(f.again as { code?: string }).code})`);
    const chat = await briefByChat(w, client, order.id);
    say(`chat: ${chat.said.length} turns ok=${chat.said.every((r) =>
      r.ok)}; answers ${JSON.stringify(chat.answers)}`);
    const st = await studyByStep(w, client, order.id);
    const rep = (st.record as { report: { made: object; bars: object[];
      opened: object[] } }).report;
    say(`study: ${st.record?.state}; made ${JSON.stringify(rep.made)
      .slice(0, 160)}; ${rep.bars.length} bar lines`);
    say(`pay and start: ${await payAndStart(w, { did: () => undefined },
      { client, order, job })}`);
    await runJobs(jobsEnv(w.h, w.wiring, "journey"), client,
      new Date(w.h.time.ms() + HOUR).toISOString());
    await approveScripts(rec, client, order.id,
      new Date(w.h.time.ms() + HOUR).toISOString(),
      () => runJobs(jobsEnv(w.h, w.wiring, "journey"), client,
        new Date(w.h.time.ms() + HOUR).toISOString()));
    const previews = (await queuedMessages(rec, client))
      .filter((m) => m.kind === "preview");
    say(`first set: ${previews.length} preview mail for the client; the `
      + `form's package 1 gives ${piecesForPackage(1, 31)} pieces`);
    const kept = JSON.stringify([chat.answers, st.record]);
    say(`no price in the form answers or the study: ${
      !/price|fils|aed/i.test(kept)}`);
    expect(previews, await whyNotShown(rec, `${client}/${order.id}`))
      .toHaveLength(1);
    const made = await rec.get<{ pieces: unknown[] }>("social-order",
      `${client}/${order.id}`);
    expect(made!.pieces).toHaveLength(piecesForPackage(1, 31));
    expect(kept).not.toMatch(/price|fils|aed/i);
    const out = process.env["GU_PROOF_FILE"];
    if (out) fs.writeFileSync(out, `${L.join("\n")}\n`);
  }, 300_000);
});
