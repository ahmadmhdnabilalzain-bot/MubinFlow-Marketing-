// A client with no host (LEDGER 4qt): we never host, so the site goes
// out as a zip, the order closes on our side, a follow-up "no host
// yet" is raised, and our own client record holds the whole history.
import { passRound } from "./adjust-kit";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  marketingClientArabicLines, marketingClientArabicShown,
  marketingClientLine,
} from "@payroll/contract";
import { filedArabic } from "../../../../org/client-arabic/lines";
import { describe, expect, it } from "vitest";
import {
  marketingAskAdjustment, marketingClientRecord, marketingDeliverZip,
  marketingFollowUpTick,
  marketingHostingAnswered, marketingLogEvent, marketingRecordHosting,
} from "../../src/marketing";
import {
  agent, C, client, ready, readZip, reportsFor, RIGHTS, SITE, W, world,
} from "./zip-kit";

// 4rz: we guide; we never connect, host, sell or register for a client.
const OFFER = new RegExp("we (?:will |can |also )?(?:connect|host|sell|"
  + "register)|buy (?:it |them )?from us|\\bour hosting|connect it for you",
"i");
const keep = (store: Map<string, Buffer>) =>
  (name: string, bytes: Buffer) => { store.set(name, bytes);
    return `deliveries/${name}`; };
const deliver = (w: W, kept = new Map<string, Buffer>()) =>
  marketingDeliverZip(w.env, agent, { client: C, job: w.job,
    version: 1, name: "Rimal Cafe", files: SITE,
    reports: reportsFor(), rights: RIGHTS, pageRate: async () => [],
    keep: keep(kept) });
const none = (w: W) => marketingRecordHosting(w.env, { client: C,
  jobNumber: w.job, host: "none-yet",
    domain: "demo-bakery.ae",
    registrar: "not yet chosen",
  dnsHolder: "unknown", at: w.now(), by: client });

describe("4tc: the handover waits for the domain", () => {
  it("no domain named: refused, the client told once, in both "
    + "languages", async () => {
    const w = await world();
    await ready(w);
    for (let n = 0; n < 2; n += 1) {
      const d = await deliver(w);
      expect(!d.ok && d.code).toBe("origin-unknown");
      expect(d.ok ? "" : d.message).toContain("address is not known");
    }
    const sent = await w.store.list(C, "client-message");
    const rows = sent.ok ? sent.records.map((x) => x.record) : [];
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ reason: "origin-needed",
      state: "queued", direction: "out" });
    expect(rows[0]?.text)
      .toEqual(marketingClientLine("handover.originNeeded"));
    expect(rows[0]?.text.en).toMatch(/domain name/);
    expect(filedArabic("handover.originNeeded")).toMatch(/[\u0600-\u06FF]/);
    expect(marketingClientArabicLines("handover").length).toBeGreaterThan(0);
  });
  it("a talk between agents not confirmed holds the zip", async () => {
    const w = await world();
    await ready(w);
    await none(w);
    const at = w.now();
    await w.store.create(C, "consult", { id: "k9", client: C,
      channel: "consult", asker: "copywriter", to: "web-developer",
      jobNumber: w.job,
      askerTask: "t1", consultTask: "t2", n: 1, question: "Which?",
      state: "open", askedAt: at,
      turns: [{ by: "copywriter", kind: "ask", text: "Which?", at }] });
    const d = await deliver(w);
    expect(d.ok ? "" : d.message).toContain("k9");
  });
  it("a host of none and a domain named: the handover goes", async () => {
    const w = await world();
    await ready(w); await none(w);
    const d = await deliver(w);
    expect(d.ok ? "" : d.message).toBe("");
  });
  it("a domain named later lifts the refusal", async () => {
    const w = await world();
    await ready(w);
    expect((await deliver(w)).ok).toBe(false);
    await none(w);
    expect((await deliver(w)).ok).toBe(true);
  });
});

