import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, signInAs, startApp, type Server } from "./kit";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  app = await startApp(makeRun(), 3121);
  browser = await chromium.launch();
}, 180_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function page(person: string) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}

describe("the operator's console", () => {
  it("needs a signed-in person", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(`${app.url}/operator`);
    expect(p.url()).toContain("/sign-in");
    const robots = await ctx.request.get(`${app.url}/robots.txt`);
    expect(await robots.text()).toContain("Disallow: /");
    await ctx.close();
  }, 120_000);

  it("lists the client with what waits and for whom", async () => {
    const { p, ctx } = await page("operator");
    expect(p.url()).toContain("/operator");
    const text = await p.locator("main").innerText();
    expect(text).toContain("Kestrel Bakery");
    expect(text).toContain("For the client: 1");
    await ctx.close();
  }, 120_000);

  it("shows one client: documents, runs, cost", async () => {
    const { p, ctx } = await page("operator");
    await p.goto(`${app.url}/operator/demo-bakery`);
    const text = await p.locator("main").innerText();
    expect(text).toContain("What waits now");
    expect(text).toContain("Structured client brief");
    expect(text).toContain("What each agent did");
    expect(text).toContain("Signed off by");
    await ctx.close();
  }, 120_000);

  it("reads a document as a page, every version kept", async () => {
    const { p, ctx } = await page("operator");
    await p.goto(`${app.url}/operator/demo-bakery/doc/client-brief/1`);
    expect(await p.locator("article").count()).toBe(1);
    expect(await p.locator("nav[aria-label] a").count()).toBeGreaterThan(0);
    await ctx.close();
  }, 120_000);

  it("shows the study of rivals to the operator", async () => {
    const { p, ctx } = await page("operator");
    const r = await p.goto(
      `${app.url}/operator/demo-bakery/doc/research-dossier/1`);
    expect(r?.status()).toBe(200);
    expect(await p.locator("article").count()).toBe(1);
    await ctx.close();
  }, 120_000);

  it("keeps a client's person out of the console and the study",
    async () => {
      const { p, ctx } = await page("owner");
      expect(p.url()).toContain("/client");
      for (const path of ["/operator", "/operator/demo-bakery",
        "/operator/demo-bakery/doc/research-dossier/1",
        "/operator/demo-bakery/doc/competitor-watch/1"]) {
        await p.goto(`${app.url}${path}`);
        expect(p.url()).toContain("/client");
        expect(p.url()).not.toContain("/operator");
      }
      const f = await ctx.request.get(
        `${app.url}/api/file/demo-bakery/anything.png`);
      expect(f.status()).toBe(403);
      await ctx.close();
    }, 120_000);

  it("changes language and direction", async () => {
    const { p, ctx } = await page("operator");
    await p.click("header form button[lang=ar]");
    await p.waitForSelector("html[dir=rtl]");
    expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
    expect(await p.locator("html").getAttribute("lang")).toBe("ar");
    await ctx.close();
  }, 120_000);
});

describe("what the address may hold", () => {
  it("answers 404, never 500, to a malformed address", async () => {
    const { p, ctx } = await page("operator");
    // a broken percent-escape is answered by Next itself, with 400
    const bad = await p.goto(`${app.url}/operator/%E0%A4%A`);
    expect(bad?.status()).toBe(400);
    for (const path of ["/operator/..%2f..",
      "/operator/demo-bakery/doc/x%20y/1",
      "/operator/demo-bakery/doc/client-brief/0",
      "/operator/demo-bakery/doc/client-brief/abc",
      "/operator/demo-bakery/doc/client-brief/99999999999",
      "/operator/a%00b"]) {
      const r = await p.goto(`${app.url}${path}`);
      expect(r?.status(), path).toBe(404);
    }
    const f = await ctx.request.get(`${app.url}/api/file/demo-bakery/../x`);
    expect([403, 404]).toContain(f.status());
    await ctx.close();
  }, 120_000);

  it("sends the page a policy with a nonce", async () => {
    const ctx = await browser.newContext();
    const r = await ctx.request.get(`${app.url}/sign-in`);
    const csp = r.headers()["content-security-policy"] ?? "";
    expect(csp).toMatch(/nonce-[A-Za-z0-9+/=]+/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(r.headers()["x-content-type-options"]).toBe("nosniff");
    expect(r.headers()["strict-transport-security"]).toContain("max-age");
    await ctx.close();
  }, 120_000);

  it("holds the same for a client's own pages", async () => {
    const { p, ctx } = await page("owner");
    for (const path of ["/client/piece/%20x", "/client/piece/a%00b",
      "/client/piece/..%2f..", "/client/piece/%2F"]) {
      const r = await p.goto(`${app.url}${path}`);
      expect(r?.status(), path).toBe(404);
    }
    const ok = await ctx.request.get(`${app.url}/client`);
    const csp = ok.headers()["content-security-policy"] ?? "";
    expect(csp).toMatch(/nonce-[A-Za-z0-9+/=]+/);
    expect(csp).toContain("frame-ancestors 'none'");
    const a = await ctx.request.get(`${app.url}/client/waiting`);
    expect(a.headers()["content-security-policy"]).toBeTruthy();
    await ctx.close();
  }, 120_000);
});
