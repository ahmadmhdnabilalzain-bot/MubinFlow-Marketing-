// Measures the account work of a month, with real models, on the
// made-up sample client: the study from a website address, the
// recommendation, the plan, the strategy, the calendar, the creative
// direction, the weekly learning note and the monthly report, each
// with its reviews and sign-offs. The made-up owner gives every
// decision that waits. The clock is advanced through the month so
// the dated steps fall due. The report is JSON on stdout.
// Usage: tsx scripts/account.ts <run folder>
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingClock } from "@payroll/marketing/marketing";
import type { Decisions } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { answerAll } from "../tests/kit";
import { report } from "./report";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const CLIENT = "demo-bakery";
const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };

/** The clock of the run: the day is set by the script. */
function clockOf(day: { v: string }): MarketingClock {
  return {
    now: async () => ({ ok: true as const,
      instant: `${day.v}T08:00:00.000Z` }),
    localDate: async () => ({ ok: true as const, date: day.v }),
  };
}

const log = (l: string) => process.stderr.write(
  `${new Date().toISOString()} ${l}\n`);

async function main() {
  const folder = process.argv[2];
  if (!folder) { process.stderr.write("usage: account <folder>\n");
    process.exit(2); }
  mkdirSync(folder, { recursive: true });
  const day = { v: "2026-12-07" };
  const o = await openPilot({ folder, root: ROOT, maxRuns: 900,
    parallel: 3, clock: clockOf(day),
    limits: { maxTurns: 60, maxSeconds: 1200, maxCostMicros: 8_000_000 } });
  if (!o.ok) throw new Error(o.message);
  const d: Decisions = { client: CLIENT, period: "2026-12", sample: true,
    people: { owner: OWNER },
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: "https://demo-bakery.example/",
      notes: "A small family bakery. Made up for this measurement." },
    choices: { profile: { cameBy: "self-serve",
      names: { en: "Wadi Dental", ar: "أسنان الوادي" },
      sector: "Dental clinic", languages: ["en"],
      regulated: { verdict: "not-regulated", value: false,
        source: "licence-activity", tableVersion: 1, sectors: [],
        decidedAt: "2026-12-06T09:00:00Z" },
      links: [{ kind: "website", url: "https://demo-bakery.example/" }] } },
    decisions: [] } as never;
  const days = ["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28",
    "2027-01-01"];
  let stop = await drive(o.pilot, d, { untilPerson: true, log });
  for (const next of days) {
    day.v = next;
    for (let i = 0; i < 40; i += 1) {
      const more = answerAll(stop.waiting, d.decisions);
      if (more.length === d.decisions.length) break;
      d.decisions = more;
      stop = await drive(o.pilot, d, { untilPerson: true, log });
    }
    log(`day ${next}: ${stop.state}; ${stop.waiting.length} waiting`);
    stop = await drive(o.pilot, d, { untilPerson: true, log });
  }
  const out = await report(o.pilot, CLIENT, "account", 1);
  await o.pilot.close();
  process.stdout.write(`${JSON.stringify({ stop: stop.state,
    lines: stop.lines, ...out }, null, 1)}\n`);
}

main().catch((e) => { process.stderr.write(`${String(e)}\n`);
  process.exit(1); });
