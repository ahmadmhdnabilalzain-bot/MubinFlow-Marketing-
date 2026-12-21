// The live proof: the nine effects, alone and as a chain, on one
// photograph-like scene at phone size (390 x 844), through the real
// stack in headless Chromium. Each must change pixels and none may be
// blank; the frame time is timed too. No model call, no spend.
// Run: pnpm --filter @payroll/marketing-fx-blur-lens live
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle, openPage } from "./bundle";
import { costOf } from "../src/index";
import type { Desc } from "./page";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-fx-blur-lens");
mkdirSync(out, { recursive: true });
const W = 390, H = 844;
const SOLO: [string, Record<string, number | string | number[]>][] = [
  ["gaussian-blur", { radius: 14 }], ["fast-blur", { radius: 14 }],
  ["bokeh-blur", { radius: 12 }],
  ["progressive-blur", { radius: 30, band: .08, position: .55 }],
  ["radial-blur", { angle: 24, centre: [.5, .6] }],
  ["zoom-blur", { strength: .3, centre: [.62, .45] }],
  ["bloom", { threshold: .55, radius: 28, intensity: 3 }],
  ["halation", { threshold: .6, radius: 44, intensity: 3 }],
  ["chromatic-aberration", { amount: 10 }]];
const CHAIN = [
  ["progressive-blur", { radius: 12, band: .12, position: .6 }],
  ["gaussian-blur", { radius: 2 }], ["bokeh-blur", { radius: 3 }],
  ["radial-blur", { angle: 5 }], ["zoom-blur", { strength: .06 }],
  ["bloom", { threshold: .6, radius: 20, intensity: 2 }],
  ["halation", { threshold: .65, radius: 30, intensity: 2 }],
  ["chromatic-aberration", { amount: 4 }]] as const;
const desc = (effects?: Desc["effects"]): Desc => ({ w: W, h: H,
  pic: { name: "photo", w: W, h: H }, ...(effects ? { effects } : {}) });

type R = { mode: string; reason: string | null; passes: number;
  png: string };
async function main(): Promise<void> {
  const { browser, page } = await openPage(await bundle());
  const live = <T,>(fn: string, ...a: unknown[]) => page.evaluate(
    ([f, args]) => (globalThis as unknown as { LIVE: Record<string,
      (...x: unknown[]) => unknown> }).LIVE[f as string]!(
      ...(args as unknown[])), [fn, a] as const) as Promise<T>;
  const save = (name: string, r: R) => writeFileSync(path.join(out, name),
    Buffer.from(r.png.split(",")[1]!, "base64"));
  const src = await live<R>("png", desc());
  save("source.png", src);
  const lines: string[] = [];
  let bad = 0;
  const row = async (id: string, d: Desc, name: string) => {
    const r = await live<R>("png", d);
    save(name, r);
    const df = await live<number>("meanDiff", src.png, r.png);
    const st = await live<{ sd: number; levels: number }>("stats", r.png);
    const ms = await live<number>("timeFrame", d);
    const ok = r.mode === "webgl" && df > .4 && st.sd > 10
      && st.levels > 40;
    if (!ok) bad++;
    const c = costOf(id);
    lines.push(`${id.padEnd(21)} ${name.padEnd(24)} `
      + `mode ${r.mode}, ${r.passes} stack passes, `
      + `${c ? `${c.taps} reads a pixel, ` : ""}`
      + `differs ${df.toFixed(2)} of 255, spread ${st.sd.toFixed(1)}, `
      + `${st.levels} levels, ${ms.toFixed(0)} ms a frame: `
      + `${ok ? "pass" : "FAIL"}`);
  };
  for (const [id, params] of SOLO)
    await row(id, desc([{ id, params }]), `${id}.png`);
  await row("chain of eight", desc(CHAIN.map(([id, params]) => ({ id,
    params }))), "chain.png");
  await browser.close();
  const head = [
    "cap-fx-blur-lens live proof (LEDGER 4vy)",
    "Real stack and real effects, headless Chromium, software WebGL2 "
      + "(SwiftShader, no GPU). No model call, no fal call, no spend. "
      + "Nothing judged (4tr).",
    `One scene, ${W} x ${H} (a phone), a dusk street drawn in the page.`,
    "Each effect alone, then eight in a chain (the stack allows eight "
      + "a layer).", ""];
  const all = [...head, `source               source.png`, ...lines, "",
    `checks failed: ${bad}`];
  writeFileSync(path.join(out, "run.txt"), all.join("\n") + "\n");
  console.log(all.join("\n"));
  if (bad) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
