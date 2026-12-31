// Phase 1 joined, scripted, no model: a made-up client linked to a
// scripted Meta with 28 days; five made-up leaders through a scripted
// provider and maps source; the client's days, the leaders' accounts,
// posts and measures through the tools; the targets for two tiers
// from those inputs; every refusal route once.
import { describe, expect, it } from "vitest";
import {
  LEAVES, buildRecord, checkRecord, cityById, scriptedReader,
  type Study,
} from "@payroll/marketing-field-library";
import type { MarketingClock } from "@payroll/marketing/marketing";
import { drive } from "../src/driver";
import { linkReal } from "../src/link-real";
import { openPilot, type PilotOptions } from "../src/host";
import { seedClient } from "../src/seed";
import { sourcesOf } from "../src/decisions";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";
import {
  LEADERS, NOW, clientMeta, discovery, json, places, provider, seam,
  secrets, toolsFor,
} from "./p1-kit";

const clockAt = (instant: string): MarketingClock => ({
  now: async () => ({ ok: true as const, instant }),
  localDate: async () => ({ ok: true as const,
    date: instant.slice(0, 10) }) });
const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function open(sources: PilotOptions["sources"], at = NOW) {
  const o = await openPilot({ folder: tempRun(), root: ROOT,
    clock: clockAt(at), ...(sources ? { sources } : {}) });
  if (!o.ok) throw new Error(o.message);
  return o.pilot;
}
const decisions = (more = {}) => decisionsOf({ ...more });

