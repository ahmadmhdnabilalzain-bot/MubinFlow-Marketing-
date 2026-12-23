import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, marketingOpenJob,
} from "@payroll/marketing/marketing";
import {
  marketingConnectCloudflare, marketingPutBackCloudflare,
  type CloudflareDeps,
} from "../src";
import { loadLog } from "../src/connect-book";
import { cfWorld, type Rec } from "./cf-kit";
import { doh, dohAnswer, NOW, scripted } from "./kit";

const C = "demo-bakery", D = "client-site.ae", TOKEN = "cfut_secret_abc123";
const IP = "192.0.2.10", HOST = "site.host.test";
const OLD: Rec = { id: "r1", type: "A", name: D, content: "203.0.113.5",
  ttl: 300, proxied: true };

async function world(records: Rec[] = []) {
  const h = marketingMemoryHost({ start: NOW.toISOString() });
  const { store, secrets } = h.ports;
  let clock = NOW;
  const at = () => clock.toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: at() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: at() });
  const j = await marketingOpenJob({ store, now: at }, { client: C,
    kind: "website", title: "Site",
    by: { kind: "agent", id: "account-manager" } });
  const job = j.ok ? j.job.number : "";
  const cf = cfWorld({ token: TOKEN, zone: D, records });
  const http = scripted({ domain: D, http: {} }, {
    [doh(D, "A")]: dohAnswer(1, IP),
    [doh(D, "CNAME")]: { status: 200, body: '{"Status":0}' },
    [`https://${D}/`]: { status: 200, body: "<html>" } });
  const deps = (): CloudflareDeps => ({ env: { store, now: at }, secrets,
    adapter: h.capabilities.adapter, api: cf.http, http,
    lookup: { ns: async () => [], txt: async () => [],
      a: async () => [IP], cname: async () => [] },
    records: { ip: IP, cname: HOST }, now: clock, lang: "en" });
  const later = (h2: number) => {
    clock = new Date(NOW.getTime() + h2 * 3_600_000);
  };
  const input = { client: C, job, domain: D, token: TOKEN,
    validForHours: 1 };
  return { cf, job, deps, later, input, store };
}
const shape = (rs: Rec[]) => rs.map((r) =>
  [r.type, r.name, r.content, r.ttl, r.proxied]);

describe("a token pasted after an earlier grant ended", () => {
  it("is a new approval after a finished connection", async () => {
    const w = await world();
    const a = await marketingConnectCloudflare(w.deps(), w.input);
    w.later(2);
    const b = await marketingConnectCloudflare(w.deps(), w.input);
    if (!a.ok || !b.ok) throw new Error("not connected");
    expect(b.applied.map((x) => x.accepted)).toEqual([true, true]);
    expect(b.done).toBe(true);
  });
  it("leaves an ended grant ended when nothing is pasted", async () => {
    const w = await world();
    await marketingConnectCloudflare(w.deps(), w.input);
    w.later(2);
    const b = await marketingConnectCloudflare(w.deps(),
      { ...w.input, token: undefined });
    expect(b.ok).toBe(false);
  });
});

describe("the old address records", () => {
  it("are kept and put back in one step", async () => {
    const w = await world([OLD]);
    await marketingConnectCloudflare(w.deps(), w.input);
    expect(w.cf.records[0]?.content).toBe(IP);
    const log = await loadLog(w.deps().env, C, `${w.job}-cloudflare`);
    expect(log[0]?.before).toEqual({ content: "203.0.113.5", ttl: 300,
      proxied: true });
    expect(log[1]?.before).toBeNull();
    w.later(2);
    const back = await marketingPutBackCloudflare(w.deps(), w.input);
    expect(back).toMatchObject({ ok: true, restored: [D, `www.${D}`],
      kept: [] });
    expect(shape(w.cf.records)).toEqual([["A", D, "203.0.113.5", 300, true]]);
    const again = await marketingPutBackCloudflare(w.deps(), w.input);
    expect(again).toMatchObject({ ok: true, restored: [] });
    expect(w.cf.records).toHaveLength(1);
  });
  it("leaves a record the client changed since", async () => {
    const w = await world([OLD]);
    await marketingConnectCloudflare(w.deps(), w.input);
    w.cf.records[0]!.content = "198.51.100.7";
    const back = await marketingPutBackCloudflare(w.deps(), w.input);
    expect(back).toMatchObject({ ok: true, restored: [`www.${D}`],
      kept: [D] });
    expect(w.cf.records[0]?.content).toBe("198.51.100.7");
  });
  it("survives a second connection that changed nothing", async () => {
    const w = await world([OLD]);
    await marketingConnectCloudflare(w.deps(), w.input);
    await marketingConnectCloudflare(w.deps(), w.input);
    await marketingPutBackCloudflare(w.deps(), w.input);
    expect(w.cf.records[0]?.content).toBe("203.0.113.5");
  });
});
