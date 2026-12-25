// The chain: one invented client through the pilot's driver and the
// host's own services, as far as the code reaches. Each stage says
// whether it was reached; each break is a finding.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingPieceIdOf, type MarketingStore,
} from "@payroll/marketing/marketing";
import { drive, openPilot, type Pilot } from "@payroll/marketing-pilot";
import { answerAll } from "./answers";
import { CLIENT } from "./client";
import { runGate } from "./gate";
import { decisionsOf, type DecisionList } from "./decisions";
import { completeList } from "../../signup/tests/list-kit";
import { recordedSession, type Probe, type Probed } from "./recorded";
import { movingClock } from "./clock";
import { Trace } from "./trace";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

export type Held = { artifact: string; key: string; status: string;
  version: number };

/** The documents the client holds, by artifact, key and status. */
export async function documents(p: Pilot): Promise<Held[]> {
  const l = await p.ports.store.list(CLIENT, "document");
  return !l.ok ? [] : l.records.map((x) => ({
    artifact: x.record.envelope.artifact, version: x.record.envelope.version,
    key: x.record.key ?? "", status: x.record.envelope.status }));
}

export const has = (d: Held[], artifact: string, ok: string[],
  key?: string) => d.some((x) => x.artifact === artifact
  && ok.includes(x.status) && (key === undefined || x.key === key));

export const SLOT_KEY = "nuq-202612-001";
export const PIECE = marketingPieceIdOf(CLIENT, SLOT_KEY, "slot");

export type Ctx = { p: Pilot; trace: Trace; site: string;
  decisions: DecisionList; heard: Probed[];
  clock: ReturnType<typeof movingClock> };

/** Opens the pilot over a fresh run folder. */
export async function open(probes: Probe[], heard: Probed[]) {
  const folder = mkdtempSync(path.join(tmpdir(), "e2e-agency-"));
  const clock = movingClock("2026-12-11T06:00:00Z");
  let store: MarketingStore | undefined;
  const o = await openPilot({ folder, root: ROOT, clock: clock.clock,
    session: recordedSession(probes, heard),
    gate: runGate(() => store) });
  if (!o.ok) throw new Error(`the pilot did not open: ${o.message}`);
  store = o.pilot.ports.store;
  // the client has answered both lists plan approval asks for (5dp)
  for (const s of ["organic-social", "paid-social"]) {
    await completeList(store, CLIENT, "nuqta-o1", s);
  }
  return { p: o.pilot, folder, clock };
}

/** Drives the client until nothing new can be answered; the client's
 * owner answers each stop the pilot reports. */
export async function driveAll(c: Ctx, rounds = 30) {
  let last = "";
  for (let i = 0; i < rounds; i += 1) {
    const stop = await drive(c.p, decisionsOf(c.decisions),
      { untilPerson: true });
    last = stop.state;
    const more = answerAll(stop.waiting, c.decisions);
    if (more.length === c.decisions.length) return { stop, i };
    c.decisions = more;
  }
  return { stop: undefined, i: rounds, last };
}