describe("4qt: delivery to a client with no host", () => {
  it("4qt: a delivered order with no host has a zip, a closed state "
    + "and an open follow-up", async () => {
    const w = await world();
    await ready(w); await none(w);
    const kept = new Map<string, Buffer>();
    const d = await deliver(w, kept);
    expect(d.ok ? "" : d.message).toBe("");
    const zip = readZip(kept.get("C-0042-J001-v1.zip") as Buffer);
    // 4rx: the set-up guide is part of every website zip.
    expect([...zip.keys()].filter((k) => !k.startsWith("guide/")))
      .toEqual(["index.html", "assets/app.css", "assets/logo.svg",
        "reports/LICENCE.txt", "reports/scan-report.md",
        "reports/audit-ai-visibility-schema.md", "README.txt"]);
    expect(zip.has("guide/index.html")).toBe(true);
    const r = await marketingClientRecord(w.store, C);
    if (!r.ok) throw new Error(r.message);
    const o = r.record.orders[0];
    expect(o?.state).toBe("closed");
    expect(o?.deliveries).toHaveLength(1);
    expect(r.record.openFollowUps.map((f) => f.kind))
      .toEqual(["no-host-yet"]);
    expect(r.record.messages.map((m) => m.reason)).toEqual(["delivery"]);
  });
  it("4qt: nothing waits on the client getting a host", async () => {
    const w = await world();
    await ready(w);
    await none(w);
    const d = await deliver(w);
    expect(d.ok ? "" : d.message).toBe("");
    const end = await marketingLogEvent(w.env, { client: C, job: w.job,
      by: agent, kind: "closed", what: "again" });
    expect(end.ok ? "" : end.code).toBe("job-closed");
  });
  it("4qt: the zip README says it in English and Arabic and lists "
    + "what is inside", async () => {
    const w = await world();
    await ready(w);
    await none(w);
    const kept = new Map<string, Buffer>();
    await deliver(w, kept);
    const readme = readZip(kept.get("C-0042-J001-v1.zip") as Buffer)
      .get("README.txt") as string;
    expect(readme).toContain("This is your website. The guide folder "
      + "shows, step by step, how to put it online with your own domain "
      + "name and hosting. For any question, contact support.");
    expect(readme).not.toMatch(OFFER);
    // 4me: the Arabic half is written only once its group has a record.
    expect(/[\u0600-\u06FF]/.test(readme)).toBe(
      marketingClientArabicShown("zip"));
    expect(readme).toContain("What is inside:");
    expect(readme).toContain("assets/logo.svg");
    expect(readme).not.toMatch(/we host|our hosting/i);
  });
  it("4qt: no zip until the client approved and the site bar passed",
    async () => {
      const w = await world();
      const d = await deliver(w);
      expect(d.ok ? "" : d.message).toContain("has not approved");
    });
  it("4qt: a client who named a host gets it connected, not a zip",
    async () => {
      const w = await world();
      await ready(w);
      await none(w);
      await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
        host: "cpanel", registrar: "A UAE registrar",
        domain: "rimal.example", dnsHolder: "uae-registrar",
        at: w.now(), by: client });
      const d = await deliver(w);
      expect(d.ok ? "" : d.code).toBe("has-host");
    });
});

describe("4qt: the follow-up and the link-up", () => {
  it("4qt: reminders queue after 30 and 90 days, once, and send "
    + "nothing", async () => {
    const w = await world();
    await ready(w); await none(w); await deliver(w);
    const day = 86_400_000;
    expect((await marketingFollowUpTick(w.env, C))).toMatchObject(
      { ok: true, queued: [] });
    w.jump(31 * day);
    expect(await marketingFollowUpTick(w.env, C)).toMatchObject(
      { ok: true, queued: ["C-0042-J001/no-host-yet/reminder-30"] });
    expect(await marketingFollowUpTick(w.env, C)).toMatchObject(
      { queued: [] });
    w.jump(60 * day);
    expect(await marketingFollowUpTick(w.env, C)).toMatchObject(
      { queued: ["C-0042-J001/no-host-yet/reminder-90"] });
    const r = await marketingClientRecord(w.store, C);
    if (!r.ok) throw new Error(r.message);
    const out = r.record.messages.filter((m) => m.direction === "out");
    expect(out.map((m) => `${m.reason}:${m.state}`)).toEqual(
      ["delivery:queued", "reminder-30:queued", "reminder-90:queued"]);
  });
  it("4qt: naming a host later closes the follow-up and stops the "
    + "reminders", async () => {
    const w = await world();
    await ready(w); await none(w); await deliver(w);
    const a = await marketingHostingAnswered(w.env, C, w.job, client,
      { host: "cloudflare", registrar: "Cloudflare",
        domain: "rimal.example", dnsHolder: "cloudflare" });
    expect(a.ok ? "" : a.message).toBe("");
    w.jump(40 * 86_400_000);
    expect(await marketingFollowUpTick(w.env, C)).toMatchObject(
      { queued: [] });
    const r = await marketingClientRecord(w.store, C);
    if (!r.ok) throw new Error(r.message);
    expect(r.record.openFollowUps).toEqual([]);
    expect(r.record.followUps[0]?.closedBy).toBe("client:owner");
    expect(r.record.orders[0]?.host).toBe("cloudflare");
  });
});

