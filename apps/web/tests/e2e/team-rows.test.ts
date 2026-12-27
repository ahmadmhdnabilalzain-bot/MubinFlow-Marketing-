// The team's page in a browser: a row both managers were silent on is
// answered by its own buttons, once.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
  from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = makeRun();
  const r = spawnSync("npx", ["tsx", "scripts/add-rows.ts", folder],
    { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  app = await startApp(folder, 3127);
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("an open row on the team's page", () => {
  it("is a person's, and its buttons answer it", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 900 } });
    const p = await ctx.newPage();
    await signInAs(p, app.url, "operator");
    await p.goto(`${app.url}/team/queue`);
    await mainText(p);
    const rows = p.locator("[data-testid=open-row]");
    expect(await rows.count()).toBe(4);
    expect(await mainText(p)).toContain("a person of the team");
    const listed = rows.filter({ hasText: "social-paper" });
    expect(await listed.innerText()).toContain("buys the piece once more");
    // Enter in the reason box presses nothing: the first button buys
    const box = listed.locator("input[name=words]");
    await box.fill("Do NOT run it again, I am checking.");
    await box.press("Enter");
    await p.waitForTimeout(4_000);
    expect(p.url()).not.toMatch(/[?&](r|e)=/);
    await p.reload();
    await mainText(p);
    expect(await listed.innerText()).not.toContain("I am checking");
    // only a row that gives something back says so
    const dealtRow = rows.filter({ hasText: "picture J-3" });
    expect(await dealtRow.innerText()).toContain("Dealt with: close it");
    expect(await dealtRow.innerText()).not.toContain("give it back");
    // Enter in any field of any row presses nothing
    const fields = p.locator("[data-testid=open-row] input:visible");
    expect(await fields.count()).toBeGreaterThan(4);
    for (let i = 0; i < await fields.count(); i += 1) {
      const field = fields.nth(i);
      if (await field.getAttribute("type") === "datetime-local") {
        await field.fill("2027-01-14T18:00");
      } else await field.fill("do NOT set it");
      // the row's own words box is filled, so only Enter is in the way
      await field.locator("xpath=ancestor::form//input[@name='words']")
        .fill("do NOT set it");
      await field.press("Enter");
      await p.waitForTimeout(1_500);
      expect(p.url(), `field ${i}`).not.toMatch(/[?&](r|e)=/);
    }
    // a date press with no date is refused aloud
    const dated = rows.filter({ hasText: "new date" });
    await dated.locator("input[name=date]").fill("");
    await dated.locator("button[value=date]").click();
    await p.waitForURL(/e=no-date/, { timeout: 90_000 });
    expect(await mainText(p)).toContain("Choose the date first");
    // a refused press shows the tool's own reason, and keeps the line
    const none = rows.filter({ hasText: "maker 9" });
    await none.locator("input[name=words]").fill("Give it back.");
    await none.locator("button[value=settled]").click();
    await p.waitForURL(/e=refused/, { timeout: 90_000 });
    expect(await mainText(p)).toContain("nothing could be given back");
    expect(await none.locator("input[name=words]").inputValue())
      .toBe("Give it back.");
    await listed.locator("input[name=words]").fill("Do not buy it.");
    await listed.locator("button[value=stop]").click();
    await p.waitForURL(/r=ok/, { timeout: 90_000 });
    expect(await mainText(p)).toContain("Do not buy it.");
    expect(await listed.locator("button[value=stop]").count()).toBe(0);
    const dealt = rows.filter({ hasText: "picture J-3" });
    await dealt.locator("input[name=words]").fill("Spoke to them.");
    await dealt.locator("button[value=settled]").click();
    await p.waitForFunction(() => document
      .querySelectorAll("[data-testid=open-row]").length === 3, null,
    { timeout: 90_000 });
    await ctx.close();
  }, 300_000);
});
