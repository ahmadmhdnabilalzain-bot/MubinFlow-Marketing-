#!/usr/bin/env node
// site-judge <build-dir> [--out dir] [--no-video] [--frames n]
import { judge } from "./judge";

const a = process.argv.slice(2);
const flag = (n: string) => a.indexOf(n) >= 0
  ? a[a.indexOf(n) + 1] : undefined;
const target = a.find((x) => !x.startsWith("--")
  && a[a.indexOf(x) - 1] !== "--out" && a[a.indexOf(x) - 1] !== "--frames");
if (!target) {
  console.error("usage: site-judge <build-dir|local-url> [--out dir]");
  process.exit(2);
}
const isUrl = /^https?:/.test(target);
const frames = flag("--frames");
const pack = await judge({
  ...(isUrl ? { url: target } : { dir: target }),
  out: flag("--out") ?? ".cache/judgement",
  video: !a.includes("--no-video"),
  ...(frames ? { frames: Number(frames) } : {}),
});
console.log(`judged ${pack.runs.length} runs; sheet: ${pack.source}`);