describe("4qt: our own client record", () => {
  it("4qt: the client record holds the full history of a scenario "
    + "order", async () => {
    const w = await world();
    await ready(w, async () => {
      await marketingAskAdjustment(w.env, client, { client: C,
        jobNumber: w.job, request: "Make the phone number bigger" });
      await passRound(w.env,
      { client: C,
        jobNumber: w.job, round: 1 }, "Phone number set larger");
    });
    await none(w);
    const d = await deliver(w);
    expect(d.ok ? "" : d.message).toBe("");
    const r = await marketingClientRecord(w.store, C);
    if (!r.ok) throw new Error(r.message);
    const o = r.record.orders[0];
    const kinds = o?.history.map((e) => e.kind) ?? [];
    for (const k of ["opened", "adjustment", "client-approval",
      "delivered", "follow-up", "closed"]) expect(kinds).toContain(k);
    expect(o?.revisions.used).toBe(1);
    expect(o?.deliveries[0]).toMatchObject({ name: "C-0042-J001-v1.zip" });
    expect(o?.linkUp).toEqual({ via: "hosting-answer", job: w.job });
    expect(r.record.number).toBe("C-0042");
    expect(r.record.messages).toHaveLength(1);
    expect(r.record.openFollowUps).toHaveLength(1);
  });
});

describe("4qw: the phone is kept in the record only", () => {
  it("4qw: the client record keeps the phone; no phone sign-in path "
    + "exists", async () => {
    const w = await world();
    const base = { client: C, business: "Rimal Cafe",
      email: "layla@rimal.example", createdAt: w.now() };
    const bad = await w.store.create(C, "signup-account",
      { ...base, mobile: "+971112345" });
    expect(bad.ok).toBe(false);
    const ok = await w.store.create(C, "signup-account",
      { ...base, mobile: "+971501234567" });
    expect(ok.ok).toBe(true);
    const r = await marketingClientRecord(w.store, C);
    if (!r.ok) throw new Error(r.message);
    expect(r.record.contact).toEqual({ email: "layla@rimal.example",
      phone: "+971501234567" });
    const dir = path.join(import.meta.dirname,
      "../../../../apps/web/src/server");
    for (const f of ["auth.ts", "seat.ts", "signup-seat.ts",
      "directory.ts"]) {
      expect(readFileSync(path.join(dir, f), "utf8"))
        .not.toMatch(/sms|twilio|mobile|phone/i);
    }
  });
});

describe("4rz: the words a client reads offer guidance, not service", () => {
  it("4rz: no line of the client store offers to connect, host or sell",
    () => {
      const dir = path.join(import.meta.dirname, "../../../../org/"
        + "client-arabic");
      const text = [readFileSync(path.join(dir, "en.json"), "utf8"),
        ...readdirSync(path.join(dir, "groups")).map((f) => readFileSync(
          path.join(dir, "groups", f), "utf8"))].join("\n")
        .replace(/",\s*\n\s*"/g, "");
      expect(text).not.toMatch(OFFER);
      expect(text).toContain("contact support");
    });
  it("4rz: the delivery message and the reminders point to the guide "
    + "and support", async () => {
    const w = await world();
    await ready(w); await none(w); await deliver(w);
    w.jump(31 * 86_400_000);
    await marketingFollowUpTick(w.env, C);
    const all = await w.store.list(C, "client-message");
    if (!all.ok) throw new Error("no messages");
    expect(all.records).toHaveLength(2);
    for (const m of all.records) {
      expect(m.record.text.en).not.toMatch(OFFER);
      expect(m.record.text.en).toMatch(/guide/);
      expect(m.record.text.en).toMatch(/support/);
    }
  });
});
