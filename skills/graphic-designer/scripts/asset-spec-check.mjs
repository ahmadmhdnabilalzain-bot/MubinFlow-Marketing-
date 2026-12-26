// Checks a finished asset against the published limits the pack
// teaches: share images and email HTML weight. Sizes in pixels, weight
// in bytes.
// Usage: node asset-spec-check.mjs <kind> <w> <h> <bytes> [--animated]
// Kinds: og, linkedin, email.
// Exit 0 passes, 1 fails, 2 bad input. Limits: frameworks/
// share-image-matrix.md.
import { pathToFileURL } from "node:url";

const KB = 1024;
const MB = 1024 * KB;

const ratioOf = (w, h) => w / h;
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const RULES = {
  og: (a, e, w) => {
    if (a.w < 600 || a.h < 315) e.push("below 600 x 315, shows small");
    else if (a.w < 1200 || a.h < 630) w.push("under 1200 x 630");
    if (!near(ratioOf(a.w, a.h), 1.91, 0.06)) w.push("ratio not 1.91:1");
    if (a.bytes > 8 * MB) e.push("over 8 MB");
    else if (a.bytes > 300 * KB) w.push("over 300 KB, slow preview");
  },
  linkedin: (a, e, w) => {
    if (a.w < 1200 || a.h < 627) e.push("under 1200 x 627");
    if (!near(ratioOf(a.w, a.h), 1.91, 0.06)) w.push("ratio not 1.91:1");
    if (a.bytes > 5 * MB) e.push("over 5 MB");
  },
  email: (a, e, w) => {
    if (a.bytes > 102 * KB) e.push("over 102 KB, Gmail clips it");
    else if (a.bytes > 80 * KB) w.push("over 80 KB, little room left");
  },
};

export function check(kind, a) {
  const rule = RULES[kind];
  if (!rule) return { ok: false, bad: `unknown kind ${kind}` };
  const bad = [a.w, a.h, a.bytes].some((n) => !Number.isFinite(n) || n < 0);
  if (bad) return { ok: false, bad: "need numeric w, h and bytes" };
  const errors = [];
  const warnings = [];
  rule(a, errors, warnings);
  return { ok: errors.length === 0, errors, warnings };
}

function main(argv) {
  const [kind, w, h, bytes] = argv;
  const r = check(kind, { w: +w, h: +h, bytes: +bytes });
  console.log(JSON.stringify(r));
  return r.bad ? 2 : r.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = main(process.argv.slice(2));
}
