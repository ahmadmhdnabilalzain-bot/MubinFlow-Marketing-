// Live scenario for U01 on the running app (scripted mail sink: the
// codes are held in the process and shown on the page; nothing is
// sent). Test mobile 050 000 0001 is a made-up number.
import { chromium, makeRun, startApp } from "../../../apps/web/tests/e2e/kit";

const folder = makeRun();
const app = await startApp(folder, 3141, { MARKETING_SIGNUP: "scripted",
  MARKETING_AUTH: "scripted", MARKETING_DEV_SIGNIN: "0",
  MARKETING_OPERATOR_EMAILS: "ops@example.test",
  MARKETING_SIGNUP_DEMO_TIERS: "1" });
const log = (...a: unknown[]) => console.log(...a);
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const p = await ctx.newPage();
  // 1. sign-up, first without a mobile number (server must refuse)
  await p.goto(`${app.url}/sign-up`);
  await p.fill("#email", "owner@example.test");
  await p.click("button[type=submit]");
  const note = await p.locator("[data-testid=scripted-note]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("button[type=submit]");
  await p.fill("#business", "Rimal Cafe");
  await p.evaluate(() => document.getElementById("mobile")
    ?.removeAttribute("required"));
  await p.check("input[name=accept]");
  await p.click("button[type=submit]");
  await p.waitForSelector("p[role=alert]");
  log("no mobile ->", p.url().split("?")[1], "|",
    await p.locator("p[role=alert]").innerText());
  // 2. with a mobile number
  await p.fill("#business", "Rimal Cafe");
  await p.fill("#mobile", "050 000 0001");
  await p.check("input[name=accept]");
  await p.click("button[type=submit]");
  await p.waitForURL(/\/checkout\/[^/?]+$/);
  log("signed up ->", p.url());
  await ctx.close();
  // 3. sign in with the e-mailed code
  const c2 = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const q = await c2.newPage();
  await q.goto(`${app.url}/sign-in`);
  await q.fill("#email", "owner@example.test");
  await q.click("form:has(#email) button");
  await q.waitForSelector("[data-testid=code-sent]");
  const mail = await q.locator("[data-testid=scripted-code]").innerText();
  log("mail sink:", mail, "| links on page:",
    await q.locator("a[href*=callback]").count());
  await q.fill("#code", "000000");
  await q.click("form:has(#code) button");
  await q.waitForSelector("p[role=alert]");
  log("wrong code ->", await q.locator("p[role=alert]").innerText());
  await q.fill("#code", /\d{6}/.exec(mail)![0]);
  await q.click("form:has(#code) button");
  await q.waitForURL((u) => !u.pathname.includes("sign-in"));
  log("signed in ->", q.url());
  await q.screenshot({ path: "lab/gaps/U01/signed-in.png" });
} finally { await browser.close(); app.stop(); }
