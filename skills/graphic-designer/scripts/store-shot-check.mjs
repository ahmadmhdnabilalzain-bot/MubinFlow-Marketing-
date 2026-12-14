// Checks one app-store screenshot against the sizes read on 14 Dec
// 2026 (Apple App Store Connect, Google Play Console). Sizes change:
// re-read both pages before relying on it. Usage: node
// store-shot-check.mjs <apple|google> <device> <w> <h> [--alpha]
// [--mb n]. Devices: apple iphone-medium, iphone-large, ipad13;
// google phone. Exit 0 pass, 1 fail, 2 bad input.
import { pathToFileURL } from "node:url";

const APPLE = {
  "iphone-medium": [[1179, 2556], [1206, 2622]],
  "iphone-large": [[1260, 2736], [1290, 2796], [1320, 2868]],
  ipad13: [[2064, 2752], [2048, 2732]],
};

export function check(store, device, w, h, opts = {}) {
  const problems = [];
  if (store === "apple") {
    const sizes = APPLE[device];
    if (!sizes) throw new Error(`unknown apple device ${device}`);
    const [a, b] = w <= h ? [w, h] : [h, w];
    if (!sizes.some(([x, y]) => x === a && y === b)) {
      problems.push(`size ${w}x${h} is not an accepted ${device} size`);
    }
    if (opts.alpha) problems.push("alpha channel not allowed");
  } else if (store === "google") {
    if (device !== "phone") throw new Error(`unknown google device ${device}`);
    for (const side of [w, h]) {
      if (side < 320 || side > 3840) {
        problems.push(`side ${side} outside 320 to 3840`);
      }
    }
    if (opts.mb !== undefined && opts.mb > 8) problems.push("above 8 MB");
  } else {
    throw new Error(`unknown store ${store}`);
  }
  return { ok: problems.length === 0, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const [store, device, w, h, ...rest] = process.argv.slice(2);
    const mbAt = rest.indexOf("--mb");
    const r = check(store, device, Number(w), Number(h), {
      alpha: rest.includes("--alpha"),
      mb: mbAt >= 0 ? Number(rest[mbAt + 1]) : undefined,
    });
    console.log(r.ok ? "pass" : `FAIL ${r.problems.join("; ")}`);
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(`bad input: ${e.message}`);
    process.exit(2);
  }
}
