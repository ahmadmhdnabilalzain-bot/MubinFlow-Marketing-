// The owner's card on an order, in a browser (LEDGER 4te): brief v6 of
// the mubinflow.ae order shown to the signed-in owner; a wrong word is
// refused in words; the typed word signs (on a COPY of the order, never
// the live one). Screenshots: docs/screens/order-confirm.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { CLIENT, jobWorld } from "../job-world";

const REPO = path.resolve(import.meta.dirname, "../../../..");
const OUT = path.join(REPO, "docs/screens/order-confirm");
const ORDER = "mubinflow-ae-site";
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const w = await jobWorld();
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oce-"));
  const home = path.join(dir, CLIENT);
  fs.cpSync(path.join(REPO, "jobs", ORDER), home, { recursive: true });
  const f = path.join(home, "order.json");
  const o = JSON.parse(fs.readFileSync(f, "utf8"));
  o.awaiting = (o.awaiting ?? []).map((a: { doc: string }) => ({ ...a,
    doc: a.doc.replace(/^jobs\/mubinflow-ae-site\//, `${home}/`) }));
  fs.writeFileSync(f, JSON.stringify(o, null, 2));
  fs.mkdirSync(OUT, { recursive: true });
  app = await startApp(folder, 3191, { MARKETING_ORDERS_DIR: dir,
    MARKETING_REPO_ROOT: REPO });
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("the card", () => {
  // the phone first: the desktop run signs the copy at its end
  for (const [name, w, h] of [["phone", 390, 800],
    ["desktop", 1280, 800]] as const) {
    it(`shows brief v6 and takes the word, ${name}`, async () => {
      const ctx = await browser.newContext({ viewport: { width: w,
        height: h } });
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/orders/${ORDER}`);
      await p.waitForSelector('[data-testid="order-confirm"]',
        { timeout: 90_000 });
      expect(await p.innerText("main, body")).toContain("version 6");
      await p.screenshot({ path: `${OUT}/brief-${name}.png` });
      await p.fill('[data-testid="word"]', "banana");
      await p.click('[data-testid="sign"]');
      await p.waitForURL(/[?]e=wrong-word/, { timeout: 120_000 });
      expect(await p.innerText("body")).toContain("Nothing was signed");
      await p.screenshot({ path: `${OUT}/wrong-word-${name}.png` });
      if (name === "desktop") {
        await p.fill('[data-testid="word"]', "Confirmed");
        await p.click('[data-testid="sign"]');
        await p.waitForURL(/[?]r=ok/, { timeout: 120_000 });
        expect(await p.innerText("body")).toContain("We are writing the page");
        await p.screenshot({ path: `${OUT}/signed-copy-${name}.png` });
      }
      await ctx.close();
    }, 240_000);
  }
});
