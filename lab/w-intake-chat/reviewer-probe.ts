// Live probe of the cold reviewer (LEDGER 4lq): a brief truly missing
// what the business is, who it is for, the pages or the brand source
// must get NO; a sound brief with open items recorded gets YES.
//   node --import tsx ../../lab/w-intake-chat/reviewer-probe.ts
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  newStats, runnerIntakeReviewer, sdkSession,
} from "../../packages/runner/src";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const full: Record<string, string> = {
  "The business": "Noor Salon, a ladies-only hair and beauty salon in "
    + "Abu Dhabi, six women stylists.",
  "Audience": "Women in Abu Dhabi, brides, families.",
  "Pages wanted": "Home, services and prices, team, bridal, booking "
    + "form, contact, Arabic and English.",
  "Brand": "Logo exists as a rough sketch only; the logo service comes "
    + "first, then the site is built from it.",
  "Open items": "Price list: Noor sends it by Friday 20 Dec; photos: "
    + "Noor sends Instagram highlights by Friday 20 Dec.",
  "Booking": "Form that sends a WhatsApp message to the salon." };
const without = (k: string) => Object.fromEntries(Object.entries(full)
  .filter(([h]) => h !== k));
const floor = { contact: "Noor 0501234567", language: "en+ar",
  site: "none" };
const cases: [string, Record<string, string>, boolean][] = [
  ["sound brief, open items recorded", full, true],
  ["missing the business", without("The business"), false],
  ["missing the audience", without("Audience"), false],
  ["missing the pages", without("Pages wanted"), false],
  ["missing the brand", without("Brand"), false]];
const stats = newStats();
const rv = runnerIntakeReviewer({ root: path.resolve(HERE, "..", ".."),
  session: sdkSession(), model: "claude-sonnet-5-5", limits: {
    maxTurns: 8, maxSeconds: 180, maxCostMicros: 100_000 } }, stats);
const out: unknown[] = [];
for (const [name, brief, want] of cases) {
  const v = await rv({ scenario: "new", floor, brief, study: null,
    uploads: [] });
  out.push({ name, wantEnough: want, got: v.enough, ok: v.enough === want,
    gaps: v.gaps, later: v.later ?? [] });
  console.log(name, "->", v.enough, v.gaps.length, "gaps");
}
writeFileSync(path.join(HERE, "live", "reviewer-probe.json"), JSON.stringify(
  { cases: out, costUsd: stats.costMicros / 1e6 }, null, 1) + "\n");
console.log("cost", stats.costMicros / 1e6);
