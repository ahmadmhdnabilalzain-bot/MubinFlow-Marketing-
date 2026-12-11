#!/usr/bin/env -S node --import tsx
import path from "node:path";
import { buildAll } from "./build";
import { defaultCache } from "./cache";
import { formatReport } from "./report";
import type { Compression, Tier } from "./types";

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? (process.argv[i + 1] ?? fallback) : fallback;
}

async function main(): Promise<void> {
  const tier = arg("tier", "desktop") as Tier;
  const compression = arg("compression", "meshopt") as Compression;
  const outDir = path.resolve(arg("out", path.join(defaultCache(),
    "samples")));
  const reports = await buildAll({ outDir, tier, compression });
  for (const r of reports) console.log(formatReport(r) + "\n");
  console.log(`written to ${outDir}`);
  if (reports.some((r) => !r.ok)) process.exitCode = 1;
}

main().catch((e: unknown) => {
  console.error(e);
  process.exitCode = 1;
});
