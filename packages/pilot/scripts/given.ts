// Prepares one coherent made-up client for the piece measurements: a
// clinic whose brief, strategy and creative direction are the
// contract's sample documents, and whose research dossier, content
// pillars and brand guidelines are made here by the real agents (the
// sample documents of those three belong to other made-up clients, and
// agents rightly refuse to work from inputs that disagree). The cost of
// these runs is the cost of the three documents, not of a piece.
// Usage: tsx scripts/given.ts <run folder>
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "../../marketing/tests/marketing/services/w1-kit";
import type { Decisions } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { seedClient } from "../src/seed";
import { report } from "./report";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const CLIENT = "demo-bakery";
const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };
const APPROVED = { clientApproval: { name: "Faisal", role: "Owner",
  date: "2026-12-06", proof: "App" } };

async function main() {
  const folder = process.argv[2];
  if (!folder) { process.stderr.write("usage: given <folder>\n");
    process.exit(2); }
  mkdirSync(folder, { recursive: true });
  const o = await openPilot({ folder, root: ROOT, maxRuns: 200,
    parallel: 3, limits: { maxTurns: 60, maxSeconds: 1200,
      maxCostMicros: 8_000_000 } });
  if (!o.ok) throw new Error(o.message);
  const p = o.pilot;
  const d = { client: CLIENT, period: "2026-12", sample: true,
    people: { owner: OWNER },
    only: ["research-dossier", "content-pillars", "brand-guidelines"],
    choices: { profile: { cameBy: "self-serve",
      names: { en: "Sahaab Skin Clinic", ar: "عيادة سحاب للجلدية" },
      sector: "Dermatology and aesthetics clinic", languages: ["en"],
      regulated: { verdict: "regulated", value: true,
        source: "licence-activity", tableVersion: 1,
        sectors: ["healthcare"], decidedAt: "2026-12-06T09:00:00Z" },
      links: [{ kind: "website", url: "https://sahaab.example/" }] } },
    decisions: [] } as never as Decisions;
  const seeded = await seedClient(p, d);
  if (!seeded.ok) throw new Error(seeded.message);
  const r = { ports: p.ports } as never;
  const sw = await p.ports.store.get(CLIENT, "switch", CLIENT);
  if (!sw.ok) throw new Error(sw.message);
  await p.ports.store.replace(CLIENT, "switch", { ...sw.record,
    planApproved: true, pauses: [], level: 1, review: "on" }, sw.version);
  await put(r, "client-brief", "signed-off", { envelope: APPROVED });
  await put(r, "marketing-strategy", "signed-off", { envelope: APPROVED });
  await put(r, "creative-direction", "signed-off");
  const stop = await drive(p, d, { untilPerson: true, log: (l) =>
    process.stderr.write(`${new Date().toISOString()} ${l}\n`) });
  const out = await report(p, CLIENT, "given", 1);
  await p.close();
  process.stdout.write(`${JSON.stringify({ stop: stop.state,
    lines: stop.lines, ...out }, null, 1)}\n`);
}

main().catch((e) => { process.stderr.write(`${String(e)}\n`);
  process.exit(1); });
