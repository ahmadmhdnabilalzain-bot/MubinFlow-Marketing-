// A search client's delivery, walked whole in a real browser: they read
// and approve the change set, the host delivers, they follow the message
// and download the pack, and it is still there after a restart.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readZip as unzip }
  from "../../../../packages/marketing/tests/marketing/zip-kit";
import { chromium, mainText, makeRun, signInAs, startApp, type Server, loaded }
  from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
// the server's own start folder, never the web app's (as deployed)
const HOST = path.resolve(WEB, "../../packages/host-prod");
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let run: string, records: string, env: Record<string, string>;
const script = (name: string, from: string, ...args: string[]) => {
  const r = spawnSync("npx", ["tsx",
    path.join(WEB, "scripts", `${name}.ts`), ...args],
    { cwd: from, encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
};

beforeAll(async () => {
  run = makeRun();
  records = mkdtempSync(path.join(tmpdir(), "pack-records-"));
  env = { MARKETING_SERVICE_FOLDER: records,
    MARKETING_ZIPS_DIR: mkdtempSync(path.join(tmpdir(), "pack-zips-")) };
  script("add-search-order", WEB, records, "demo-bakery", "S1");
  app = await startApp(run, 3153, env);
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function signedIn() {
  const ctx = await browser.newContext({ acceptDownloads: true,
    viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  return { p, ctx };
}

/** Follows the delivery message and saves the file the button gives. */
async function download() {
  const { p, ctx } = await signedIn();
  await p.goto(`${app.url}/client/messages`);
  const mail = p.locator("main li", { hasText: "pack is ready" });
  await mail.locator("a").click();
  await p.waitForSelector("[data-testid=order-download]");
  const [got] = await Promise.all([p.waitForEvent("download"),
    p.click("[data-testid=order-download]")]);
  const bytes = readFileSync(await got.path());
  await ctx.close();
  return { bytes, name: got.suggestedFilename() };
}

describe("a delivered search pack", () => {
  it("has no button before delivery, then downloads whole", async () => {
    const { p, ctx } = await signedIn();
    await p.goto(`${app.url}/client/messages?piece=search/S1`);
    await loaded(p);
    expect(await p.locator("[data-testid=order-download]").count()).toBe(0);
    await p.click("button:has-text('Approve the change set')");
    await p.waitForSelector("main [role=status]");
    expect(await mainText(p)).toContain("You approved it.");
    await ctx.close();
    script("deliver-search-order", HOST, records,
      mkdtempSync(path.join(tmpdir(), "pack-out-")));
    const got = await download();
    expect(got.name).toBe("search-pack.zip");
    const files = [...unzip(got.bytes).keys()];
    // the message's three: the change set, the guide, the set-up steps
    expect(files).toContain("change-set.en.md");
    expect(files).toContain("change-set.ar.md");
    expect(files.filter((f) => /guide/i.test(f)).length)
      .toBeGreaterThan(0);
    console.log(`pack: ${files.join(", ")}`);
  }, 240_000);

  it("is not handed to anyone but that client's person", async () => {
    const url = `${app.url}/client/messages/pack/S1`;
    expect((await fetch(url)).status).toBe(401);
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await signInAs(p, app.url, "operator");
    expect((await p.request.get(url)).status()).toBe(403);
    await ctx.close();
  }, 120_000);

  it("is still there after a restart", async () => {
    app.stop();
    app = await startApp(run, 3153, env);
    expect((await download()).bytes.length).toBeGreaterThan(200);
  }, 240_000);
});
