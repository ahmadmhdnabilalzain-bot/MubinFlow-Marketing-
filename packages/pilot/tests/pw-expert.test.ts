import { readFileSync } from "node:fs";
import { marketingIsPieceDocument } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import type { Decisions } from "../src/decisions";
import { drive, type Stop } from "../src/driver";
import { openPilot } from "../src/host";
import { readEntered } from "../src/ledger";
import { seedClient } from "../src/seed";
import { planned } from
  "../../marketing/tests/marketing/services/w1-kit";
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

/** The owner answers the plan and the documents before the pieces; a
 * piece is left to the rule, or to nobody. */
async function run(folder: string, first: Decisions["decisions"]) {
  const settings = { arabicCheck: false };
  const pilot = await plannedPilot(folder, decisionsOf({
    choices: { settings } }));
  let have = first;
  let stop: Stop | undefined;
  for (let i = 0; i < 14; i += 1) {
    stop = await drive(pilot, decisionsOf({ decisions: have,
      choices: { settings } }));
    const more = answerAll(stop.waiting.filter((s) =>
      !marketingIsPieceDocument(s.artifact)), have);
    if (more.length === have.length) break;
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
