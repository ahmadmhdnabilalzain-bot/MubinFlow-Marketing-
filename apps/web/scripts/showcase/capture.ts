// One command for the home screens: seeds each example client, starts
// the app on it and captures its home at 2x, desktop and phone, in
// English and Arabic, dark and light.
//   npx tsx scripts/showcase/capture.ts <out-folder> [world ...]
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, signInAs, startApp } from "../../tests/e2e/kit";
import { WORLDS } from "./worlds";

const WEB = path.resolve(import.meta.dirname, "../..");
const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error("usage: capture.ts <out-folder> [world ...]");
mkdirSync(out, { recursive: true });
export const SIZES = { desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 } };

for (const w of WORLDS.filter((x) => !only.length || only.includes(x.id))) {
  const r = spawnSync("npx", ["tsx", "scripts/showcase/seed.ts", w.id],
    { cwd: WEB, encoding: "utf8",
      env: { ...process.env, MARKETING_RUN_FOLDER: "" } });
  const folder = /^FOLDER (\S+)/m.exec(r.stdout)?.[1];
  if (!folder) throw new Error(r.stderr || r.stdout);
  process.stderr.write(r.stderr);
  const app = await startApp(folder, 3155, { MARKETING_SIGNUP: "scripted",
    MARKETING_SERVICE_FOLDER: folder });
  const browser = await chromium.launch();
  try {
    for (const [name, viewport] of Object.entries(SIZES)) {
      const ctx = await browser.newContext({ viewport,
        // at rest: nothing caught mid-roll, nothing still to scroll in
        reducedMotion: "reduce",
        deviceScaleFactor: 2, isMobile: name === "phone",
        hasTouch: name === "phone" });
      const p = await ctx.newPage();
      p.setDefaultTimeout(180_000);
      await signInAs(p, app.url, "owner");
      for (const lang of ["en", "ar"]) {
        await p.goto(`${app.url}/client?lang=${lang}`,
          { waitUntil: "networkidle" });
        await p.waitForSelector("main h1");
        // the development server's own badge is not part of the app
        await p.evaluate(() => document.querySelectorAll("nextjs-portal")
          .forEach((e) => e.remove()));
        // lazy pictures load as they are scrolled to
        await p.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 400) {
            scrollTo(0, y);
            await new Promise((done) => setTimeout(done, 60));
          }
          scrollTo(0, 0);
          await Promise.all([...document.images].map((i) => i.decode()
            .catch(() => { throw new Error(`no picture at ${i.src}`); })));
        });
        const file = (part: string) => path.join(out,
          `${w.id}-home-${name}-${lang}${part}.png`);
        // dark is the home's own; light is asked for by the page
        for (const theme of ["dark", "light"]) {
          await p.evaluate((t: string) => document.documentElement
            .setAttribute("data-theme", t), theme);
          const tail = theme === "light" ? "-light" : "";
          await p.screenshot({ path: file(tail) });
          await p.screenshot({ path: file(`${tail}-full`),
            fullPage: true });
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); app.stop(); }
}
