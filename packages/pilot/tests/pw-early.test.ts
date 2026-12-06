import { readFileSync } from "node:fs";
import { marketingScriptedSorter } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import type { Decision } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { kv } from "../src/page-html";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

const plan = (more: Partial<Decision> = {}): Decision => ({ kind: "plan",
  id: "plan-1", by: "owner", at: "2026-12-06T09:00:00+04:00",
  card: "pm_demo_a1", ...more } as Decision);

describe("a decision that is early", () => {
  it("is not a fault: it waits for its documents, and says which",
    async () => {
      const o = await openPilot({ folder: tempRun(), root: ROOT,
        session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const s = await drive(o.pilot, decisionsOf({ decisions: [plan()] }));
      await o.pilot.close();
      const text = s.lines.join("\n");
      expect(text).toContain('The decision "plan-1" on file is early: '
        + "it waits for the documents it approves");
      expect(text).toMatch(/budget-allocation|marketing-strategy/);
      expect(text).not.toContain("bad-input");
    }, 120_000);

  it("a real shape error is still an error", async () => {
    const o = await openPilot({ folder: tempRun(), root: ROOT,
      session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const s = await drive(o.pilot, decisionsOf({ decisions: [plan({
      documents: [{ artifact: "", version: 1 }] } as never)] }));
    await o.pilot.close();
    expect(s.lines.join("\n")).toContain(
      'The decision "plan-1" on file cannot go in now');
  }, 120_000);
});

describe("the page", () => {
  it("shows the sorted intake statements with their kinds", async () => {
    const folder = tempRun();
    const sorter = marketingScriptedSorter((x) =>
      x.startsWith("A small") ? "fact" : "wish");
    const o = await openPilot({ folder, root: ROOT, session: scripted(),
      sorter, screen: async () => true });
    if (!o.ok) throw new Error(o.message);
    const d = decisionsOf();
    await drive(o.pilot, { ...d, intake: { ...d.intake!,
      notes: "A small family bakery. We want more weekend visitors." } });
    const st = await o.pilot.ports.store.get(CLIENT, "intake", CLIENT);
    await o.pilot.close();
    expect(st.ok && st.record.sorted?.map((x: { kind: string }) =>
      x.kind)).toEqual(["fact", "wish"]);
    const p = await buildPage(folder);
    if (!p.ok) throw new Error(p.message);
    const html = readFileSync(p.file, "utf8");
    expect(html).toContain("<td>fact</td><td>sorted</td><td>A small "
      + "family bakery.</td>");
    expect(html).toContain("<td>wish</td>");
  }, 120_000);

  it("reads a field that is not set as not set", () => {
    const html = kv({ goal: { notSet: "not set" }, other: "Kept" });
    expect(html).toContain("not set");
    expect(html).not.toContain("notSet");
  });
});
