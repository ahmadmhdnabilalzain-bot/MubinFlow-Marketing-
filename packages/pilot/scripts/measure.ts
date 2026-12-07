// Measures what the agents' own work costs on one kind of piece, with
// real models, on the made-up sample client only: the calendar holds
// `count` slots of the kind, released; the walk takes every step an
// agent is asked for, with every review and sign-off, to the piece
// ready for the client. No media, platform or payment provider is
// called: media is the studio's. The report is JSON on stdout.
// Usage: tsx scripts/measure.ts <kind> <count> <run folder>
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_PIECE_DOCUMENTS } from "@payroll/contract";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { planned } from "../../marketing/tests/marketing/services/w1-kit";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { seedClient } from "../src/seed";
import { KINDS, type KindName } from "./kinds";
import { report } from "./report";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const CLIENT = "demo-bakery";
const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };

type Row = Record<string, any>;

/** The calendar fixture cut to `count` slots of one kind. */
function calendar(kind: KindName, count: number): Row {
  const k = KINDS[kind];
  const b = (loadFixture("content-calendar") as { body: Row }).body;
  const ids = Array.from({ length: count }, (_, i) =>
    `${k.prefix}_202612_${String(i + 1).padStart(3, "0")}`);
  const rows = (name: string, f: (r: Row, i: number) => Row) => ids.map(
    (id, i) => f({ ...(b[name][i % b[name].length] as Row), id }, i));
  return { ...b,
    calendarHeader: { ...b["calendarHeader"], month: "2026-12" },
    postSlots: rows("postSlots", (r) => r),
    postContent: rows("postContent", (r) => ({ ...r,
      contentType: k.contentType, made: k.made })),
    postMessage: rows("postMessage", (r) => ({ ...r, language: "en",
      message: `${k.words} ${String(r["message"]).slice(0, 200)}` })),
    postAttentionCase: rows("postAttentionCase", (r) => r),
    postAssetsAndApprovals: rows("postAssetsAndApprovals", (r) => r) };
}

async function main() {
  const [kind, countText, folder] = process.argv.slice(2);
  if (!kind || !(kind in KINDS) || !countText || !folder) {
    process.stderr.write(`usage: measure <${Object.keys(KINDS).join("|")
      }> <count> <folder>\n`);
    process.exit(2);
  }
  mkdirSync(folder, { recursive: true });
  const o = await openPilot({ folder, root: ROOT, maxRuns: 600,
    parallel: Number(process.env["MEASURE_PARALLEL"] ?? "4"),
    limits: { maxTurns: 60, maxSeconds: 1200, maxCostMicros: 8_000_000 } });
  if (!o.ok) throw new Error(o.message);
  const p = o.pilot;
  const d = { client: CLIENT, period: "2026-12", sample: true,
    people: { owner: OWNER }, decisions: [],
    only: [...new Set(Object.values(MARKETING_PIECE_DOCUMENTS)
      .flat())] } as never;
  const seeded = await seedClient(p, d);
  if (!seeded.ok) throw new Error(seeded.message);
  const count = Number(countText);
  await planned({ ports: p.ports } as never,
    calendar(kind as KindName, count));
  const stop = await drive(p, d, { untilPerson: true,
    log: (l) => process.stderr.write(`${new Date().toISOString()} ${l}\n`) });
  const out = await report(p, CLIENT, kind, count);
  await p.close();
  process.stdout.write(`${JSON.stringify({ stop: stop.state,
    lines: stop.lines, ...out }, null, 1)}\n`);
}

main().catch((e) => { process.stderr.write(`${String(e)}\n`);
  process.exit(1); });
