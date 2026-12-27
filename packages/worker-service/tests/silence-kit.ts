// The walk to the waiting pieces, shared by the silence tests.
import fs from "node:fs";
import { marketingIsPieceDocument } from "@payroll/engine/marketing";
import { drive } from "@payroll/marketing-pilot";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { seedClient } from "../../pilot/src/seed";
import { answerAll, tempRun } from "../../pilot/tests/kit";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { createService } from "../src/service";
import { sending } from "./sender-kit";
import { decisionsOf, fakeJobs, movingClock, open } from "./kit";

export const CLIENT = "demo-bakery";
export const NOW = "2026-12-07T09:00:00.000Z";
type Decs = ReturnType<typeof decisionsOf>["decisions"];

/** A pilot whose client has approved its plan and every document before
 * the pieces: the person's part is played by the decisions file, as the
 * pilot's own proofs play it, and the pieces then wait for the client. */
async function build(regulated: boolean) {
  const folder = tempRun();
  const c = movingClock(NOW);
  const p = await open({ clock: c.clock, folder });
  const profile = regulated ? { profile: { regulated: { verdict:
    "regulated", value: true, source: "client-stated", sectors: [],
    decidedAt: "2026-12-06T08:00:00Z" } } } : {};
  const d = (have: Decs) => decisionsOf({ decisions: have,
    choices: { settings: { arabicCheck: false }, ...profile } });
  const s = await seedClient(p, d([]));
  if (!s.ok) throw new Error(s.message);
  await planned({ ports: p.ports } as never);
  let have: Decs = [];
  for (let i = 0; i < 14; i += 1) {
    const stop = await drive(p, d(have));
    const more = answerAll(stop.waiting.filter((x) =>
      !marketingIsPieceDocument(x.artifact)), have);
    if (more.length === have.length) break;
    have = more;
  }
  await p.close();
  return folder;
}

// The walk to the pieces is the same for every test: it is made once for
// each kind of client, and each test opens its own copy of the folder.
const built = new Map<boolean, Promise<string>>();

export async function atThePieces(regulated: boolean) {
  if (!built.has(regulated)) built.set(regulated, build(regulated));
  const copy = tempRun();
  fs.cpSync(await built.get(regulated)!, copy, { recursive: true });
  const c = movingClock(NOW);
  return { p: await open({ clock: c.clock, folder: copy }), c };
}

export const piece = async (p: Awaited<ReturnType<typeof open>>) => {
  const l = await p.ports.store.list(CLIENT, "document");
  const r = (l.ok ? l.records : []).find((x) =>
    x.record.envelope.artifact === "design-deliverable");
  return r?.record.envelope;
};

export const service = (p: Awaited<ReturnType<typeof open>>, rec =
  memoryRecords()) => ({ rec, s: createService({ host: pilotHost(p),
  jobs: fakeJobs().ports, records: sending(rec) }) });
