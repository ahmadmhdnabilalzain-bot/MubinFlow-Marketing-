// The order's tuner route (rv-tuner): only a client's person, only for
// that client's own order; the page, its interfaces and its export answer
// there; the export is the client's own piece (4tj). A headless browser
// opens the page, tunes the hero shader, exports it and loads the export.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it,
  vi }
  from "vitest";
import { chromiumPath }
  from "../../../packages/site-shaders/src/index";

const seat = vi.hoisted(() => ({ client: "al-noor-cafe" }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => {
    if (!seat.client) throw new Error("redirect /sign-in");
    return { client: seat.client };
  } }));
// the client's yes and the payment (4kv); each test sets what it needs
const facts = vi.hoisted(() => ({ approved: true, paid: true }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { store: {
    list: async () => ({ ok: true, records: [] }),
    get: async () => ({ ok: false }) } } }) }));
vi.mock("../src/server/release-facts", () => ({
  jobFacts: async () => ({ ...facts }) }));
vi.mock("../src/server/data/mine-concepts", () => ({
  orderOfJob: async () => "o1" }));

import { GET } from "../src/app/client/tune/[job]/route";

const TOKENS = ["#10151c", "#c8553d", "#f4efe6"];
let folder = "";
const ROUTE = "http://app.local/marketing/client/tune";

function keep(client: string, job: string, preset = "mesh"): void {
  const dir = path.join(folder, client, job);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "tune.json"),
    JSON.stringify({ preset, tokens: TOKENS }));
}
const call = (job: string, query = "") => GET(
  new NextRequest(`${ROUTE}/${job}${query}`),
  { params: Promise.resolve({ job }) });

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "tune-web-"));
  process.env.MARKETING_TUNE_FOLDER = folder;
  seat.client = "al-noor-cafe";
  keep("al-noor-cafe", "J-007");
  keep("gulf-tiles", "J-900");
});

describe("before the client's yes and the payment (4kv)", () => {
  beforeEach(() => { facts.approved = false; });
  afterEach(() => { facts.approved = true; });
  it("marks the page and does not give the export", async () => {
    const page = await (await call("J-007")).text();
    expect(page).toContain('data-mark="4kv"');
    expect((await call("J-007", "?api=export")).status).toBe(403);
  });
});

describe("who may open the tuner", () => {
  it("gives a client's person the tuner of their own order", async () => {
    const r = await call("J-007");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toContain("text/html");
    expect(r.headers.get("cache-control")).toContain("no-store");
    expect(await r.text()).toContain("/client/tune/J-007?api=schema&");
  });
  it("finds nothing of another client's order", async () => {
    const r = await call("J-900");
    expect(r.status).toBe(404);
    expect(await r.text()).not.toContain("gulf-tiles");
    seat.client = "gulf-tiles";
    expect((await call("J-007")).status).toBe(404);
  });
  it("sends a person who is not signed in to sign in", async () => {
    seat.client = "";
    await expect(call("J-007")).rejects.toThrow("redirect /sign-in");
  });
  it("finds nothing for a job that is not valid or not kept", async () => {
    expect((await call("..%2Fx")).status).toBe(404);
    expect((await call("J-404")).status).toBe(404);
    delete process.env.MARKETING_TUNE_FOLDER;
    expect((await call("J-007")).status).toBe(404);
  });
});

describe("what it answers", () => {
  it("serves Arabic on request", async () => {
    const h = await (await call("J-007", "?lang=ar")).text();
    expect(h).toContain('dir="rtl"');
  });
  it("refuses an off-brand colour and exports an on-brand one",
    async () => {
      const bad = await call("J-007", "?api=export&settings="
        + encodeURIComponent('{"colour0":"#00ff00"}'));
      expect(bad.status).toBe(400);
      const ok = await call("J-007", "?api=export&settings="
        + encodeURIComponent('{"colour0":"#c8553d"}'));
      expect(ok.status).toBe(200);
      const j = await ok.json();
      expect(j.pack).toBe(false);
      expect(j.own.client).toBe("al-noor-cafe");
    });
});

const has = chromiumPath() !== null;
const run = has ? describe : describe.skip;
let server: Server, base = "";

run("in a headless browser", () => {
  beforeAll(async () => {
    server = createServer(async (req, res) => {
      const u = new URL(req.url ?? "/", "http://app.local");
      const job = u.pathname.split("/").pop() ?? "";
      const r = await GET(new NextRequest(`${ROUTE}/${job}${u.search}`),
        { params: Promise.resolve({ job }) });
      res.writeHead(r.status, { "content-type":
        r.headers.get("content-type") ?? "text/plain" });
      res.end(Buffer.from(await r.arrayBuffer()));
    });
    await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => { server?.close(); });

  it("tunes the hero shader, exports it and runs the export", async () => {
    const { chromium } = await import("playwright-core");
    const browser = await chromium.launch({ executablePath:
      chromiumPath()!, args: ["--no-sandbox", "--use-gl=angle",
        "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 } });
      await page.goto(`${base}/tune/J-007`);
      await page.waitForSelector("body[data-ready='1']",
        { timeout: 30_000 });
      await page.locator("#c-colour1").evaluate((el) => {
        (el as HTMLInputElement).value = "#c8553d";
        el.dispatchEvent(new Event("input")); }, undefined);
      await page.locator("#export").click();
      await page.waitForFunction(() => (document.getElementById("code") as
        HTMLTextAreaElement).value);
      const code = await page.locator("#code").inputValue();
      expect(code).toContain("prefers-reduced-motion");
      expect(code).toContain("not for resale");
      const test = await browser.newPage({
        viewport: { width: 1440, height: 500 } });
      await test.setContent(`<body style="margin:0;height:500px">`
        + `<div style="height:500px">${code}</div></body>`);
      await test.waitForTimeout(800);
      const fx = await test.locator(".mf-fx").getAttribute("data-fx");
      expect(fx).not.toBeNull();
      console.log("PROOF " + JSON.stringify({ job: "J-007",
        preset: "mesh", exportBytes: code.length, exportedRuns: fx,
        colourSet: "#c8553d" }));
    } finally { await browser.close(); }
  }, 90_000);
});
