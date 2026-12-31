import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import type { Decisions } from "../src/decisions";
import {
  CLIENT, ROOT, operatorCosts, scripted, tempRun, pinnedClock }
  from "./kit";

const ONLY = ["client-brief", "research-dossier", "assessment-website",
  "marketing-strategy", "content-pillars", "arabic-brand-sheet",
  "brand-guidelines", "content-calendar"];
const OWNER = { userId: "u-owner-9", name: "Noor Owner",
  role: "client-owner" as const };
const at = () => "2026-12-07T08:00:00.000Z";
function fileOf(extra: Partial<Decisions> = {}): Decisions {
  return { client: CLIENT, period: "2026-12-01-31d",
    people: { owner: OWNER }, platforms: [], only: ONLY,
    costTable: operatorCosts(),
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: "https://demo-bakery.example/",
      notes: "A made-up bakery. Nothing else is entered." },
    choices: { contentChoice: { mode: "experts" },
      profile: { names: { en: "Kestrel Bakery", ar: "مخبز الباشق" },
        sector: "Bakery",
        regulated: { verdict: "not-regulated", value: false,
          source: "licence-activity", tableVersion: 1, sectors: [],
          decidedAt: "2026-12-06T09:00:00Z" },
        languages: ["en"],
        links: [{ kind: "website",
          url: "https://demo-bakery.example/" }] } },
    decisions: [
      { kind: "approve-document", id: "a-brief", by: "owner", at: at(),
        artifact: "client-brief", version: 1 },
      { kind: "release-document", id: "r-brief", by: "owner", at: at(),
        artifact: "client-brief", version: 1 }],
    ...extra } as Decisions;
}

describe("a client with no budget yet", () => {
  it("is studied, and waits only on what is the client's", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT,
      clock: pinnedClock(), session: scripted(), parallel: 12 });
    if (!o.ok) throw new Error(o.message);
    const s = await drive(o.pilot, fileOf());
    expect(s.state, s.lines.join(" ")).toBe("waiting");
    const docs = await o.pilot.ports.store.list(CLIENT, "document");
    if (!docs.ok) throw new Error(docs.message);
    const state = (a: string) => docs.records.filter((r) =>
      r.record.envelope.artifact === a).map((r) => r.record.envelope);
    const brief = state("client-brief")[0]!;
    expect(brief.signOff && brief.clientApproval && brief.release)
      .toBeTruthy();
    // no budget entered: nothing is bought, so no website is assessed
    expect(state("assessment-website")).toEqual([]);
    expect(state("research-dossier")[0]?.signOff).toBeTruthy();
    expect(s.waiting.map((w) => w.artifact).sort()).toEqual(
      ["arabic-brand-sheet", "brand-guidelines", "marketing-strategy"]);
    expect(s.lines.join("\n")).toMatch(/Left by the file \("only"\)/);
    await o.pilot.close();
  }, 240_000);

  it("keeps nothing of the sample, and shows no budget", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT,
      clock: pinnedClock(), session: scripted() });
    if (!o.ok) throw new Error(o.message);
    await drive(o.pilot, fileOf());
    const st = o.pilot.ports.store;
    const b = await st.get(CLIENT, "period-budget", "2026-12-01-31d");
    expect(b.ok).toBe(false);
    const sc: any = await st.get(CLIENT, "scope", "2026-12-01-31d");
    expect(sc.record.inScope).toEqual(["always"]);
    expect(sc.record.out.every((x: any) => x.reason
      === "No budget is entered yet."
      || /does not offer|agency's own|did not buy/.test(x.reason))).toBe(true);
    const pr: any = await st.get(CLIENT, "profile", CLIENT);
    expect(JSON.stringify(pr.record)).not.toMatch(/sample/i);
    const conn = await st.list(CLIENT, "connection");
    expect(conn.ok && conn.records.length).toBe(0);
    const ch: any = await st.get(CLIENT, "content-choice", CLIENT);
    expect(ch.record).toEqual({ client: CLIENT, mode: "experts" });
    const set: any = await st.get(CLIENT, "settings", CLIENT);
    expect(set.record.replies).toBeNull();
    expect(set.record.arabicCheck).toBe(true);
    await o.pilot.close();
  }, 120_000);

  it("refuses a file with no profile or no content choice", async () => {
    for (const drop of ["profile", "contentChoice"] as const) {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        clock: pinnedClock(), session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const d = fileOf();
      delete (d.choices as any)[drop];
      const s = await drive(o.pilot, d);
      expect(s.state).toBe("refused");
      expect(s.lines.join(" ")).toMatch(/from a sample/);
      await o.pilot.close();
    }
  }, 120_000);
});
