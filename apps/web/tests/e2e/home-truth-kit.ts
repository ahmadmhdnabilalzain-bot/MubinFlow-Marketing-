// The steps both walks of an order's states share.
import { writeFileSync } from "node:fs";
import { CLIENT, jobWorld } from "../job-world";
import { kit as hostKit } from "../../src/server/host";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

export type World = Awaited<ReturnType<typeof jobWorld>>;
export type Seen = Record<"en" | "ar", Record<string, string>>;
type Browser = Awaited<ReturnType<typeof chromium.launch>>;

/** The folder, once the app that held it has gone. */
async function freed() {
  for (let i = 0; ; i++) {
    try { return await hostKit(); } catch (e) {
      if (i > 60) throw e;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

/** Changes the one world through the host, then lets the app have it. */
export async function moveOn(
  change: (k: Awaited<ReturnType<typeof hostKit>>) => Promise<unknown>) {
  delete (globalThis as { __mubin?: { kit?: unknown } }).__mubin?.kit;
  delete (globalThis as { __signup?: unknown }).__signup;
  const k = await freed();
  try { await change(k); } finally { await k.close(); }
}

/** Each screen's words, as a client reads them. */
async function screens(browser: Browser, app: Server, job: string,
  lang: "en" | "ar") {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  await ctx.addCookies([{ name: "mf_locale", value: lang,
    url: app.url }]);
  const out: Record<string, string> = {};
  for (const [name, route] of [["home", "/client"],
    ["orders", "/client/orders"], ["job", `/client/job/${job}`],
    ["waiting", "/client/waiting"], ["plan", "/client/plan"]]) {
    await page.goto(app.url + route!);
    out[name!] = (await mainText(page)).replace(/\n{2,}/g, "\n");
  }
  await ctx.close();
  return out;
}

export async function walk(browser: Browser, job: string, state: string,
  port: number, log: string[]): Promise<Seen> {
  const app = await startApp(process.env["MARKETING_RUN_FOLDER"]!, port);
  try {
    const seen = { en: await screens(browser, app, job, "en"),
      ar: await screens(browser, app, job, "ar") };
    for (const [lang, pages] of Object.entries(seen)) {
      for (const [name, text] of Object.entries(pages)) {
        log.push(`== ${state} / ${lang} / ${name}`, text.slice(0, 900));
      }
    }
    return seen;
  } finally { app.stop(); }
}

export const save = (file: string | undefined, log: string[]) => {
  if (file) writeFileSync(file, `${log.join("\n")}\n`);
};

export const all = (p: Record<string, string>) =>
  Object.values(p).join("\n");

export { CLIENT, jobWorld, chromium };
