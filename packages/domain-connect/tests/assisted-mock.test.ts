// The whole assisted path, in a real browser, against a local mock of
// each provider's pages (LEDGER 4np, 4kg). The mock is built from the
// guides' masked screens; it is not the provider, and no real account
// is used. The live check is scripted: the domain answers.
import { existsSync } from "node:fs";
import { chromium, type Browser } from "playwright-core";
import {
  afterAll, beforeAll, describe, expect, it, vi,
} from "vitest";
import {
  marketingBrowserPage, marketingConnectAssisted, marketingKeepLogin,
  marketingOpenLogin, marketingPageAllowed, type ConnectDeps,
} from "../src";
import { C, CODE, D, PASS, RECS, USER, world } from "./assisted-kit";
import { startMock, type MockOptions } from "./mock-provider";

const EXE = ["/opt/pw-browsers/chromium/chrome-linux/chrome"]
  .find((p) => existsSync(p));
const launch = () => chromium.launch({ args: ["--no-sandbox"],
  ...(EXE ? { executablePath: EXE } : {}) });
vi.setConfig({ testTimeout: 90_000 });
let browser: Browser;
beforeAll(async () => { browser = await launch(); });
afterAll(async () => { await browser.close(); });

type Provider = "godaddy" | "cloudflare";
async function run(provider: Provider, extra: Partial<MockOptions> = {},
  ask: string | null = CODE) {
  const mock = await startMock({ provider, domain: D, user: USER,
    pass: PASS, ...extra });
  const w = await world();
  const keep = await marketingKeepLogin(w.deps(), { client: C, job: w.job,
    domain: D, provider, user: USER, pass: PASS });
  if (!keep.ok) throw new Error(keep.message);
  const tickets: string[] = []; const shots: Uint8Array[] = [];
  const deps: ConnectDeps = { ...w.deps(), browser: async () => {
    const ctx = await browser.newContext();
    return marketingBrowserPage(await ctx.newPage(),
      (u) => marketingPageAllowed(provider, u, mock.host));
  }, startUrl: () => provider === "godaddy" ? `${mock.origin}/`
    : `${mock.origin}/login`, mockHost: mock.host,
  askCode: async () => ask, keepShot: async (_n, b) => {
    shots.push(b); return `shot-${shots.length}.png`; },
  openTicket: async (r) => { tickets.push(r); },
  http: async () => ({ status: 200, headers: {}, body: new Uint8Array() }),
  lookup: { ns: async () => [], txt: async () => [],
    a: async () => ["192.0.2.10"], cname: async () => [] },
  records: RECS, pointsAt: { type: "A", content: "192.0.2.10" } };
  const r = await marketingConnectAssisted(deps, C, w.job, D, provider);
  const again = await marketingOpenLogin(w.deps(), C, w.job);
  await mock.close();
  return { r, mock, tickets, shots, again };
}

describe.each(["godaddy", "cloudflare"] as const)("%s mock", (p) => {
  it("signs in, adds both records, reads back, deletes the login",
    async () => {
      const x = await run(p);
      if (!x.r.ok) throw new Error(x.r.message);
      expect(x.mock.rows()).toEqual([
        expect.objectContaining({ type: "A", name: "@",
          value: "192.0.2.10" }),
        expect.objectContaining({ type: "CNAME", name: "www",
          value: "site.host.test" })]);
      expect(x.r.report).toMatchObject({ passed: true,
        loginDeleted: true, recordsAdded: 2, advice: "change-password" });
      expect(x.again.ok).toBe(false);
      expect(x.tickets).toEqual([]);
      expect(x.shots.length).toBeGreaterThan(8);
      expect(x.mock.hits.every((h) => !/billing|payment/.test(h))).toBe(true);
    });
});

/** How many pixels of a picture are the mask's colour, read back in
 * the browser from the picture's own bytes. */
async function maskedPixels(bytes: Uint8Array): Promise<number> {
  const page = await (await browser.newContext()).newPage();
  const url = `data:image/png;base64,${Buffer.from(bytes).toString("base64")}`;
  const n = await page.evaluate(async (u) => {
    const img = new Image(); img.src = u; await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d") as CanvasRenderingContext2D;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let k = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] === 85 && d[i + 1] === 85 && d[i + 2] === 85) k += 1;
    }
    return k;
  }, url);
  await page.close();
  return n;
}

describe("the pictures cover every field", () => {
  it("a picture taken with the form filled shows the fields masked",
    async () => {
      const x = await run("cloudflare");
      if (!x.r.ok) throw new Error(x.r.message);
      const at = x.r.report.log.findIndex((l) => l.did.startsWith(
        "fill Name"));
      expect(at).toBeGreaterThan(0);
      expect(await maskedPixels(x.shots[at] as Uint8Array))
        .toBeGreaterThan(1000);
    });
});

describe("the mock run keeps the rules", () => {
  it("asks for the sign-in code live and types it", async () => {
    const x = await run("godaddy", { code: CODE });
    expect(x.r.ok && x.r.report.passed).toBe(true);
  });
  it("waits for the code when none comes, keeping the login",
    async () => {
      const x = await run("godaddy", { code: CODE }, null);
      expect(x.r.ok && x.r.report.needsCode).toBe(true);
      expect(x.again.ok).toBe(true);
    });
  it("stops and opens a ticket when the provider sends it off the list",
    async () => {
      const x = await run("godaddy", { detourTo: "/account/billing" });
      expect(x.r.ok && x.r.report.stopped).toContain("allowed list");
      expect(x.tickets).toHaveLength(1);
      expect(x.mock.rows()).toEqual([]);
      expect(x.mock.hits).not.toContain("/control/dns/client-site.ae");
    });
  it("stops with a ticket, redacted, when the sign-in is wrong",
    async () => {
      const x = await run("godaddy", { pass: "another-Password-9" });
      expect(x.r.ok && x.r.report.passed).toBe(false);
      expect(x.tickets.length).toBeGreaterThan(0);
      expect(JSON.stringify(x.tickets)).not.toContain(PASS);
    });
});
