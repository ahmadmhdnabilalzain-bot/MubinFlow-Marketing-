#!/usr/bin/env node
// site-audit move <old-url> <new-url> [--max-pages n]   (redirect map)
// site-audit <url> [--out dir] [--max-pages n] [--key /a /b ...]
//   [--no-browser] [--chromium-args "<args>"]
import { splitArgs } from "../../site-judge/src/index";
import { audit } from "./audit";
import { planMove, toTsv } from "./move";
import { fromCaller } from "../../site-judge/src/paths";

const a = process.argv.slice(2);
if (a[0] === "move") {
  const [, oldUrl, newUrl] = a;
  if (!oldUrl || !newUrl) {
    console.error("usage: site-audit move <old-url> <new-url>");
    process.exit(2);
  }
  const mx = a.indexOf("--max-pages");
  const m = await planMove({ oldUrl, newUrl, ...(mx > 0
    ? { maxPages: Number(a[mx + 1]) } : {}) });
  console.log(toTsv(m));
  console.error(`${m.rules.length} rules, ${m.review.length} to review `
    + `by hand, ${m.issues.length} rule faults`);
  process.exit(0);
}
const VALUE = ["--out", "--max-pages", "--chromium-args"];
const flag = (n: string) => a.indexOf(n) >= 0
  ? a[a.indexOf(n) + 1] : undefined;

function keys(): string[] | undefined {
  const i = a.indexOf("--key");
  if (i < 0) return undefined;
  const out: string[] = [];
  for (const x of a.slice(i + 1)) {
    if (x.startsWith("--")) break;
    out.push(x);
  }
  return out.length > 0 ? out : undefined;
}

const key = keys();
const url = a.find((x, i) => !x.startsWith("--")
  && !VALUE.includes(a[i - 1] ?? "")
  && !(key && i > a.indexOf("--key") && i <= a.indexOf("--key") + key.length));
if (!url || !/^https?:\/\//.test(url)) {
  console.error("usage: site-audit <url> [--out dir] [--max-pages n] "
    + "[--key /a /b] [--no-browser] [--chromium-args \"<args>\"]");
  process.exit(2);
}
const args = splitArgs(flag("--chromium-args"));
const upstream = process.env["HTTPS_PROXY"] ?? process.env["https_proxy"];
const max = flag("--max-pages");
const r = await audit({ url, out: fromCaller(flag("--out")
  ?? ".cache/audit"), browser: !a.includes("--no-browser"),
  ...(max ? { maxPages: Number(max) } : {}), ...(key ? { keyPages: key } : {}),
  ...(args.length > 0 ? { chromiumArgs: args } : {}),
  ...(upstream ? { upstream } : {}) });
console.log(`audited ${r.pages.length} pages, ${r.findings.length} `
  + `findings; report: ${r.source}`);
