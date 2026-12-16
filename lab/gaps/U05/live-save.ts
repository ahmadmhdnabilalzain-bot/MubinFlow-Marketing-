import { chromium, makeRun, signInAs, startApp } from "../../../apps/web/tests/e2e/kit";
const folder = makeRun();
const app = await startApp(folder, 3193);
const browser = await chromium.launch();
const state = (p: import("playwright").Page) => p.evaluate(() =>
  [...document.querySelectorAll("[data-testid=setup-choices] input")]
    .filter((i) => (i as HTMLInputElement).checked)
    .map((i) => `${(i as HTMLInputElement).name}=${(i as HTMLInputElement).value}`));
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 1400 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client/setup`);
  await p.waitForLoadState("networkidle");
  console.log("before:", await state(p));
  await p.locator("input[name=offers][value=no]").check();
  await p.locator("input[name=leads][value=whatsapp]").check();
  await p.locator("input[name=focus][value=emirate]").check();
  await p.locator("input[name=messages][value=agency]").check();
  await p.locator("input[name=comments][value=client]").check();
  await p.locator("input[name=considerArabic]").check();
  await p.getByRole("button", { name: "Save your choices" }).click();
  await p.waitForLoadState("networkidle");
  console.log("after save, url:", p.url());
  await p.goto(`${app.url}/client/setup?step=files`);
  await p.goto(`${app.url}/client/setup`);
  await p.waitForLoadState("networkidle");
  console.log("after reload:", await state(p));
  await p.locator("input[name=considerArabic]").uncheck();
  await p.locator("input[name=offers][value=yes]").check();
  await p.getByRole("button", { name: "Save your choices" }).click();
  await p.waitForLoadState("networkidle");
  await p.goto(`${app.url}/client/setup`);
  console.log("after a second save:", await state(p));
  await p.locator("[data-testid=setup-choices]").screenshot(
    { path: "../../lab/gaps/U05/setup-choices-saved.png" });
} finally { await browser.close(); app.stop(); }
