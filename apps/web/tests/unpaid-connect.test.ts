// LEDGER 5dq, 5dw: accounts are connected after payment. Every file of
// the connect folder is found on disk and walked: before payment no
// platform or connector is asked and nothing is stored; after payment
// each goes on. A new one without the check fails here.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const w = vi.hoisted(() => ({ orders: [] as { id: string; state: string;
  service?: string; lines?: { kind: string }[] }[], asked: [] as string[] }));
const SAYS = "You connect this account after you pay.";
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => `[${k}]` }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw new Error(`to ${to}`); },
  notFound: () => { throw new Error("not found"); } }));
vi.mock("../src/server/seat", () => ({ CONNECT_COOKIE: "mf_connect",
  requireClientPerson: async () => ({ client: "demo-bakery",
    session: "s", signer: { name: "Noor" } }) }));
vi.mock("../src/server/data/mine-money", () => ({ moneyOf: async () =>
  ({ ok: true, value: { orders: w.orders, invoices: [] } }) }));
vi.mock("../src/server/data/mine-setup", () => ({ setupOf: async () =>
  ({ ok: true, value: { connections: [], links: [{
    platform: "instagram",
    url: "https://www.instagram.com/demobakery/" }] } }) }));
vi.mock("../src/server/sign-in-off", () => ({
  signInOff: async () => new Set() }));
vi.mock("../src/server/host", () => {
  const asked = (what: string, answer: unknown) => async () => {
    w.asked.push(what); return answer; };
  return { config: () => ({ origin: "https://app.test" }),
    kit: async () => ({ prod: {}, connect: { why: () => "off",
      returnId: (p: string) => p, unlink: asked("unlink", { ok: true }),
      address: asked("address",
        { ok: true, url: "https://platform.example/auth" }),
      complete: asked("complete", { ok: true }),
      gads: { view: asked("view", { ok: true, accounts: [{ id: "1",
        name: "Demo", currency: "AED" }], customer: "1" }),
      choose: asked("choose", { ok: true }) } } }) };
});
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  ADS_WIRED_DOORS: {}, adsAccountsOver: async () => ({
    buttons: async () => { w.asked.push("buttons"); return [{
      platform: "google", url: "https://connector.example/auth" }]; },
    returned: async (_c: string, _r: unknown,
      may: (order: string) => Promise<boolean>) => {
      const yes = await may("o1");
      if (yes) w.asked.push("returned");
      return yes;
    } }) }) }));

const APP = join(import.meta.dirname, "../src/app");
const files = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? files(join(dir, e.name)) : [join(dir, e.name)]);
const WALKED = files(join(APP, "client/connect"))
  .map((f) => f.slice(APP.length + 1)).sort();

const IDS = ["instagram", "google", "zernio"];
const QUERY = "?order=o1&state=st&code=cd&auth_code=cd&advertiser=1"
  + "&profileId=p1&accountId=a1";

/** One file called as the server would call it; what it sent back. */
async function call(file: string, id: string): Promise<string> {
  const mod = await import(/* @vite-ignore */ join(APP, file));
  const path = `/${file.replace(/\/(route|page|actions)\.tsx?$/, "")
    .replace("[id]", id)}`;
  const q = Object.fromEntries(new URLSearchParams(QUERY));
  try {
    if (file.endsWith("route.ts")) {
      const req = new NextRequest(`https://app.test${path}${QUERY}`,
        { headers: { cookie: `mf_connect=${id === "zernio"
          ? "instagram" : id}; mf_ads_account=1` } });
      const r: Response = await mod.GET(req,
        { params: Promise.resolve({ id }) });
      return r.headers.get("location") ?? await r.text();
    }
    if (file.endsWith("actions.ts")) {
      const f = new FormData();
      f.set("customer", "1");
      for (const act of Object.values(mod)) {
        await (act as (f: FormData) => Promise<void>)(f);
      }
      return "";
    }
    const el = await mod.default({ params: Promise.resolve({ id }),
      searchParams: Promise.resolve(q) });
    const { prelude } = await prerender(el as never);
    return new Response(prelude).text();
  } catch (e) {
    return (e as Error).message;
  }
}

async function walk(file: string) {
  const out: string[] = [];
  for (const id of file.includes("[id]") ? IDS : ["-"]) {
    out.push(await call(file, id));
  }
  return out.join("\n");
}

