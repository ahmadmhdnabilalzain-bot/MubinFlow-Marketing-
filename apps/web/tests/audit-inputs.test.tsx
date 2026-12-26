// Forms on the job page and the ads order form: what is recorded or
// typed stays in the boxes, and long words are not lost.
import { describe, expect, it, vi } from "vitest";
import { Went, form, html, went } from "./audit-kit";

vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async (ns: string) => Object.assign(
    (k: string) => `${ns}.${k}`, { has: () => true }) }));
vi.mock("../src/components/client/word-guard", () => ({
  WordGuard: (p: { children: React.ReactNode }) =>
    <div data-guard="words">{p.children}</div> }));
vi.mock("../src/app/client/job/[job]/actions", () => ({
  askChange: async () => undefined, saveHosting: async () => undefined,
  checkConnected: async () => undefined, sceneSay: async () => undefined,
  connectCloudflare: async () => undefined, approveFinal: async () =>
    undefined, adjustSay: async () => undefined }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ client: "kestrel-bakery" }) }));
vi.mock("../src/server/data/mine-money", () => ({ moneyOf: async () =>
  ({ ok: true, value: { orders: [{ id: "o1" }] } }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ prod: {
  db: {}, time: { iso: () => "2026-12-23T00:00:00Z" },
  ports: { store: { get: async () => ({ ok: true }) } } } }) }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  adsFormStore: () => ({ save: async () =>
    ({ ok: false, code: "bad-input", why: "budget" }) }) }) }));

describe("where the site lives", () => {
  it("opens with what was recorded", async () => {
    const { JobHosting } = await import(
      "../src/components/client/job-hosting");
    const v = { hosting: { host: "cpanel", registrar: "Etisalat",
      domain: "kestrel.ae" }, steps: [], next: null };
    const out = await html(await JobHosting({ v: v as never, job: "J" }));
    expect(out).toContain('value="Etisalat"');
    expect(out).toContain('value="kestrel.ae"');
    expect(out).toMatch(/<option value="cpanel" selected/);
  });
});

describe("the domain panel", () => {
  it("asks for no token and lists the records the client adds",
    async () => {
      const { JobHosting } = await import(
        "../src/components/client/job-hosting");
      const next = { kind: "connect", provider: "Cloudflare",
        route: { method: "scoped-token", agentActs: true,
          url: "https://dash.cloudflare.com/x", steps: ["Press"] },
        guide: { ready: false, text: "", servedBy: "guide" },
        preparedBy: "connection", records: { ip: "192.0.2.10",
          cname: "site.host.test" }, domain: "kestrel.ae" };
      const v = { hosting: { host: "cloudflare", registrar: "Cloudflare",
        domain: "kestrel.ae" }, steps: [], next, paths: [],
        grant: null };
      const out = await html(await JobHosting({ v: v as never,
        job: "J" }));
      expect(out).not.toContain("token-form");
      expect(out).not.toContain("dash.cloudflare.com");
      expect(out).toContain("192.0.2.10");
      expect(out).toContain("site.host.test");
    });
});

describe("words for the team", () => {
  it("guards a change request against being too long", async () => {
    const { JobChanges } = await import(
      "../src/components/client/job-cards");
    const v = { rounds: [] };
    const out = await html(await JobChanges({ v: v as never, job: "J",
      client: "c" } as never));
    expect(out).toContain('data-guard="words"');
  });
  it("holds no scene message back: a chat takes any length", async () => {
    const { JobScene } = await import(
      "../src/components/client/job-scene");
    const out = await html(<JobScene job="J" lang="en"
      card={{ open: true, canSay: true, left: 1,
        turns: [] } as never} />);
    expect(out).toContain('id="scene-words"');
    expect(out).not.toContain('data-guard="words"');
  });
});

describe("the ads order form", () => {
  it("keeps every entry when it is refused", async () => {
    const { saveAdsForm } = await import("../src/app/start/ads/actions");
    const to = await went(saveAdsForm(form({ order: "o1",
      platform: ["meta", "tiktok"], "account-meta": "act-99",
      goal: "sales", emirate: ["dubai"], language: ["english"],
      budget: "lots", "lead-page": "700", tier: "grow" })));
    expect(to).toContain("error=bad-input");
    const q: Record<string, string | string[]> = {};
    for (const [k, v] of new URL(to!, "http://x").searchParams) {
      q[k] = k in q ? [q[k]!, v].flat() : v;
    }
    const { default: AdsForm } = await import("../src/app/start/ads/page");
    const out = await html(await AdsForm({
      searchParams: Promise.resolve(q as never) }));
    for (const v of ["act-99", "lots", "700"]) {
      expect(out).toContain(`value="${v}"`);
    }
    for (const v of ["meta", "tiktok", "dubai", "english"]) {
      expect(out).toMatch(new RegExp(`checked="" value="${v}"|`
        + `value="${v}" checked=""`));
    }
    expect(out).toMatch(/<option value="sales" selected/);
    expect(out).toMatch(/<option value="grow" selected/);
  });

  it("never gives a long address back cut", async () => {
    const { saveAdsForm } = await import("../src/app/start/ads/actions");
    const long = `https://bakery.example/enquire?tag=${"a".repeat(900)}`;
    const back = async (o: Record<string, string>) => new URL((await went(
      saveAdsForm(form({ order: "o1", budget: "lots", ...o }))))!,
    "http://x").searchParams;
    expect((await back({ "lead-link": long })).get("lead-link")).toBe(long);
    // too much for an address: the box is empty, which is seen
    const over = await back({ "lead-link": long + "b".repeat(9000),
      "app-id": "700" });
    expect(over.has("lead-link")).toBe(false);
    expect(over.get("app-id")).toBe("700");
  });
});
