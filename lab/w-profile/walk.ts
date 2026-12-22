// The profile page tried in the running web app, on invented data: add,
// change and remove a line, remove a document, by pointer and keyboard,
// English and Arabic, 390 and 1440 wide. No model call. From apps/web:
//   npx tsx ../../lab/w-profile/walk.ts <out-folder>
import assert from "node:assert/strict";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium, makeRun, signInAs, startApp } from
  "../../apps/web/tests/e2e/kit";
import { fileRecords } from "../../apps/web/src/server/social-test-kit";
const CLIENT = "demo-bakery";
import { seeded } from "./seed-page";

const OUT = path.resolve(process.argv[2] ?? "shots");
const NEW = "We close on the first day of Eid.";

async function open(p: any, url: string, lang: "en" | "ar") {
  await p.goto(`${url}/client/profile?lang=${lang}`,
    { waitUntil: "networkidle" });
  await p.getByTestId("profile-page").waitFor();
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
}

const line = (p: any, words: string) => p.getByTestId("profile-line")
  .filter({ hasText: words });
const settled = async (p: any, words: string, count: number) => {
  await p.waitForFunction(([w, n]: [string, number]) => [...document
    .querySelectorAll('[data-testid="profile-line"] > div:first-child '
      + "> p:first-child")].filter((e) => e.textContent!.includes(w))
    .length === n, [words, count]);
};

async function walk(p: any, url: string) {
  await open(p, url, "en");
  const add = p.locator("details.group\\/add").first();
  await add.locator("summary").click();
  await add.locator("textarea").fill(NEW);
  await add.locator("select").selectOption("business");
  await add.getByRole("button").click();
  await settled(p, NEW, 1);
  console.log("added");
  // by keyboard: focus the row's control, open, edit, save
  await line(p, NEW).locator("summary").focus();
  await p.keyboard.press("Enter");
  await line(p, NEW).locator("textarea").fill(`${NEW} All day.`);
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await settled(p, "All day.", 1);
  console.log("changed by keyboard");
  const gone = line(p, "All day.");
  await gone.locator("summary").click();
  await gone.locator("form").nth(1).getByRole("button").click();
  await settled(p, "All day.", 0);
  console.log("removed");
  const paper = p.getByTestId("profile-document")
    .filter({ hasText: "Breakfast menu" });
  await paper.locator("summary").last().click();
  await paper.locator("form button").click();
  await settled(p, "Trays for ten", 0);
  await settled(p, "Cakes made to order", 1);
  await open(p, url, "en");
  assert.equal(await p.getByText("Breakfast menu").count(), 0);
  assert.equal(await p.getByText("Trays for ten").count(), 0);
  console.log("document removed with its lines");
}

async function measure(p: any, name: string) {
  const r = await p.evaluate(() => ({
    over: document.documentElement.scrollWidth - window.innerWidth,
    small: [...document.querySelectorAll('[data-testid="profile-page"] '
      + ":is(summary,button,select,a)")].filter((e) => {
      const b = e.getBoundingClientRect();
      return b.height > 0 && (b.height < 44 || b.width < 44);
    }).map((e) => `${e.tagName} ${e.textContent?.slice(0, 30)} ${
      Math.round(e.getBoundingClientRect().height)}`) }));
  console.log(name, "overflow", r.over,
    name.includes("390") ? `small targets ${JSON.stringify(r.small)}` : "");
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const folder = makeRun();
  const records = fileRecords(path.join(folder, "service"));
  const browser = await chromium.launch();
  const app = await startApp(folder, 3177,
    { MARKETING_SERVICE_FOLDER: folder });
  try {
    for (const width of [1440, 390]) {
      await records.put("client-dossier", CLIENT, seeded(CLIENT));
      const p = await (await browser.newContext({ bypassCSP: true,
        viewport: { width, height: 900 },
        hasTouch: width === 390 })).newPage();
      p.setDefaultTimeout(60_000);
      await signInAs(p, app.url, "owner");
      for (const lang of ["en", "ar"] as const) {
        await open(p, app.url, lang);
        await measure(p, `${lang}-${width}`);
        await p.screenshot({ fullPage: true,
          path: path.join(OUT, `${lang}-${width}.png`) });
      }
      await open(p, app.url, "en");
      const first = line(p, "Office managers");
      await first.locator("summary").click();
      await first.scrollIntoViewIfNeeded();
      await p.screenshot({ path: path.join(OUT, `open-${width}.png`) });
      await walk(p, app.url);
      await p.screenshot({ fullPage: true,
        path: path.join(OUT, `after-${width}.png`) });
    }
  } finally {
    app.stop();
    await browser.close();
    rmSync(folder, { recursive: true, force: true });
  }
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
