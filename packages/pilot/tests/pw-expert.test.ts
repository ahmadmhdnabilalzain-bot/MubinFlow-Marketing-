import { readFileSync } from "node:fs";
import { marketingVisualKindOf } from "@payroll/contract";
import { marketingIsPieceDocument } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import type { Decisions } from "../src/decisions";
import { drive, type Stop } from "../src/driver";
import { openPilot } from "../src/host";
import { readEntered } from "../src/ledger";
import { seedClient } from "../src/seed";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
import { marketingFileVisualVerdict } from "../../marketing/src/marketing";
import { evidenceOf, visualVerdictOf } from
  "../../marketing/tests/marketing/floor-kit";
import { buildPage } from "../src/page";
import { CLIENT, ROOT, answerAll, decisionsOf, scripted, tempRun }
  from "./kit";

const until = (days: number) => new Date(Date.now() + days * 86_400_000)
  .toISOString().slice(0, 10);
const expertOn: Decisions["decisions"][number] = { kind: "expert-decides",
  id: "expert-1", by: "owner", at: "2026-12-06T08:30:00+04:00",
  end: until(10), authority: "Sam Owner chose it for this run" };

/** A pilot whose client has approved its plan and holds the documents
 * before the pieces: the seeding is the driver's own. */
async function plannedPilot(folder: string, d: Decisions) {
  const o = await openPilot({ folder, root: ROOT, session: scripted() });
  if (!o.ok) throw new Error(o.message);
  const seeded = await seedClient(o.pilot, d);
  if (!seeded.ok) throw new Error(seeded.message);
  await planned({ ports: o.pilot.ports } as never);
  return o.pilot;
}

/** The floor's verdict of a piece, as the judge files it (LEDGER 4nt):
 * the pilot has no picture judge, so a passing one is filed for each
 * visual piece that waits, and the pictures are in the evidence. */
async function judged(pilot: Awaited<ReturnType<typeof plannedPilot>>,
  waiting: readonly { artifact: string; version: number;
    key?: string | undefined }[], done: Set<string>) {
  let filed = 0;
  for (const w of waiting) {
    const kind = marketingVisualKindOf(w.artifact);
    const id = `${w.artifact}/${w.key ?? ""}/${w.version}`;
    if (kind === null || w.key === undefined || done.has(id)) continue;
    const evidence = evidenceOf(kind);
    (pilot.ports as { visualEvidence?: unknown }).visualEvidence = evidence;
    const r = await marketingFileVisualVerdict({ store: pilot.ports.store,
      now: () => "2026-12-17T09:00:00.000Z", evidence },
    visualVerdictOf({ client: CLIENT, kind, subject: w.key,
      version: String(w.version), ours: 9, evidence }));
    if (!r.ok) throw new Error(String((r as { message?: string }).message));
    done.add(id);
    filed += 1;
  }
  return filed;
}

/** The owner answers the plan and the documents before the pieces; a
 * piece is left to the rule, or to nobody. */
async function run(folder: string, first: Decisions["decisions"]) {
  const settings = { arabicCheck: false };
  const pilot = await plannedPilot(folder, decisionsOf({
    choices: { settings } }));
  let have = first;
  let stop: Stop | undefined;
  const done = new Set<string>();
  for (let i = 0; i < 14; i += 1) {
    stop = await drive(pilot, decisionsOf({ decisions: have,
      choices: { settings } }));
    const more = answerAll(stop.waiting.filter((s) =>
      !marketingIsPieceDocument(s.artifact)), have);
    const fresh = await judged(pilot, stop.waiting, done);
    if (more.length === have.length && fresh === 0) break;
    have = more;
  }
  const docs = await pilot.ports.store.list(CLIENT, "document");
  await pilot.close();
  return { stop: stop!, have, docs: docs.ok ? docs.records : [] };
}
const picture = (r: Awaited<ReturnType<typeof run>>) => r.docs.find((x) =>
  x.record.envelope.artifact === "design-deliverable")?.record.envelope;

describe("let the expert decide, in the run", () => {
  it("with it on file a picture piece goes through, and the page "
    + "shows the use", async () => {
    const folder = tempRun();
    const r = await run(folder, [expertOn]);
    const e = picture(r);
    expect(e?.status).toBe("released");
    expect(e?.clientApproval?.proof).toContain("expert-decides");
    expect(r.stop.waiting.some((s) => s.artifact === "design-deliverable"))
      .toBe(false);
    const ids = readEntered(folder).map((x) => x.id);
    expect(ids).toContain("expert-1");
    expect(ids.some((i) => i.startsWith("standing-") && i.includes(
      "design-deliverable"))).toBe(false);
    const p = await buildPage(folder);
    if (!p.ok) throw new Error(p.message);
    const html = readFileSync(p.file, "utf8");
    expect(html).toContain("let the expert decide");
    expect(html).toContain("The expert decided piece design-deliverable");
    expect(html).toContain("on the choice of Sam Owner");
  }, 300_000);

  it("without it the run stops for the client", async () => {
    const r = await run(tempRun(), []);
    expect(picture(r)?.clientApproval).toBeUndefined();
    expect(r.stop.waiting.some((s) => s.artifact === "design-deliverable"
      && s.kind === "client-approve")).toBe(true);
  }, 300_000);

  it("a stop caused by the rule says why, in words", async () => {
    const folder = tempRun();
    const pilot = await plannedPilot(folder, decisionsOf());
    // the Arabic check stays on: the rule must say no to such a piece
    let have: Decisions["decisions"] = [expertOn];
    let stop: Stop | undefined;
    for (let i = 0; i < 14; i += 1) {
      stop = await drive(pilot, decisionsOf({ decisions: have }));
      const more = answerAll(stop.waiting.filter((s) =>
        !marketingIsPieceDocument(s.artifact)), have);
      if (more.length === have.length) break;
      have = more;
    }
    await pilot.close();
    expect(stop!.lines.join("\n")).toMatch(
      /The client let the expert decide, but the rule did not approve /);
  }, 300_000);
});
