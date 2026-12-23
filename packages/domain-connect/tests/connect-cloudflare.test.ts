// Cloudflare, end to end, against a scripted Cloudflare API (LEDGER 4mb):
// the token is sealed, the grant recorded, only the two site records
// are written, every answer is logged, the live site is checked, and
// on success the grant is ended and our copy of the token destroyed.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, marketingOpenJob,
} from "@payroll/marketing/marketing";
import {
  marketingConnectCloudflare, marketingGrantState, marketingOpenGrant,
  type CloudflareDeps,
} from "../src";
import { loadGrant, loadLog, saveGrant } from "../src/connect-book";
import { cfWorld, type CfWorld, type Rec } from "./cf-kit";
import { doh, dohAnswer, NOW, scripted } from "./kit";

const C = "demo-bakery", D = "client-site.ae", TOKEN = "cfut_secret_abc123";
const IP = "192.0.2.10", HOST = "site.host.test";
const hostRecs = { ip: IP, cname: HOST };

async function world(o: { dnsIp?: string; web?: number; cf?: Partial<
  Parameters<typeof cfWorld>[0]>; at?: Date } = {}) {
  const h = marketingMemoryHost({ start: NOW.toISOString() });
  const { store, secrets } = h.ports;
  const at = () => (o.at ?? NOW).toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: at() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: at() });
  const j = await marketingOpenJob({ store, now: at }, { client: C,
    kind: "website", title: "Site",
    by: { kind: "agent", id: "account-manager" } });
  const job = j.ok ? j.job.number : "";
  const cf = cfWorld({ token: TOKEN, zone: D, ...o.cf });
  const site = { domain: D, http: {} };
  const extra = { [doh(D, "A")]: dohAnswer(1, o.dnsIp ?? IP),
    [doh(D, "CNAME")]: { status: 200, body: '{"Status":0}' },
    [`https://${D}/`]: { status: o.web ?? 200, body: "<html>" } };
  const http = scripted(site, extra);
  const deps: CloudflareDeps = { env: { store, now: at }, secrets,
    adapter: h.capabilities.adapter, api: cf.http, http,
    lookup: { ns: async () => [], txt: async () => [],
      a: async () => [o.dnsIp ?? IP], cname: async () => [] },
    records: hostRecs, now: o.at ?? NOW, lang: "en" };
  return { h, deps, cf, job, store, secrets };
}
const input = (job: string, o: object = {}) => ({ client: C, job,
  domain: D, token: TOKEN, validForHours: 24, ...o });
const dump = async (w: Awaited<ReturnType<typeof world>>) => JSON.stringify([
  await w.store.list(C, "job-grant"), await w.store.list(C, "job-dns-change"),
  await w.store.list(C, "job-history")]);
const apex = (cf: CfWorld) => cf.records.find((r) => r.type === "A");