describe("Phase 1 joined: the client, the leaders, the targets", () => {
  const t = secrets();
  const env = { CLIENT_META: t.META, PROVIDER_TOKEN: t.PROVIDER,
    GOOGLE_KEY: t.GOOGLE };
  const meta = seam(clientMeta, discovery("leader.1"));
  const prov = seam(provider);
  const goog = seam(places);
  const sources = { env, now: () => NOW,
    link: { instagram: { env: "CLIENT_META" } },
    provider: { env: "PROVIDER_TOKEN" },
    google: { env: "GOOGLE_KEY", headerRead: ["places" as const] },
    http: { meta: meta.http as never, provider: prov.http,
      google: goog.http } };
  const state: { pilot?: Awaited<ReturnType<typeof open>>;
    host?: Awaited<ReturnType<typeof toolsFor>> } = {};

  it("links the client for real and seeds the rest as demonstration",
    async () => {
      const p = await open(sources);
      const d = decisions({ link: sources.link });
      const seeded: any = await seedClient(p, d);
      expect(seeded.ok, seeded.message).toBe(true);
      const linked: any = await linkReal(p, d);
      expect(linked.ok, linked.message).toBe(true);
      const c = await p.ports.store.get(CLIENT, "connection", "instagram");
      expect(c.ok && c.record.state).toBe("linked");
      // the token went out in a header, never in an address
      expect(meta.seen.every((r) => !r.url.includes(t.META))).toBe(true);
      expect(meta.seen.some((r) => r.headers["authorization"]
        === `Bearer ${t.META}`)).toBe(true);
      state.pilot = p;
      state.host = await toolsFor(p.ports, "marketing-analyst");
    });

  it("the demonstration never acts for a platform linked for real",
    async () => {
      const { connector } = state.pilot!.ports;
      const w = state.pilot!.host.capabilities.worker;
      const real: any = await connector.setAccountLimit(w, CLIENT, {
        idempotencyKey: "k-real-0001", platform: "instagram",
        amount: "100.00" });
      expect(real).toMatchObject({ ok: false,
        code: "operation-not-offered" });
      const demo: any = await connector.accountState(CLIENT, "tiktok");
      expect(demo.ok, demo.message).toBe(true);
    });

  it("platform_read gives the client's 28 days", async () => {
    const r = ask(await state.host!.call("platform_read", { client: CLIENT,
      platform: "instagram", question: "results", from: "2026-11-08",
      to: "2026-12-05" }));
    expect(r.ok, r.message).toBe(true);
    const data = JSON.parse(r.output.dataText);
    expect(data.days).toHaveLength(28);
    // nothing is cut, so nothing says whether it was
    expect(r.output).not.toHaveProperty("cut");
    expect(data.days[0].figures.reach).toBeGreaterThan(0);
  });

  it("public_read gives the five leaders: accounts, posts, measures",
    async () => {
      for (const l of LEADERS) {
        const a = ask(await state.host!.call("public_read", { client:
          CLIENT, platform: "tiktok", handle: l.handle, what: "account" }));
        expect(a.ok, a.message).toBe(true);
        expect(a.output.account.followers).toBe(l.followers);
        expect(a.output.account.source).toEqual({ kind: "provider",
          providerData: "ScrapeCreators: /v1/tiktok/profile" });
        const p = ask(await state.host!.call("public_read", { client:
          CLIENT, platform: "tiktok", handle: l.handle, what: "posts",
          since: "2026-11-01", max: 6 }));
        expect(p.ok, p.message).toBe(true);
        expect(p.output.posts).toHaveLength(6);
        const m = ask(await state.host!.call("public_read", { client:
          CLIENT, platform: "tiktok", handle: l.handle, what: "measures",
          since: "2026-11-01", until: "2026-12-06" }));
        expect(m.ok, m.message).toBe(true);
        expect(m.output.measures.posts).toBe(6);
      }
      expect(prov.seen.every((r) => !r.url.includes(t.PROVIDER))).toBe(true);
      expect(prov.seen[0]!.headers["x-api-key"]).toBe(t.PROVIDER);
    });

  it("Instagram goes through the client's own grant first", async () => {
    const before = prov.seen.length;
    const a = ask(await state.host!.call("public_read", { client: CLIENT,
      platform: "instagram", handle: "leader.1", what: "account" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.account.source.kind).toBe("instagram-business-discovery");
    expect(prov.seen.length).toBe(before);
  });

  it("Meta's own refusal is passed on in its words", async () => {
    const a = ask(await state.host!.call("public_read", { client: CLIENT,
      platform: "instagram", handle: "nobody.here", what: "account" }));
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/provider-error/);
    expect(a.message).toMatch(/no route/);
  });

  it("the field library keeps the identifier alone from the maps",
    async () => {
      const own = (n: number): Study => ({ name: { text: `Leader ${n}`,
        where: "its own site", on: "2026-12-06" }, address: { text:
        `${n} Made-up Street`, where: "its own site", on: "2026-12-06" },
      positioning: null, offers: [], hooks: [], content: [] });
      const reader = scriptedReader(Object.fromEntries(LEADERS.map((l) =>
        [l.place, own(l.n)])));
      const rec = await buildRecord(LEAVES.find((l) => l.id === "cafe")!,
        cityById("dubai")!, { sources: [state.pilot!.mapsSource!], reader,
          today: "2026-12-06" });
      const leaders = rec.grades.flatMap((g) => g.leaders);
      expect(leaders).toHaveLength(5);
      expect(() => checkRecord(rec)).not.toThrow();
      const text = JSON.stringify(rec);
      expect(text).not.toMatch(/Maps name|4\.[0-9] from|"score":0\./);
      expect(leaders.every((l) => l.keptFrom === "id-only"
        && l.score === null && l.placeId.startsWith("ChIJmade"))).toBe(true);
      expect(leaders[0]!.name).toMatch(/^Leader \d$/);
      expect(goog.seen[0]!.headers["x-goog-api-key"]).toBe(t.GOOGLE);
    });

  it("targets_project gives two tiers, from the host's own inputs",
    async () => {
      const lead = await toolsFor(state.pilot!.ports, "performance-lead");
      const plan = (perWeek: number, aed: number, tier: string) => ({
        client: CLIENT, platform: "instagram", tier, boostingAed: aed,
        postsPerWeek: [{ kind: "reel", perWeek },
          { kind: "image", perWeek: 1 }] });
      const lean = ask(await lead.call("targets_project",
        plan(2, 500, "lean")));
      const big = ask(await lead.call("targets_project",
        plan(3, 1500, "standard")));
      expect(lean.ok, lean.message).toBe(true);
      const row = (a: typeof lean, m: string) => a.output.rows.find(
        (r: any) => r.measure === m);
      // 28 days of reach: sum of d*10 for days 8..30 and 1..5, x30/28
      expect(row(lean, "unpaid reach").baseline).toMatchObject({
        spanDays: 28 });
      expect(row(lean, "unpaid reach").basis).toMatch(/own reel posts/);
      expect(row(big, "paid reach").low.d30).toBeGreaterThan(
        row(lean, "paid reach").low.d30);
      expect(lean.output.noBasisYet.map((x: any) => x.measure))
        .toContain("profile visits");
      expect(lean.output.workings.length).toBeGreaterThan(0);
      const rec: any = await state.pilot!.ports.store.get(CLIENT,
        "targets", "2026-12-01-31d");
      expect(rec.record.tiers.map((t: any) => t.tier).sort())
        .toEqual(["lean", "standard"]);
    });

  it("the analyst may; no other role may", async () => {
    const q = { client: CLIENT, platform: "instagram", tier: "lean",
      boostingAed: 0, postsPerWeek: [{ kind: "reel", perWeek: 1 }] };
    const analyst = await toolsFor(state.pilot!.ports, "marketing-analyst");
    expect(ask(await analyst.call("targets_project", q)).ok).toBe(true);
    const other = await toolsFor(state.pilot!.ports, "copywriter");
    const no = ask(await other.call("targets_project", q));
    expect(no.ok).toBe(false);
    expect(no.message).toMatch(/^not-your-document/);
  });

  it("where the client has no reading the leaders' median stands, "
    + "marked as theirs", async () => {
    const lead = await toolsFor(state.pilot!.ports, "performance-lead");
    const a = ask(await lead.call("targets_project", { client: CLIENT,
      platform: "tiktok", tier: "lean", boostingAed: 0,
      postsPerWeek: [{ kind: "video", perWeek: 2 }],
      leaders: LEADERS.map((l) => l.handle) }));
    expect(a.ok, a.message).toBe(true);
    const r = a.output.rows.find((x: any) => x.measure === "unpaid reach");
    expect(r.baseline).toEqual({ noReading: expect.stringMatching(
      /no reading yet/) });
    expect(r.basis).toMatch(/the leaders' median/);
  });

  it("a stale published figure leaves the paid part without a basis",
    async () => {
      const { store } = state.pilot!.ports;
      const g: any = await store.get(CLIENT, "published-figures", "1");
      await store.replace(CLIENT, "published-figures", { ...g.record,
        rows: g.record.rows.map((x: any) => ({ ...x,
          readOn: "2026-01-01", validDays: 30 })) }, g.version);
      const lead = await toolsFor(state.pilot!.ports, "performance-lead");
      const a = ask(await lead.call("targets_project", { client: CLIENT,
        platform: "instagram", tier: "ambitious", boostingAed: 800,
        postsPerWeek: [{ kind: "reel", perWeek: 2 }] }));
      expect(a.ok, a.message).toBe(true);
      const names = (l: any[]) => l.map((x) => x.measure);
      expect(names(a.output.rows)).toContain("unpaid reach");
      expect(names(a.output.rows)).not.toContain("paid reach");
      expect(a.output.noBasisYet.find((x: any) =>
        x.measure === "paid reach").missing).toMatch(/cost for a thousand/);
    });
});

describe("every refusal route, once", () => {
  const read = (platform: string, more: object = {}) => ({ client: CLIENT,
    platform, handle: "someone", what: "account", ...more });
  const call = async (p: Awaited<ReturnType<typeof open>>, i: object) => {
    await seedClient(p, decisions());
    const h = await toolsFor(p.ports, "marketing-analyst");
    return ask(await h.call("public_read", i));
  };
  const keys = { env: { K: "k".repeat(24) } };

  it("nothing connected: the host's off form", async () => {
    const r = await call(await open(undefined), read("tiktok"));
    expect(r).toMatchObject({ ok: false });
    expect(r.message).toMatch(/not-connected|not connected/);
  });
  it("TikTok with no provider names the provider's token", async () => {
    const r = await call(await open({ ...keys, google: { env: "K" } }),
      read("tiktok"));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/provider's token/);
  });
  it("Instagram with neither way names both", async () => {
    const r = await call(await open({ ...keys, google: { env: "K" } }),
      read("instagram"));
    expect(r.message).toMatch(/Meta link/);
    expect(r.message).toMatch(/data provider/);
  });
  it("YouTube: Google's key is refused until its header is proved",
    async () => {
      const r = await call(await open({ ...keys, google: { env: "K",
        headerRead: ["places"] } }), read("youtube"));
      expect(r.ok).toBe(false);
      expect(r.message).toMatch(/never goes in an address/);
    });
  it("another platform is not offered", async () => {
    const r = await call(await open({ ...keys, provider: { env: "K" } }),
      read("whatsapp-channel"));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/not-offered|no source serves/);
  });
  it("a run over the bound is refused before it starts", async () => {
    const prov = seam(provider);
    const p = await open({ ...keys, provider: { env: "K" },
      http: { provider: prov.http } });
    const r = await call(p, read("tiktok", { handle: "leader.1",
      what: "posts", since: "2026-11-01", max: 31 }));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/over-bound/);
    expect(prov.seen).toHaveLength(0);
  });
  it("a stale price table refuses", async () => {
    const prov = seam(provider);
    const p = await open({ ...keys, provider: { env: "K" },
      http: { provider: prov.http } }, "2027-06-01T09:00:00.000Z");
    const r = await call(p, read("tiktok", { handle: "leader.1" }));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/price-stale/);
    expect(prov.seen).toHaveLength(0);
  });
  it("the provider's rate limit says when to come back", async () => {
    const p = await open({ ...keys, provider: { env: "K" }, http: {
      provider: seam(() => json(429, { error: { type: "rate-limit",
        message: "slow" } }, { "retry-after": "30" })).http } });
    const r = await call(p, read("tiktok", { handle: "leader.1" }));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/30 seconds|rate-limited/);
  });
  it("a token that looks like a stand-in is refused unless the file "
    + "says the door supplies it", async () => {
    const o = await openPilot({ folder: tempRun(), root: ROOT,
      sources: { env: { K: "short" }, provider: { env: "K" } } });
    expect(o.ok).toBe(false);
    const ok = await openPilot({ folder: tempRun(), root: ROOT,
      sources: { env: { K: "short" }, provider: { env: "K",
        placeholder: true } } });
    expect(ok.ok).toBe(true);
    if (ok.ok) await ok.pilot.close();
  });
  it("drive links nothing real unless the file names it", async () => {
    // the tokens and the doors are all there; only the file says what
    // may use them
    const t = secrets();
    const meta = seam(clientMeta, discovery("leader.1"));
    const doors = { env: { CLIENT_META: t.META }, now: () => NOW,
      http: { meta: meta.http as never } };
    const d = decisions();
    const o = await openPilot({ folder: tempRun(), root: ROOT,
      clock: clockAt(NOW), session: scripted(),
      sources: { ...doors, ...sourcesOf(d) } });
    if (!o.ok) throw new Error(o.message);
    const asked = meta.seen.length;
    const said: string[] = [];
    await drive(o.pilot, d, { rounds: 1, log: (l) => said.push(l) });
    expect(o.pilot.real).toEqual([]);
    expect(said.filter((l) => l.includes("for real"))).toEqual([]);
    expect(meta.seen).toHaveLength(asked);
    await o.pilot.close();
    // and what the file does name is taken
    const link = { instagram: { env: "CLIENT_META" } };
    expect(sourcesOf(decisions({ link }))).toEqual({ link });
  }, 120_000);
});
