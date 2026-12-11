#!/usr/bin/env node
// site-judge <build-dir|local-url> [--out dir] [--no-video]
//   [--frames n] [--pages / /services ...] [--ar-path /ar]
//   [--no-throttle] [--chromium-args "<args>"]
import { splitArgs } from "./browser";
import { judge } from "./judge";
import { fromCaller } from "./paths";

const a = process.argv.slice(2);
if (a[0] === "a11y")
  process.exit(await (await import("./a11y-cli")).main(a.slice(1)));
if (a[0] === "slop")
  process.exit(await (await import("./slop-cli")).main(a.slice(1)));
const VALUE = ["--out", "--frames", "--ar-path", "--chromium-args"];
const flag = (n: string) => a.indexOf(n) >= 0
  ? a[a.indexOf(n) + 1] : undefined;
/** Paths after --pages, up to the next flag. */
function pagesArg(): string[] | undefined {
  const i = a.indexOf("--pages");
  if (i < 0) return undefined;
  const out: string[] = [];
  for (const x of a.slice(i + 1)) {
    if (x.startsWith("--")) break;
    out.push(x);
  }
  return out.length > 0 ? out : undefined;
}
const pages = pagesArg();
const target = a.find((x, i) => !x.startsWith("--")
  && !VALUE.includes(a[i - 1] ?? "")
  && !(pages && i > a.indexOf("--pages")
    && i <= a.indexOf("--pages") + pages.length));
if (!target) {
  console.error("usage: site-judge <build-dir|local-url> [--out dir] "
    + "[--pages / /services] [--ar-path /ar] [--no-throttle]");
  process.exit(2);
}
const isUrl = /^https?:/.test(target);
const frames = flag("--frames");
const arPath = flag("--ar-path");
const chromiumArgs = splitArgs(flag("--chromium-args")
  ?? process.env.SITE_JUDGE_CHROMIUM_ARGS);
const pack = await judge({
  ...(isUrl ? { url: target } : { dir: fromCaller(target) }),
  out: fromCaller(flag("--out") ?? ".cache/judgement"),
  video: !a.includes("--no-video"),
  throttle: !a.includes("--no-throttle"),
  ...(frames ? { frames: Number(frames) } : {}),
  ...(pages ? { pages } : {}),
  ...(arPath ? { arPath } : {}),
  ...(chromiumArgs.length > 0 ? { chromiumArgs } : {}),
});
console.log(`judged ${pack.runs.length} runs, ${pack.throttled.length} `
  + `throttled; sheet: ${pack.source}`);