describe("the client's token connects the domain", () => {
  it("writes the two records, checks, ends the grant, drops the token",
    async () => {
      const w = await world();
      const r = await marketingConnectCloudflare(w.deps, input(w.job));
      if (!r.ok) throw new Error(r.message);
      expect(r.done).toBe(true);
      expect(r.applied.map((a) => a.action)).toEqual(["created", "created"]);
      expect(w.cf.records.map((x) => `${x.type} ${x.name} ${x.content}`))
        .toEqual([`A ${D} ${IP}`, `CNAME www.${D} ${HOST}`]);
      expect(w.cf.writes()).toHaveLength(2);
      expect(r.grant.revokedAt).toBe(NOW.toISOString());
      expect(marketingGrantState(
        (await loadGrant(w.deps.env, C, r.grant.id))!, NOW)).toBe("revoked");
      const log = await loadLog(w.deps.env, C, r.grant.id);
      expect(log.map((l) => [l.seq, l.accepted, l.recordType]))
        .toEqual([[1, true, "A"], [2, true, "CNAME"]]);
      expect(r.madeBy).toMatchObject({ kind: "agent", id: "web-developer" });
    });
  it("destroys our copy of the token and tells where to delete theirs",
    async () => {
      const w = await world();
      const r = await marketingConnectCloudflare(w.deps, input(w.job));
      if (!r.ok) throw new Error(r.message);
      const again = await w.secrets.open(C, r.ref, w.h.capabilities.adapter);
      expect(again.ok).toBe(false);
      expect(r.clientAdvice.join(" "))
        .toMatch(/dash\.cloudflare\.com\/profile\/api-tokens.*delete/i);
    });
  it("the token is never in the answer, the grant or the log", async () => {
    const w = await world();
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    expect(JSON.stringify(r)).not.toContain(TOKEN);
    expect(await dump(w)).not.toContain(TOKEN);
    expect(r.ok && r.ref).toMatch(/^secret:site-host:/);
  });
  it("updates a wrong apex A, and leaves the mail records alone",
    async () => {
      const mx: Rec = { id: "m1", type: "MX", name: D,
        content: "mx.mail.test" };
      const old: Rec = { id: "a1", type: "A", name: D,
        content: "203.0.113.9" };
      const w = await world({ cf: { records: [mx, old] } });
      const r = await marketingConnectCloudflare(w.deps, input(w.job));
      if (!r.ok) throw new Error(r.message);
      expect(r.applied[0]?.action).toBe("updated");
      expect(apex(w.cf)?.content).toBe(IP);
      expect(w.cf.records.find((x) => x.type === "MX")).toEqual(mx);
      expect(w.cf.writes().every((s) => s.body?.type !== "MX")).toBe(true);
    });
  it("a second run with the records right writes nothing", async () => {
    const same: Rec[] = [{ id: "a1", type: "A", name: D, content: IP },
      { id: "c1", type: "CNAME", name: `www.${D}`, content: HOST }];
    const w = await world({ cf: { records: same } });
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    if (!r.ok) throw new Error(r.message);
    expect(r.applied.map((a) => a.action)).toEqual(["unchanged",
      "unchanged"]);
    expect(w.cf.writes()).toHaveLength(0);
  });
});

describe("what is refused", () => {
  it("a token Cloudflare does not accept: nothing is made", async () => {
    const w = await world({ cf: { status: "expired" } });
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    expect(r).toMatchObject({ ok: false, code: "token-refused" });
    expect(w.cf.writes()).toHaveLength(0);
    const grants = await w.store.list(C, "job-grant");
    expect(grants.ok && grants.records).toHaveLength(0);
    expect(JSON.stringify(r)).not.toContain(TOKEN);
  });
  it("a wrong token fails the same way", async () => {
    const w = await world();
    const r = await marketingConnectCloudflare(w.deps,
      input(w.job, { token: "cfut_not_the_one" }));
    expect(r).toMatchObject({ ok: false, code: "token-refused" });
    expect(w.cf.writes()).toHaveLength(0);
  });
  it("a zone the token does not reach: not in the grant", async () => {
    const w = await world({ cf: { zone: "other-zone.ae" } });
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    expect(r).toMatchObject({ ok: false, code: "zone-not-in-grant" });
    expect(w.cf.writes()).toHaveLength(0);
  });
  it("a grant without the records scope writes nothing", async () => {
    const w = await world();
    const g = marketingOpenGrant({ id: `${w.job}-cloudflare`, client: C,
      jobNumber: w.job, domain: D, provider: "Cloudflare",
      method: "scoped-token", scope: ["hosting"], validForHours: 24 }, NOW);
    await saveGrant(w.deps.env, g);
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    if (!r.ok) throw new Error(r.message);
    expect(r.done).toBe(false);
    expect(w.cf.writes()).toHaveLength(0);
    expect(r.problems.join(" ")).toMatch(/no records scope/);
    const log = await loadLog(w.deps.env, C, g.id);
    expect(log.every((l) => !l.accepted)).toBe(true);
  });
  // a token pasted afresh is a new approval (regrant-putback.test.ts)
  it("an expired grant writes nothing and is logged as refused",
    async () => {
      const w = await world();
      const early = new Date(NOW.getTime() - 25 * 3_600_000);
      const g = marketingOpenGrant({ id: `${w.job}-cloudflare`, client: C,
        jobNumber: w.job, domain: D, provider: "Cloudflare",
        method: "scoped-token", scope: ["records", "hosting"],
        validForHours: 24 }, early);
      const kept = await w.secrets.seal(C,
        { purpose: "site-host", value: TOKEN });
      if (!kept.ok) throw new Error(kept.message);
      await saveGrant(w.deps.env, { ...g, secretRef: kept.ref });
      const r = await marketingConnectCloudflare(w.deps,
        input(w.job, { token: undefined }));
      if (!r.ok) throw new Error(r.message);
      expect(r.done).toBe(false);
      expect(w.cf.writes()).toHaveLength(0);
      const log = await loadLog(w.deps.env, C, g.id);
      expect(log[0]).toMatchObject({ accepted: false,
        refusal: "the grant is expired" });
      const held = await w.secrets.open(C, r.ref, w.h.capabilities.adapter);
      expect(held.ok).toBe(false);
    });
});

