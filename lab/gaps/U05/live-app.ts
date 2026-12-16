import { chromium, makeRun, signInAs, startApp } from "../../../apps/web/tests/e2e/kit";
const folder = makeRun();
const app = await startApp(folder, 3191);
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 1400 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client/setup`);
  await p.waitForLoadState("networkidle");
  const text = await p.locator("body").innerText();
  const radios = await p.locator("input[type=radio][name=offers],"
    + "input[type=radio][name=leads],input[type=radio][name=focus],"
    + "input[type=radio][name=messages],input[type=radio][name=comments]")
    .count();
  console.log("radio choices for the five settings:", radios);
  console.log("consider-arabic box:", await p.locator(
    "input[type=checkbox][name=considerArabic]").count(), "checked:",
  await p.locator("input[name=considerArabic]").isChecked());
  console.log("textareas in the choices card:", await p.locator(
    "[data-testid=setup-choices] textarea").count());
  console.log("items:", await p.locator("[data-testid=setup-items] li")
    .allInnerTexts());
  console.log("expectation shown:", text.includes("This is an estimate"));
  await p.locator("input[name=offers][value=no]").check();
  await p.locator("input[name=leads][value=whatsapp]").check();
  await p.locator("input[name=focus][value=emirate]").check();
  await p.locator("input[name=messages][value=agency]").check();
  await p.locator("input[name=comments][value=client]").check();
  await p.locator("input[name=considerArabic]").check();
  await p.locator("input[name=considerArabic]").uncheck();
  console.log("ticked and left: offers",
    await p.locator("input[name=offers][value=no]").isChecked());
  await p.locator("[data-testid=setup-choices]").screenshot(
    { path: "../../lab/gaps/U05/setup-choices.png" });
  await p.goto(`${app.url}/client/questions`);
  await p.waitForLoadState("networkidle");
  console.log("questions page lands on:", new URL(p.url()).pathname,
    "| textareas:", await p.locator("textarea").count());
} finally { await browser.close(); app.stop(); }
