import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import type { LicenceRecord } from "./types";

export const CC0_URL = "https://creativecommons.org/publicdomain/zero/1.0/";

export const SOURCES = {
  polyhaven: "https://polyhaven.com/license",
  ambientcg: "https://docs.ambientcg.com/license/",
} as const;

export function ledgerPath(cache: string): string {
  return path.join(cache, "licences.json");
}

export function readLedger(cache: string): LicenceRecord[] {
  const f = ledgerPath(cache);
  if (!existsSync(f)) return [];
  return JSON.parse(readFileSync(f, "utf8")) as LicenceRecord[];
}

/** Add or replace the record for one file, then save the ledger. */
export function record(cache: string, rec: LicenceRecord): void {
  mkdirSync(cache, { recursive: true });
  const rest = readLedger(cache).filter((r) => r.file !== rec.file);
  writeFileSync(ledgerPath(cache), JSON.stringify([...rest, rec], null, 2));
}
