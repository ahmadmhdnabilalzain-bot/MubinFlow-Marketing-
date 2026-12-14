// Checks a finished asset against the published limits the pack
// teaches: share images, WhatsApp stickers, app icon masters, adaptive
// icon layers and email HTML weight. Sizes in pixels, weight in bytes.
// Usage: node asset-spec-check.mjs <kind> <w> <h> <bytes> [--animated]
// Kinds: og, linkedin, sticker, tray, ios-icon, adaptive, email.
// Exit 0 passes, 1 fails, 2 bad input. Limits: frameworks/
// share-image-matrix.md, stickers.md, iconography.md, email-design.md.
import { pathToFileURL } from "node:url";

const KB = 1024;
const MB = 1024 * KB;
export const SAFE_ZONE = 66 / 108;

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
  sticker: (a, e) => {
    if (a.w !== 512 || a.h !== 512) e.push("must be exactly 512 x 512");
    const cap = a.animated ? 500 * KB : 100 * KB;
    if (a.bytes > cap) e.push(`over ${cap / KB} KB`);
  },
  tray: (a, e) => {
    if (a.w !== 96 || a.h !== 96) e.push("must be exactly 96 x 96");
    if (a.bytes > 50 * KB) e.push("over 50 KB");
  },
  "ios-icon": (a, e) => {
    if (a.w !== 1024 || a.h !== 1024) e.push("must be 1024 x 1024");
  },
  adaptive: (a, e, w) => {
    if (a.w !== a.h) e.push("layer must be square");
    else if (a.w % 108 !== 0) w.push("size not a multiple of 108 px");
    else w.push(`keep art in ${(a.w * SAFE_ZONE).toFixed(0)} px centre`);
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
  const animated = argv.includes("--animated");
  const r = check(kind, { w: +w, h: +h, bytes: +bytes, animated });
  console.log(JSON.stringify(r));
  return r.bad ? 2 : r.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = main(process.argv.slice(2));
}
