// The client's timeline of a website job on the home page in a browser
// (LEDGER 4yn, 4kg), on a made-up client's store written by the store's
// own door. TIMELINE_SHOTS names a folder for screenshots.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileHost } from "@payroll/marketing-host-file";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const CLIENT = "fixture-site", JOB = "C-0001-J001";
const SHOTS = process.env["TIMELINE_SHOTS"];
const TALL = 2600;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const BY = { kind: "system" as const, id: "flow" };

// two changes in a row, work on the build, then one more change
const HISTORY = [
  { kind: "opened", ref: undefined, step: undefined, d: 1 },
  { kind: "order-file", ref: "amendment-1", step: undefined, d: 2 },
  { kind: "order-file", ref: "amendment-2", step: undefined, d: 3 },
  { kind: "step-started", ref: undefined, step: "website-build", d: 4 },
  { kind: "order-file", ref: "amendment-3", step: undefined, d: 5 },
] as const;

async function folderOf() {
  const folder = mkdtempSync(path.join(tmpdir(), "web-timeline-"));
  const h = await openFileHost(path.join(folder, "host"), {});
  if (!h.ok) throw new Error(h.message);
  const put = async (kind: "job" | "job-history", key: string,
    record: object) => {
    const made = await h.host.ports.store.create(CLIENT, kind,
      record as never);
    if (!made.ok) throw new Error(`${kind} ${key}: ${made.message}`);
  };
  await put("job", JOB, { client: CLIENT, number: JOB, n: 1,
    kind: "website", title: "Fixture Bakery site", openedBy: BY,
    openedAt: at(1) });
  for (const [i, e] of HISTORY.entries()) {
    await put("job-history", `${i + 1}`, { client: CLIENT, jobNumber: JOB,
      seq: i + 1, at: at(e.d), by: BY, kind: e.kind, what: "Fixture",
      ...(e.ref ? { ref: e.ref } : {}),
      ...(e.step ? { step: e.step } : {}) });
  }
  await h.host.close();
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client: CLIENT, people: { owner: { userId: "u-owner-fixture",
      name: "Fixture Owner", role: "client-owner" } } }));
  return folder;
}

beforeAll(async () => {
  app = await startApp(await folderOf(), 3184);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

type Step = { step: string | null; at: string };

async function home(lang: "en" | "ar", width: number) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2,
    viewport: { width, height: 900 } });
  await ctx.addCookies([{ name: "mf_locale", value: lang, url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client`);
  await mainText(p);
  const box = p.locator('[data-testid="order-timeline"]');
  await box.waitFor({ timeout: 90_000 });
  if (SHOTS) {
    // tall for the crop, so no fixed bar lies across the card
    await p.setViewportSize({ width, height: TALL });
    await box.screenshot({ path: path.join(SHOTS,
      `timeline-${lang}-${width}.png`) });
    await p.setViewportSize({ width, height: 900 });
  }
  const steps: Step[] = await p.locator('[data-testid="timeline-entry"]')
    .evaluateAll((rows: Element[]) => rows.map((r) => ({
      step: r.getAttribute("data-step"),
      at: r.closest("li")?.querySelector("time")
        ?.getAttribute("dateTime") ?? "" })));
  const text = await box.innerText();
  const next = await p.locator('[data-testid="timeline-next"]').first()
    .getAttribute("data-step");
  await ctx.close();
  return { steps, text, next };
}

describe("a website job's timeline on the client's home", () => {
  it("shows its recorded steps, newest first, with nothing internal",
    async () => {
      const { steps, text, next } = await home("en", 1100);
      // no sign-up, so no payment is asked of it
      expect(next).toMatch(/^[a-z-]+$/);
      expect(next).not.toBe("payment");
      if (SHOTS) {
        writeFileSync(path.join(SHOTS, "render.txt"), `${text}\n`);
      }
      const times = steps.map((s: Step) => s.at);
      expect(times.every(Boolean)).toBe(true);
      expect(times).toEqual([...times].sort().reverse());
      // 4yg: changes in a row are one row; one with work between is not
      expect(steps.map((s: Step) => s.step)).toEqual(["brief-amended",
        "build-started", "brief-amended", "order-placed"]);
      expect(text).toMatch(/2 changes, last on/);
      expect(text).not.toMatch(/USD|AED|agent|council|claude|refus|Fixture/i);
    }, 180_000);
  it.each([["en", 1440], ["en", 390], ["ar", 1440], ["ar", 1100],
    ["ar", 390]] as const)("reads in %s at %i px", async (lang, width) => {
    const { steps } = await home(lang, width);
    expect(steps.length).toBeGreaterThan(2);
  }, 180_000);
});
