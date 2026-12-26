import { OWN_SITE_ORDER } from "../src/own-site";
import { describe, expect, it } from "vitest";
import {
  applyPlan, cloudflareDns, hashOf, isMail, mailDiff, NEVER_TOUCHED,
  planChanges, planPartHash, registrarSteps, snapshot,
  type Change, type DnsProvider, type DnsRecord, type ReleaseRecord,
} from "../src";

// our own site, with the owner's yes: the one DNS we write
const OWN = { order: OWN_SITE_ORDER, ownerYes: "t" };
import { on, reply, scripted } from "./kit";

const r = (type: string, name: string, content: string, id: string,
  extra: Partial<DnsRecord> = {}): DnsRecord =>
  ({ id, type, name, content, ttl: 300, ...extra });
const ZONE = [
  r("A", "demobakery.example", "192.0.2.10", "a1"),
  r("CNAME", "www.demobakery.example", "demobakery.example", "c1"),
  r("MX", "demobakery.example", "mx.mail.example", "m1", { priority: 10 }),
  r("TXT", "demobakery.example", "v=spf1 include:mail.example ~all", "t1"),
  r("TXT", "k1._domainkey.demobakery.example", "k=rsa; p=MIGf", "t2"),
  r("TXT", "_dmarc.demobakery.example", "v=DMARC1; p=none", "t3"),
];

function memoryDns(start: DnsRecord[], breakMail = false) {
  let rows = start.map((x) => ({ ...x })); let n = 100;
  const p: DnsProvider = {
    name: "memory",
    async list() { return rows.map((x) => ({ ...x })); },
    async create(_z, rec) { const c = { ...rec, id: `n${n++}` };
      rows.push(c); return c; },
    async update(_z, id, rec) {
      rows = rows.map((x) => x.id === id ? { ...rec, id } : x);
      if (breakMail) rows = rows.filter((x) => x.type !== "MX");
    },
    async remove(_z, id) { rows = rows.filter((x) => x.id !== id); },
  };
  return { p, rows: () => rows };
}
const rel = (hash: string): ReleaseRecord => ({
  classId: "change-dns-and-mail-records", by: "client-owner",
  planHash: hash, at: "2026-12-12T20:00:00Z" });
const WEB: Change[] = [{ op: "update", id: "a1", record:
  r("A", "demobakery.example", "198.51.100.7", "a1") }];

describe("what is mail", () => {
  it("knows MX, SPF, DKIM and DMARC", () => {
    expect(ZONE.map(isMail)).toEqual([false, false, true, true, true, true]);
  });
});

describe("a plan", () => {
  it("copies the zone first and lists mail changes apart", async () => {
    const m = memoryDns(ZONE);
    const snap = await snapshot(m.p, "z", "2026-12-12T18:00:00Z");
    expect(snap.records).toHaveLength(6);
    const a = planChanges(snap, [...WEB, { op: "update", id: "m1",
      record: r("MX", "demobakery.example", "mx2.mail.example", "m1") }]);
    expect(a.ok && a.plan.web).toHaveLength(1);
    expect(a.ok && a.plan.mail).toHaveLength(1);
  });
  it("refuses name servers, and a record not in the copy", async () => {
    const snap = await snapshot(memoryDns(ZONE).p, "z", "t");
    expect(planChanges(snap, [{ op: "create", record:
      r("NS", "demobakery.example", "ns1.other.example", "") }]))
      .toMatchObject({ ok: false, next: "client",
        code: "nameserver-change-is-the-clients" });
    expect(planChanges(snap, [{ op: "delete", id: "zz" }]))
      .toMatchObject({ ok: false, code: "record-not-in-snapshot" });
  });
});

