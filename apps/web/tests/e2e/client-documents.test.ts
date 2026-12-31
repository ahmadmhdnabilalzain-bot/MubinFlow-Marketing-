// The client alone approves the site copy in the browser: is refused on a
// wrong word, then approves it, and on the order as it stood asks a change.
// Made-up order, scripted sign-in, no model call.
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileHost } from "@payroll/marketing-host-file";
// the seat that gives the made turns their points (no model call)
import "../../../../tools/lib/points-stand-in.mjs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { approvalOrder, orderOf, WORD }
  from "../../../../tools/fixtures/site-approval-order.mjs";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const CLIENT = "demo-bakery";
const SHOTS = process.env["APPROVE_SHOTS"];
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let app: Server;
let file = "";
let home = "";
let fresh = "";

async function runFolder() {
  const folder = mkdtempSync(path.join(tmpdir(), "web-docs-"));
  const h = await openFileHost(path.join(folder, "host"), {});
  if (!h.ok) throw new Error(h.message);
  const made = await h.host.ports.store.create(CLIENT, "signup-order", {
    id: "order-docs", client: CLIENT, service: "website",
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    lines: [{ kind: "service", description: "Fixture",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    // documents are made only for a paid order (LEDGER 5dw)
    grossFils: 100, state: "paid",
    paidAt: "2026-12-01T09:05:00.000Z",
    notices: [], createdAt: "2026-12-01T09:00:00.000Z" });
  if (!made.ok) throw new Error(made.message);
  await h.host.close();
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client: CLIENT, people: { owner: { userId: "u-owner-fixture",
      name: "Fixture Owner", role: "client-owner" } } }));
  return folder;
}

beforeAll(async () => {
  const made = await approvalOrder(CLIENT);
  file = made.file;
  home = path.dirname(file);
  fresh = mkdtempSync(path.join(tmpdir(), "docs-fresh-"));
  cpSync(home, fresh, { recursive: true });
  browser = await chromium.launch();
  app = await startApp(await runFolder(), 3187, {
    MARKETING_ORDERS_DIR: made.dir,
    MARKETING_REPO_ROOT: path.resolve(import.meta.dirname, "../../../..") });
}, 240_000);
afterAll(async () => { app?.stop(); await browser?.close(); });

async function open(lang: "en" | "ar", width: number) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2,
    viewport: { width, height: 900 } });
  await ctx.addCookies([{ name: "mf_locale", value: lang, url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client/documents`);
  await mainText(p);
  await p.getByTestId("doc-website-copy").waitFor({ timeout: 90_000 });
  return { ctx, p };
}

it("shows the copy readably, both widths and languages", async () => {
  for (const lang of ["en", "ar"] as const) for (const w of [390, 1440]) {
    const { ctx, p } = await open(lang, w);
    const copy = p.getByTestId("doc-website-copy");
    expect(await copy.getByTestId("doc-page").count()).toBe(2);
    const text = await p.locator("main").innerText();
    expect(text).toContain("Cakes made for your event.");
    expect(text).toContain("كعك");
    expect(text).not.toMatch(/USD|gloss|seat|reviewer|sonnet|haiku/i);
    const wide = await p.evaluate(() => document.documentElement
      .scrollWidth - window.innerWidth);
    expect(wide).toBeLessThanOrEqual(0);
    const [en, ar] = await Promise.all(["en", "ar"].map((l) => copy
      .locator(`section div[lang="${l}"]`).first().boundingBox()));
    if (w === 1440) expect(Math.abs(en!.y - ar!.y)).toBeLessThan(2);
    else expect(ar!.y).toBeGreaterThan(en!.y);
    // the picture shows the site copy, the two languages together
    await copy.evaluate((el: Element) => {
      el.scrollIntoView();
      scrollBy(0, -72);
    });
    if (SHOTS) await p.screenshot({
      path: path.join(SHOTS, `documents-${lang}-${w}.png`) });
    await ctx.close();
  }
}, 240_000);

it("refuses a wrong word, then approves the copy once", async () => {
  const { ctx, p } = await open("en", 1440);
  const before = orderOf(file);
  await p.goto(`${app.url}/client`);
  await p.getByText("Your website text waits for your approval")
    .waitFor({ timeout: 90_000 });
  await p.getByText("Read and approve").click();
  await p.getByTestId("word").fill("nonsense");
  await p.getByTestId("approve").click();
  await p.getByRole("alert").filter({ hasText: "confirming word" })
    .waitFor({ timeout: 90_000 });
  expect(orderOf(file).awaiting).toEqual(before.awaiting);
  await p.getByTestId("word").fill(WORD);
  await p.getByTestId("approve").dblclick();
  await p.getByText("Approved. Thank you.").waitFor({ timeout: 120_000 });
  expect(orderOf(file).awaiting).toHaveLength(0);
  expect(await p.getByTestId("doc-website-copy")
    .getAttribute("data-state")).toBe("approved");
  // our own papers are never put to the client
  expect(await p.locator('[data-testid="doc-website-brief"], '
    + '[data-testid="doc-arabic-brand-sheet"]').count()).toBe(0);
  await p.goto(`${app.url}/client`);
  await p.locator('[data-testid="order-timeline"]')
    .getByText("You approved your website documents")
    .waitFor({ timeout: 90_000 });
  expect(await p.getByText("waits for your approval").count()).toBe(0);
  await ctx.close();
}, 240_000);

it("asks a change by keyboard, and the copy comes back to us", async () => {
  // the same order as it stood before the approval
  rmSync(home, { recursive: true });
  cpSync(fresh, home, { recursive: true });
  const { ctx, p } = await open("en", 390);
  const copy = p.getByTestId("doc-website-copy");
  await copy.locator("summary").focus();
  await p.keyboard.press("Enter");
  await copy.getByRole("textbox", { name: "What should change?" })
    .fill("Please say we deliver in Dubai.");
  await p.getByTestId("send-website-copy").focus();
  await p.keyboard.press("Enter");
  await p.getByText("Your change was sent.").waitFor({ timeout: 90_000 });
  expect(await copy.getAttribute("data-state")).toBe("change-asked");
  expect(await p.getByTestId("approve").count()).toBe(0);
  expect(orderOf(file).awaiting).toHaveLength(0);
  await ctx.close();
}, 180_000);
