// The client's chat: typed in a real browser, counted in the database.
import { check, q, sleep } from "./env.mjs";
import { stall } from "./stubs.mjs";

const CHAT = "select record from records where collection='intake-chat' "
  + "and client='mubinflow-site'";
const turns = () => q(CHAT).split("\n").filter(Boolean)
  .flatMap((l) => JSON.parse(l).turns ?? []);
const count = (tag) => ({
  asked: turns().filter((t) => t.from === "client"
    && t.text.includes(`${tag} `)).length,
  answered: turns().filter((t) => t.from !== "client"
    && t.text.includes(`to ${tag}.`)).length });
export async function answered(tag, seconds, each = () => {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < seconds * 1000) {
    if (count(tag).answered) break;
    await each(); await sleep(3000);
  }
  await sleep(5000);
  return Math.round((Date.now() - t0) / 1000);
}
export const once = (name, tag, more) => { const c = count(tag);
  check(name, c.asked === 1 && c.answered === 1,
    `asked ${c.asked}, answered ${c.answered}${more ? `, ${more}` : ""}`); };

/** The one browser of a run and the own client's session. */
export const page = { browser: null, ctx: null };
export const B = (port = 3111) => `http://127.0.0.1:${port}/marketing`;
export async function signIn(c, email) {
  const p = await c.newPage();
  await p.goto(`${B()}/sign-in`);
  await p.fill("input[name=email]", email);
  await p.click("form:has(input[name=email]) button");
  await p.waitForURL(/sent=1/);
  await p.fill("input[name=code]", "123456");
  await p.click("form:has(input[name=code]) button");
  await p.waitForURL((u) => !u.pathname.endsWith("/sign-in"));
  return p;
}
export async function say(text, port = 3111) {
  const p = await page.ctx.newPage();
  await p.goto(`${B(port)}/client/chat?service=website`);
  await p.waitForTimeout(2000);
  const open = p.locator("[data-testid=chat-none] button[type=submit]");
  if (await open.count()) { await open.click(); await p.waitForTimeout(6000);
    await p.reload(); await p.waitForTimeout(2000); }
  await p.locator("main textarea:visible").first().fill(`${text} `);
  await p.locator("main form:has(textarea:visible) button[type=submit]")
    .first().click();
  await p.waitForTimeout(3000);
  await p.close();
}
export async function holding(tag, text) {
  stall.hold = true; const before = stall.held;
  await say(`${tag} ${text}`);
  for (let i = 0; i < 40 && stall.held === before; i += 1) await sleep(1000);
  check(`${tag}: the turn is in the middle`, stall.held > before);
}
