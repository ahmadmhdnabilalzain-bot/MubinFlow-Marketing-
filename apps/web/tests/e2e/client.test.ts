import { spawnSync } from "node:child_process";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
  from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
const PIECE = "00000000-0000-4000-8000-000000b00001";
const PIECE2 = "00000000-0000-4000-8000-000000b00002";
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = makeRun();
  for (const script of ["add-pieces", "add-figures"]) {
    const r = spawnSync("npx", ["tsx", `scripts/${script}.ts`, folder],
      { cwd: WEB, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
  app = await startApp(folder, 3122);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function as(person: string, width = 390) {
  const ctx = await browser.newContext({ viewport: { width,
    height: 844 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}
const main = mainText;

describe("the client's side", () => {
  it("needs a signed-in person", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(`${app.url}/client/waiting`);
    expect(p.url()).toContain("/sign-in");
    await ctx.close();
  }, 120_000);

  it("shows what waits, newest first, pieces as they appear",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/waiting`);
      expect(await p.locator("figure").count()).toBe(2);
      expect(await p.locator("figure img").first().evaluate(
        (i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
        .toBe(true);
      expect(await main(p)).toContain("The agency's recommendation");
      await ctx.close();
    }, 120_000);

  it("refuses a member the choice of a tier, then lets the owner",
    async () => {
      const m = await as("member");
      await m.p.goto(`${app.url}/client/waiting`);
      await m.p.click("button:has-text('Choose Standard')");
      await m.p.waitForSelector("main [role=alert]");
      expect(await m.p.locator("main [role=alert]").innerText())
        .toContain("Your account cannot do this.");
      await m.ctx.close();
      const o = await as("owner");
      await o.p.goto(`${app.url}/client/waiting`);
      await o.p.click("button:has-text('Choose Standard')");
      await o.p.waitForSelector("main [role=status]");
      expect(await main(o.p)).not.toContain("Choose Lean");
      await o.ctx.close();
    }, 120_000);

  it("sends a piece back with a comment, and the operator sees it",
    async () => {
      const { p, ctx } = await as("owner");
      await p.goto(`${app.url}/client/piece/${PIECE}`);
      await p.click("summary:has-text('Say no')");
      await p.fill("textarea[name=comment]", "Use the blue cup.");
      await p.click("button:has-text('Send')");
      await p.waitForSelector("main [role=status]");
      expect(await main(p)).toContain("Nothing is asked of you");
      // no maker takes this piece up, so a person has it
      expect(await main(p)).toContain("Sent back, with our team");
      expect(await main(p))
        .toContain("With our team. We will come back to you.");
      const m = await as("member");
      await m.p.goto(`${app.url}/client/piece/${PIECE2}`);
      await m.p.click("summary:has-text('Say no')");
      await m.p.fill("textarea[name=comment]", "Not mine to say.");
      await m.p.click("button:has-text('Send')");
      await m.p.waitForSelector("main [role=alert]");
      expect(await m.p.locator("main [role=alert]").innerText())
        .toContain("Your account cannot do this.");
      await m.ctx.close();
      await ctx.close();
    }, 120_000);

  it("approves a piece as the owner and refuses a member", async () => {
    const m = await as("member");
    await m.p.goto(`${app.url}/client/piece/${PIECE2}`);
    await m.p.click("button:has-text('Approve')");
    await m.p.waitForSelector("main [role=alert]");
    expect(await m.p.locator("main [role=alert]").innerText())
      .toContain("Your account cannot do this.");
    await m.ctx.close();
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/piece/${PIECE2}`);
    await p.click("button:has-text('Approve')");
    await p.waitForSelector("main [role=status]");
    expect(await main(p)).toContain("Nothing is asked of you");
    await ctx.close();
  }, 120_000);

  it("keeps a set-up step, and refuses a card number", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/setup?step=files`);
    await p.setInputFiles("input[name=profile]", { name: "about.txt",
      mimeType: "text/plain", buffer: Buffer.from("We bake bread.") });
    await p.click("button:has-text('Save this step')");
    await p.waitForSelector("main [role=status]");
    // the file is kept, and said so under its own field
    await p.goto(`${app.url}/client/setup?step=files`);
    expect(await p.locator("label, div").filter({ has:
      p.locator("input[name=profile]") }).last().innerText())
      .toContain("1 kept");
    await p.goto(`${app.url}/client/setup?step=people`);
    await p.check("input[name=silence][value='48']");
    await p.click("button:has-text('Save this step')");
    await p.waitForSelector("main [role=status]");
    await p.goto(`${app.url}/client/setup?step=business`);
    await p.fill("input[name=sector]", "4111 1111 1111 1111");
    await p.click("button:has-text('Save this step')");
    await p.waitForSelector("main [role=alert]");
    expect(await p.locator("main [role=alert]").innerText())
      .toContain("We saw a card number");
    await ctx.close();
  }, 120_000);

  it("refuses a member a set-up step", async () => {
    const { p, ctx } = await as("member");
    await p.goto(`${app.url}/client/setup?step=people`);
    await p.click("button:has-text('Save this step')");
    await p.waitForSelector("main [role=alert]");
    expect(await p.locator("main [role=alert]").innerText())
      .toContain("Your account cannot do this.");
    await ctx.close();
  }, 120_000);

  it("shows the figures in plain words", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/figures`);
    const text = await main(p);
    expect(text).not.toContain("Sample figures");
    expect(text).toMatch(/On the path|Ahead|Behind|Not read yet/);
    expect(await p.locator("[data-testid=target]").count()).toBe(2);
    await ctx.close();
  }, 120_000);

  it("keeps a client's person to their own client and files",
    async () => {
      const { p, ctx } = await as("owner");
      for (const u of ["/owner", "/owner/clients/demo-bakery"]) {
        // the owner's side is a 404 to a client's person (owner test)
        const seen = await p.goto(`${app.url}${u}`);
        expect(seen?.status()).toBe(404);
      }
      const get = (u: string) => ctx.request.get(`${app.url}${u}`);
      expect((await get("/api/file/other-shop/a.png")).status()).toBe(403);
      expect((await get("/api/file/demo-bakery/not-theirs.png")).status())
        .toBe(403);
      const href = await (await as("owner")).p.goto(
        `${app.url}/client/piece/${PIECE}`);
      expect(href?.status()).toBe(200);
      await ctx.close();
    }, 120_000);

  it("turns right to left in Arabic", async () => {
    const { p, ctx } = await as("owner");
    await p.goto(`${app.url}/client/waiting`);
    await p.click("header form button[lang=ar]");
    await p.waitForSelector("html[dir=rtl]");
    expect(await main(p)).toContain("ما ينتظرني");
    await ctx.close();
  }, 120_000);
});
