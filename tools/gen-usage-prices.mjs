// Writes tools/lib/usage-prices.json, the figures the usage gateway
// prices a call with, from the price tables of packages/media-gen
// (the one place prices are kept). A later table wins a row.
//   node --import tsx tools/gen-usage-prices.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "tools/lib/usage-prices.json");
const SRC = "../packages/media-gen/src";

async function tables() {
  const get = async (f, n) => (await import(`${SRC}/${f}.ts`))[n];
  return [
    await get("prices-google-text", "GOOGLE_USAGE_PRICES"),
    await get("prices-anthropic", "ANTHROPIC_USAGE_PRICES"),
    await get("prices-eleven", "ELEVEN_PRICES"),
    await get("eleven-prices", "ELEVEN_MORE_PRICES"),
    await get("prices-stt", "SCRIBE_PRICES"),
    await get("prices-fal", "FAL_PRICES"),
    await get("matte-prices", "RUNPOD_PRICES"),
    await get("prices-runpod-studio", "RUNPOD_STUDIO_PRICES"),
    ...(await get("prices-vendors", "VENDOR_PRICES")),
  ];
}

/** A long address is kept as pieces, so no line passes 80 characters
 * (join the pieces to read it). */
const chunk = (u) => u.length <= 60 ? u
  : u.match(/.{1,60}/g);

export async function build() {
  const rows = {};
  for (const t of await tables()) {
    for (const [k, r] of Object.entries(t.rows)) {
      rows[`${t.provider}/${k}`] = { micros: r.micros, unit: r.unit,
        readAt: t.readAt, source: chunk(r.source),
        ...(r.floor ? { floor: true } : {}) };
    }
  }
  const sorted = Object.fromEntries(Object.entries(rows)
    .sort(([a], [b]) => (a < b ? -1 : 1)));
  return `${JSON.stringify({ currency: "USD", unit: "micros", rows:
    sorted }, null, 1)}\n`;
}

async function main() {
  const text = await build();
  if (process.argv.includes("--check")) {
    const same = fs.existsSync(OUT) && fs.readFileSync(OUT, "utf8") === text;
    if (!same) {
      console.error("usage-prices.json is out of date: run "
        + "node --import tsx tools/gen-usage-prices.mjs");
      process.exit(1);
    }
    console.log("usage-prices.json is up to date");
    return;
  }
  fs.writeFileSync(OUT, text);
  console.log(`wrote ${path.relative(ROOT, OUT)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