describe("applying a plan", () => {
  async function setup(breakMail = false, changes = WEB) {
    const m = memoryDns(ZONE, breakMail);
    const snap = await snapshot(m.p, "z", "2026-12-12T18:00:00Z");
    const pl = planChanges(snap, changes);
    if (!pl.ok) throw new Error("plan");
    return { m, snap, plan: pl.plan };
  }
  it("changes nothing without the client owner's release", async () => {
    const { m, snap, plan } = await setup();
    const a = await applyPlan(m.p, { own: OWN, plan, snap, at: "t" });
    expect(a).toMatchObject({ ok: false, code: "release-missing" });
    expect(m.rows()[0]?.content).toBe("192.0.2.10");
  });
  it("refuses a release for another plan or another class", async () => {
    const { m, snap, plan } = await setup();
    const stale = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: rel(hashOf("another plan")) });
    expect(stale).toMatchObject({ ok: false, code: "release-stale" });
    const wrong = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: { ...rel(planPartHash(plan, "web")),
        classId: "publish-page-or-site-change" } });
    expect(wrong).toMatchObject({ ok: false, code: "release-wrong" });
  });
  it("applies the released web change and leaves mail alone", async () => {
    const { m, snap, plan } = await setup();
    const a = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: rel(planPartHash(plan, "web")) });
    expect(a).toMatchObject({ ok: true, applied: 1 });
    expect(m.rows()[0]?.content).toBe("198.51.100.7");
    expect(mailDiff(snap.records, m.rows())).toEqual({ lost: [],
      added: [] });
  });
  it("needs a separate release for a mail record", async () => {
    const mail: Change[] = [{ op: "update", id: "m1",
      record: r("MX", "demobakery.example", "mx2.mail.example", "m1") }];
    const { m, snap, plan } = await setup(false, [...WEB, ...mail]);
    const webOnly = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: rel(planPartHash(plan, "web")) });
    expect(webOnly).toMatchObject({ ok: false, code: "release-missing" });
    const both = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: rel(planPartHash(plan, "web")),
      mailRelease: rel(planPartHash(plan, "mail")) });
    expect(both).toMatchObject({ ok: true, applied: 2 });
  });
  it("puts the zone back when a mail record is lost by surprise",
    async () => {
      const { m, snap, plan } = await setup(true);
      const a = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
        webRelease: rel(planPartHash(plan, "web")) });
      expect(a).toMatchObject({ ok: false, code: "mail-records-broke",
        next: "triage" });
      const back = m.rows().map((x) => `${x.type}|${x.content}`).sort();
      expect(back).toEqual(ZONE.map((x) => `${x.type}|${x.content}`)
        .sort());
    });
  it("refuses when the zone moved since the copy", async () => {
    const { m, snap, plan } = await setup();
    await m.p.create("z", r("TXT", "x.demobakery.example", "hi", ""));
    const a = await applyPlan(m.p, { own: OWN, plan, snap, at: "t",
      webRelease: rel(planPartHash(plan, "web")) });
    expect(a).toMatchObject({ ok: false, code: "zone-changed-since-copy",
      next: "retry" });
  });
});

describe("cloudflare as the DNS host", () => {
  it("lists every page, sends the token in a header, and removes",
    async () => {
      const rows = Array.from({ length: 101 }, (_, i) => ({
        id: `i${i}`, type: "TXT", name: `n${i}.demobakery.example`,
        content: `v${i}`, ttl: 1 }));
      const { http, seen } = scripted(
        on("GET", "&page=1", reply(200, { success: true,
          result: rows.slice(0, 100) })),
        on("GET", "&page=2", reply(200, { success: true,
          result: rows.slice(100) })),
        on("DELETE", "/dns_records/i0", reply(200, { success: true })));
      const dns = cloudflareDns(http, "tok_demo_dns");
      expect(await dns.list("zone1")).toHaveLength(101);
      await dns.remove("zone1", "i0");
      expect(seen.every((x) => x.headers["authorization"]
        === "Bearer tok_demo_dns" && !x.url.includes("tok_demo"))).toBe(true);
    });
});

describe("a registrar with no API", () => {
  it("gives exact steps, automates nothing, and never asks for a login",
    () => {
      const s = registrarSteps("GoDaddy", { kind: "nameservers",
        servers: ["ada.ns.cloudflare.example", "bob.ns.cloudflare.example"] });
      expect(s.automated).toBe(false);
      expect(s.steps.join(" ")).toContain("ada.ns.cloudflare.example");
      expect(s.steps.join(" ")).toContain("Never send us your registrar "
        + "password");
      expect(s.report).toContain("by hand");
      expect(s.never).toEqual(NEVER_TOUCHED);
      expect(NEVER_TOUCHED.join(" ")).toContain("authorisation");
    });
});
