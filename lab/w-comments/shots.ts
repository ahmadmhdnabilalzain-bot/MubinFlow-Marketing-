// Photographs the screens of LEDGER 4zh on made-up data: no model or
// payment call. From apps/web:
//   npx tsx ../../lab/w-comments/shots.ts <out-folder>
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from
  "../../apps/web/tests/e2e/kit";
import {
  confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
} from "../../apps/web/src/server/social-test-kit";
import { paymentRecord } from "../../packages/signup/src";
import { CLIENT } from "../../apps/web/tests/job-world";
import { ORDER, seed } from "../w-marketing-screens/seed";
import { artOf } from "../w-marketing-screens/shoot";
import { fileLessons } from "../../tools/lib/app-lessons.mjs";
import { keepReading } from "../../tools/lib/client-wishes.mjs";

const OUT = path.resolve(process.argv[2] ?? "shots");
const AT = "2026-12-22T10:00:00Z";
const meta = { words: "Please don't mix our two products", at: AT,
  piece: "p4", order: ORDER, service: "social" };

async function learnt(folder: string) {
  const rec = fileRecords(path.join(folder, "service"));
  await keepReading(rec, CLIENT, { wishes: [
    { say: "Keep the bread and the cakes in separate posts.",
      replaces: [] },
    { say: "Never use the word see.", ban: ["see"], replaces: [] }],
  facts: ["Most of your orders come from nearby offices."] }, meta);
  const lesson = (rule: string) => ({ rule, what: "Picture not tied to "
    + "the words", missed: "The picture was not checked against the "
    + "caption", judge: "idea-check", ground: "brief" });
  const lm = { client: CLIENT, comment: "Why the keys?", terms: [],
    at: AT, service: "social" };
  await fileLessons(rec, [lesson("Do say what each picture has to do "
    + "with the words."), lesson("Do keep one product to a piece.")], lm);
  return rec;
}

const DIRECTION = { pick: 0, shownAt: new Date().toISOString(),
  reminded: false, options: [
    { say: "Your office breakfast, ordered once and ready at eight.",
      why: "Office buyers want one thing less to arrange." },
    { say: "Bread that was dough yesterday, not last week.",
      why: "Neighbours choose us for freshness they can taste." },
    { say: "A cake for the date you cannot move.",
      why: "People order early when the day matters." }] };

async function extras(folder: string) {
  const rec = await learnt(folder);
  const key = `${CLIENT}/campaign`;
  await openSocialOrder(rec, { client: CLIENT, order: "campaign",
    business: "Kestrel Bakery", count: 4, regulated: false });
  await confirmSocialBrief(rec, CLIENT, "campaign", { business:
    "Kestrel Bakery", sector: "bakery", goals: "orders", tone: "warm",
  days: [] });
  await markSocialPaid(rec, CLIENT, "campaign", paymentRecord("campaign",
    { id: "evt_demo_2", amountFils: 200000 }, AT));
  const c = await rec.get<object>("social-order", key);
  await rec.put("social-order", key, { ...c, pieces: [],
    direction: DIRECTION });
  const k = `${CLIENT}/${ORDER}`;
  const o = await rec.get<any>("social-order", k);
  o.pieces[3].replies = [{ en: "We chose it to show the morning opening. "
    + "We will change the picture.", ar: "" },
  { en: "Noted for all your work from now on: Never use the word see.",
    ar: "" }];
  await rec.put("social-order", k, o);
}

const SHOTS = [
  { name: "learnt", url: "/client/learnt" },
  { name: "direction", url: "/client/month/campaign" },
  { name: "replies", url: `/client/month/${ORDER}`,
    from: "We chose it to show" }];
// the operator's page needs the operator's sign-in, by e-mailed code
const LESSONS = { name: "lessons", url: "/owner/quality",
  from: "Do say what each picture" };
const OPERATOR = "operator@example.test";

async function main() {
  mkdirSync(OUT, { recursive: true });
  const w = await seed([artOf(1)]);
  await extras(w.folder);
  for (const k of ["MARKETING_AUTH", "MARKETING_SERVICE_FOLDER",
    "MARKETING_RUN_FOLDER"]) delete process.env[k];
  const browser = await chromium.launch();
  try {
    await run(browser, w.folder, 3171, SHOTS, {},
      (p, url) => signInAs(p, url, "owner"));
    await run(browser, w.folder, 3173, [LESSONS], { MARKETING_AUTH:
      "scripted", MARKETING_OWNER_EMAILS: OPERATOR,
      MARKETING_OPERATOR_EMAILS: OPERATOR }, byCode);
  } finally { await browser.close(); }
}

async function byCode(p: any, url: string) {
  await p.goto(`${url}/sign-in`);
  await p.fill("#email", OPERATOR);
  await p.click("form:has(#email) button");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button");
  await p.waitForLoadState("networkidle");
}

async function run(browser: any, folder: string, port: number,
  shots: any[], env: Record<string, string>,
  signIn: (p: any, url: string) => Promise<void>) {
  const app = await startApp(folder, port,
    { MARKETING_SERVICE_FOLDER: folder, ...env });
  try {
    for (const width of [1440, 390]) {
      const p = await (await browser.newContext({ viewport: { width,
        height: 900 }, deviceScaleFactor: 2, bypassCSP: true })).newPage();
      p.setDefaultTimeout(180_000);
      await signIn(p, app.url);
      for (const s of shots) await shot(p, app.url, s, width);
    }
  } finally { app.stop(); }
}

async function shot(p: any, base: string, s: any,
  width: number) {
  await p.goto(`${base}${s.url}?lang=en`, { waitUntil: "networkidle" });
  await p.waitForFunction("!/Loading your page/.test("
    + "document.body.innerText)");
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  if ("from" in s) await p.getByText(s.from!).first()
    .scrollIntoViewIfNeeded().catch(() => console.log("no", s.from));
  await p.waitForTimeout(1500);
  const wide = await p.evaluate("document.documentElement.scrollWidth");
  await p.screenshot({ path: path.join(OUT, `${s.name}-${width}.png`),
    fullPage: !("from" in s) });
  console.log(s.name, width, "scrollWidth", wide, new URL(p.url()).pathname);
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