beforeEach(() => { w.asked = [];
  w.orders = [{ id: "o1", state: "pending", service: "paid-social" }]; });

it("walks every file that talks to a connector", () => {
  expect(WALKED.length).toBeGreaterThan(6);
  const talks = new RegExp("connect\\??\\.(address|complete)\\(|connect"
    + "\\.gads\\b|\\.(buttons|returned)\\(");
  const outside = files(APP).filter((f) =>
    talks.test(readFileSync(f, "utf8")))
    .map((f) => f.slice(APP.length + 1))
    .filter((f) => !WALKED.includes(f));
  expect(outside).toEqual([]);
});

describe.each(WALKED)("%s", (file) => {
  it("before payment asks nothing and stores nothing", async () => {
    const out = await walk(file);
    expect(w.asked).toEqual([]);
    expect(out).not.toMatch(/platform\.example|connector\.example|r=ok/);
  });
  it("after payment goes on", async () => {
    w.orders = [{ id: "o1", state: "paid", service: "paid-social" }];
    const out = await walk(file);
    // a page may only show its button; a route or act asks the platform
    if (file.endsWith("page.tsx")) expect(out).not.toContain(SAYS);
    else expect(w.asked.length).toBeGreaterThan(0);
  });
});

describe("what an unpaid client reads", () => {
  it.each(["client/connect/[id]/page.tsx",
    "client/connect/google-ads-account/page.tsx",
    "client/connect/tiktok-ads-account/page.tsx"])("%s says why", async (f) => {
    expect(await walk(f)).toContain(SAYS);
  });
  it("is not let in by another order's payment", async () => {
    w.orders.push({ id: "o2", state: "paid" });
    expect(await call("client/connect/[id]/page.tsx", "google"))
      .toContain(SAYS);
    expect(w.asked).toEqual([]);
  });
  it("opens no ads return on a paid order of another service", async () => {
    w.orders.push({ id: "o2", state: "paid", service: "website" });
    await call("client/connect/zernio/return/route.ts", "-");
    expect(w.asked).toEqual([]);
  });
});

const platforms = async () => {
  const { Platforms } = await import("../src/components/client/steps-a");
  const el = await Platforms({ v: { connections: [], links: [] } as never });
  const { prelude } = await prerender(el as never);
  return new Response(prelude).text();
};

// an advertising account waits for a paid order that advertises
describe("a paid logo beside unpaid advertising (5dq)", () => {
  beforeEach(() => { w.orders = [
    { id: "o2", state: "paid", service: "logo-identity" },
    { id: "o1", state: "pending", service: "paid-social" }]; });
  it.each(["client/connect/google-ads-account/actions.ts",
    "client/connect/google-ads-account/page.tsx",
    "client/connect/tiktok-ads-account/go/route.ts",
    "client/connect/tiktok-ads-account/return/route.ts"])(
    "%s asks nothing", async (f) => {
      await walk(f);
      expect(w.asked).toEqual([]);
    });
  it.each(["go", "return"])("google sign-in %s asks nothing", async (leg) => {
    await call(`client/connect/[id]/${leg}/route.ts`, "google-ads");
    expect(w.asked).toEqual([]);
  });
  it("set-up offers no advertising sign-in", async () => {
    const html = await platforms();
    expect(html).not.toContain("/client/connect/google-ads");
    expect(html).not.toContain("/client/connect/tiktok-ads-account");
  });
  it("a paid monthly tier with boosting advertises", async () => {
    w.orders.push({ id: "o3", state: "paid",
      lines: [{ kind: "boosting" }] });
    await walk("client/connect/tiktok-ads-account/go/route.ts");
    expect(w.asked).toEqual(["address"]);
  });
});

describe("the set-up page's buttons", () => {
  it("are not there before payment, and it says why", async () => {
    const html = await platforms();
    expect(html).not.toContain("/client/connect/");
    expect(html).toContain(SAYS);
  });
  it("are there after payment", async () => {
    w.orders = [{ id: "o1", state: "paid", service: "paid-social" }];
    const html = await platforms();
    expect(html).toContain('href="/client/connect/instagram"');
    expect(html).toContain('href="/client/connect/tiktok-ads-account"');
  });
});
