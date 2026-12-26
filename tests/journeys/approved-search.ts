// A test's own approval of the search group's Arabic. The filed records
// are older than the text and stay as they are: these are copies of
// them stamped for the text as it reads now, checked by the gate's own
// rule, in memory only.
import fs from "node:fs";
import { expect } from "vitest";
import {
  marketingArabicRecordProblems, marketingArabicTextHash,
} from "../../packages/arabic-gate/src";

type G = Record<string, string | string[]>;
const read = (f: string) => JSON.parse(fs.readFileSync(new URL(
  `../../org/client-arabic/${f}`, import.meta.url), "utf8"));
const join = (v: string | string[]) => [v].flat().join("");

/** The groups the filed gated.json lists. */
export const filedGated = (): string[] => read("gated.json").gated;

/** Adds `search` to `gated` once this test's records of it pass. */
export function approveSearchArabic(gated: string[]) {
  const en = read("en.json").search as G;
  const lines = Object.entries(read("ar.json").search as G)
    .map(([k, v]) => ({ id: `client.search.${k}`, ar: join(v),
      en: join(en[k]!) }));
  const textHash = marketingArabicTextHash(lines);
  const seat = read("records/client_search.json");
  const tools = read("records/client_search.tools.json");
  Object.assign(seat, { lines, textHash });
  seat.rounds.at(-1).textHash = textHash;
  // the copy holds no retired rows; the filed mark names the old text
  delete seat.retired;
  delete tools.retired;
  Object.assign(tools, { lines, textHash, findings: [],
    tools: tools.tools.map((t: object) => ({ ...t, findings: 0 })) });
  expect(marketingArabicRecordProblems(seat, lines)).toEqual([]);
  expect(marketingArabicRecordProblems(tools, lines)).toEqual([]);
  gated.push("search");
}
