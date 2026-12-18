// The live run: the real exports on real models, today, filed in
// lab/w-gap-mockups/ with a log. `pnpm --filter ... live`.
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingDefaults, marketingExportEmbed, marketingExportImage,
  marketingExportVideo, marketingMotion, type Shoot } from "../src/index";
import { bundle, openPage } from "./bundle";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../../lab/w-gap-mockups");
mkdirSync(out, { recursive: true });
const { browser, page } = await openPage(await bundle());
const log: string[] = [`Live run ${new Date().toISOString()}`];
const say = (l: string) => { log.push(l); console.log(l); };
const shootFor = (id: string): Shoot => async (s, w, h, type) => {
  const u = await page.evaluate(([i, q, a, b, t]) => (globalThis as
    unknown as { LIVE: { shoot: (...x: unknown[]) => string } }).LIVE.shoot(
    i, q, a, b, t), [id, s, w, h, type] as const);
  return Buffer.from(u.split(",")[1]!, "base64");
};
const kb = (f: string) => `${Math.round(statSync(f).size / 1024)} KB`;

for (const [id, pose] of [["device", { turn: 31 }], ["laptop", { turn: 24 }],
  ["t-shirt", { tilt: 0, turn: 0 }], ["credit-card", { tilt: -40 }]] as
  const) {
  const f = path.join(out, `${id}.png`);
  writeFileSync(f, await marketingExportImage(shootFor(id), pose, "png"));
  say(`png ${id} 4:5 1x -> ${kb(f)}`);
}
const j = path.join(out, "device.jpg");
writeFileSync(j, await marketingExportImage(shootFor("device"), { frame:
  "16:9" }, "jpg"));
say(`jpg device 16:9 -> ${kb(j)}`);
const t = path.join(out, "device-clear.png");
writeFileSync(t, await marketingExportImage(shootFor("device"), {
  transparent: true }, "png"));
say(`png device transparent -> ${kb(t)}`);

const mp4 = path.join(out, "device-orbit.mp4");
const n = await marketingExportVideo(shootFor("device"), { frame: "9:16" },
  marketingMotion("orbit", marketingDefaults(), 3), { out: mp4,
  dir: "/tmp/mockup-frames", fps: 30, seconds: 3, longEdge: 640 });
say(`mp4 device orbit 3 s 30 fps, ${n} frames -> ${kb(mp4)}`);

const js = await bundle("embed.ts");
const html = marketingExportEmbed(js, "laptop", { frame: "16:9" });
const h = path.join(out, "laptop-embed.html");
writeFileSync(h, html);
const p2 = await browser.newPage({ viewport: { width: 640, height: 360 } });
await p2.goto(`file://${h}`);
await p2.waitForTimeout(2500);
const before = await p2.screenshot();
await p2.mouse.move(300, 180); await p2.mouse.down();
await p2.mouse.move(420, 200); await p2.mouse.up();
await p2.waitForTimeout(1500);
const after = await p2.screenshot();
say(`html embed laptop -> ${kb(h)}; drag changed the picture: ${
  !before.equals(after)}`);
writeFileSync(path.join(out, "laptop-embed.png"), after);
writeFileSync(path.join(out, "live-run.md"), `${log.join("\n\n")}\n`);
await browser.close();
