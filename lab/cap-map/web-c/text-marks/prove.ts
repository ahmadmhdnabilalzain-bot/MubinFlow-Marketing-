// Live proof for capc-text-marks: render the lab page in Chromium at
// 1440 and 375 wide, plus reduced motion; file frames and a run log.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle, launch } from
  "../../../../packages/site-runtime/src/fx/text-marks/harness";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "frames");
const log: string[] = [];
const say = (s: string): void => { log.push(s); console.log(s); };

async function run(name: string, width: number, reduce: boolean,
  b: Awaited<ReturnType<typeof launch>>): Promise<void> {
  const ctx = await b.newContext({ viewport: { width, height: 900 },
    reducedMotion: reduce ? "reduce" : "no-preference" });
  const p = await ctx.newPage();
  const errs: string[] = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`file://${join(here, "index.html")}`);
  await p.waitForFunction(() => (window as never as { __marks?: unknown })
    .__marks);
  const info = await p.evaluate(() => (window as never as { __marks: {
    boxes: HTMLElement[]; animations: Animation[] }[] }).__marks.map((m) => ({
    boxes: m.boxes.length, kind: m.boxes[0]?.className,
    origin: m.boxes[0]?.style.transformOrigin, anims: m.animations.length,
    w: m.boxes.map((x) => Math.round(x.getBoundingClientRect().width)) })));
  say(`${name}: ${width}px reduced=${reduce} marks=${info.length}`);
  info.forEach((m, i) => say(`  mark ${i}: ${m.boxes} line box(es) ` +
    `${m.kind} origin=${m.origin} animations=${m.anims} widths=${m.w}`));
  if (!reduce) {
    await p.evaluate(() => (window as never as { __marks: { animations:
      Animation[] }[] }).__marks.forEach((m) => m.animations.forEach((a) => {
      a.pause(); a.currentTime = 150;
    })));
    await p.screenshot({ path: join(out, `${name}-early.png`) });
    await p.evaluate(() => (window as never as { __marks: { animations:
      Animation[] }[] }).__marks.forEach((m) => m.animations.forEach((a) =>
      a.finish())));
  }
  await p.evaluate(() => (window as never as { __focus: { setActive:
    (i: number) => void } }).__focus.setActive(2));
  await p.screenshot({ path: join(out, `${name}-final.png`),
    fullPage: true });
  say(`  page errors: ${errs.length}`);
  await ctx.close();
}

await mkdir(out, { recursive: true });
await writeFile(join(here, "text-marks.js"), await bundle());
const b = await launch();
say(`run ${new Date().toISOString()}`);
await run("desktop-1440", 1440, false, b);
await run("phone-375", 375, false, b);
await run("reduced-1440", 1440, true, b);
await b.close();
await writeFile(join(here, "run.log"), log.join("\n") + "\n");