describe("a problem is told in plain words; the grant stays", () => {
  it("DNS still wrong: not closed, token kept, then fixed on retry",
    async () => {
      const w = await world({ dnsIp: "198.51.100.7" });
      const r = await marketingConnectCloudflare(w.deps, input(w.job));
      if (!r.ok) throw new Error(r.message);
      expect(r.done).toBe(false);
      expect(r.grant.revokedAt).toBeUndefined();
      expect(r.problems.join(" ")).toMatch(/still points to 198\.51\.100\.7/);
      expect(r.clientAdvice.join(" ")).toMatch(/grant stays/);
      const held = await w.secrets.open(C, r.ref, w.h.capabilities.adapter);
      expect(held.ok).toBe(true);
      const fixed = await world();
      const w2 = { ...w.deps, lookup: fixed.deps.lookup,
        http: fixed.deps.http };
      const again = await marketingConnectCloudflare(w2,
        { client: C, job: w.job, domain: D, ref: r.ref });
      if (!again.ok) throw new Error(again.message);
      expect(again.done).toBe(true);
      expect(again.applied.map((a) => a.action)).toEqual(["unchanged",
        "unchanged"]);
      const gone = await w.secrets.open(C, r.ref,
        w.h.capabilities.adapter);
      expect(gone.ok).toBe(false);
    });
  it("a Cloudflare error that echoes the token never reaches the client",
    async () => {
      const w = await world();
      const real = w.cf.http;
      w.deps.api = async (q) => q.method === "POST" ? { status: 403,
        headers: {}, body: new TextEncoder().encode(JSON.stringify({
          success: false, errors: [{ message: `bad ${TOKEN}` }] })) }
        : real(q);
      const r = await marketingConnectCloudflare(w.deps, input(w.job));
      expect(JSON.stringify(r)).not.toContain(TOKEN);
      expect(r.ok && r.problems.join(" ")).toContain("[token]");
      expect(await dump(w)).not.toContain(TOKEN);
    });
  it("a refused write by Cloudflare is not a pass", async () => {
    const w = await world();
    const real = w.cf.http;
    w.deps.api = async (q) => q.method === "POST"
      ? { status: 403, headers: {}, body: new TextEncoder().encode(JSON
        .stringify({ success: false, errors: [{ message: "no" }] })) }
      : real(q);
    const r = await marketingConnectCloudflare(w.deps, input(w.job));
    if (!r.ok) throw new Error(r.message);
    expect(r.done).toBe(false);
    expect(r.problems.join(" ")).toMatch(/could not make a change/);
    expect((await loadGrant(w.deps.env, C, r.grant.id))?.revokedAt)
      .toBeUndefined();
  });
});
