// Share P of the closed loop: the search change set between the senior
// seat and the maker. The search machine runs for real; only the
// model's words are stood in.
import { HAVE_FORM } from "@payroll/marketing-worker-service";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newSearchOrder, tickSearchOrder, type SearchOrder } from
  "@payroll/marketing-worker-service";
import { searchDoors, type Ask } from "../src/search-doors";
import { signed } from "./signed-store";
import { counted } from "../../../tools/talk-probes/calls.mjs";
import { probeFaults } from "../../../tools/talk-probes/shape.mjs";
import { pointedText }
  from "../../../tools/lib/points-testkit.mjs";

const AT = () => "2026-12-25T08:00:00.000Z";
/** When the call that broke is due again. */
const NEXT = "2026-12-25T08:10:00.000Z";
const RULES = { seat: "performance-lead" };

/** The seats' words: what is answered is by role; `lost` fails once. */
type Say = { verdicts?: string[]; rule?: string; lost?: string[] };
const seats = (say: Say, calls: string[] = []): Ask => {
  const answer = answering(say, calls);
  return counted(async (a) => pointedText(await answer(a)));
};
const answering = (say: Say, calls: string[]): Ask => async (a) => {
  calls.push(a.role);
  // the writer is lost only while it answers the checker, never at first
  if (say.lost?.[0] === a.role && (a.role !== "client-onboarding"
    || a.task.includes('"refused"'))) {
    say.lost.shift();
    throw new Error("the run was lost");
  }
  if (a.system === HAVE_FORM) {
    return '{"confirmed":true,"words":"I have it."}';
  }
  if (a.system.includes("Rule on") || a.system.includes("Rule: your")) {
    return say.rule
      ?? '{"send":true,"words":"Send it.","drop":[],"stands":true}';
  }
  if (a.role === "client-onboarding") {
    return `{"en":"Page ${calls.length}","ar":"صفحة"}`;
  }
  if (a.role === "seo-specialist") return '{"words":"Done.","drop":[]}';
  const v = say.verdicts?.shift() ?? "OK";
  if (a.role === "account-manager") return v;
  // asked about a set it had returned, the senior says so in a note
  const notes = a.task.includes('"said"') ? ["My points are settled."] : [];
  return JSON.stringify(v === "OK" ? { verdict: "approved", notes }
    : { verdict: "returned", notes: [v] });
};

/** A search order at its change set's approval, over the real doors. */
async function searchRun(say: Say) {
  const calls: string[] = [];
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "tp-s-"));
  const ports = searchDoors({ ask: seats(say, calls), store: signed, out });
  const o: SearchOrder = newSearchOrder("S-1", "c1",
    "https://client.example/", false, undefined, ["en", "ar"]);
  o.done = ["brief", "readback", "payment", "audit-technical",
    "audit-onpage", "audit-local", "audit-geo", "themes"];
  o.paid = true;
  o.findings = [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 1,
    evidence: [{ url: "https://client.example/" }] }];
  const tick = (at = AT()) => tickSearchOrder(o, ports, at, RULES);
  return { o, tick, calls };
}

const stateOf = (o: SearchOrder) => o.talks?.map((t) => t.state);
const kinds = (t: { turns?: { kind: string }[] | undefined }, k: string) =>
  (t?.turns ?? []).filter((x) => x.kind === k).length;

describe("search-change-set", () => {
  it("unconfirmed holds the approval and the delivery", async () => {
    const s = await searchRun({ verdicts: ["Fix it."],
      lost: ["seo-specialist"] });
    await s.tick();
    expect(stateOf(s.o)).toEqual(["open"]);
    expect(s.o.done).not.toContain("approval");
    s.o.done.push("approval", "preview", "client-approval");
    s.o.approvedBy = "client";
    s.o.set!.approval = { seat: RULES.seat, verdict: "approved", at: AT(),
      notes: [] };
    await s.tick();
    expect(s.o.done).not.toContain("handover");
    expect(s.o.log.join()).toMatch(/talk S-1\/change-set\/1 is not conf/);
  });

  it("the senior's next verdict confirms, with no call after it",
    async () => {
      const s = await searchRun({ verdicts: ["Fix it.", "OK"] });
      await s.tick();
      expect(s.calls).toEqual(["performance-lead", "seo-specialist",
        "performance-lead"]);
      expect(stateOf(s.o)).toEqual(["confirmed"]);
      expect(s.o.done).toContain("approval");
    });

  it("a lost run is taken up in the same talk, and is stuck by name",
    async () => {
      const s = await searchRun({ verdicts: ["Fix it."],
        lost: ["seo-specialist"] });
      await s.tick();
      expect(s.o.log.join()).toMatch(/waits for seo-specialist/);
      await s.tick(NEXT);
      expect(stateOf(s.o)).toEqual(["confirmed"]);
    });

  it("no other seat's verdict confirms it", async () => {
    const s = await searchRun({ verdicts: ["Fix it."],
      lost: ["seo-specialist"] });
    await s.tick();
    const real = searchDoors({ ask: seats({}),
      store: signed, out: os.tmpdir() });
    for (const seat of ["seo-specialist", "account-manager"]) {
      await tickSearchOrder(s.o, { ...real, approve: async () => ({ seat,
        verdict: "approved", at: "", notes: [] }) }, NEXT, RULES);
      expect(s.o.done).not.toContain("approval");
      expect(stateOf(s.o)).toEqual(["answered"]);
    }
  });

  it("an old returned record with no talk is held until confirmed",
    async () => {
      const s = await searchRun({ lost: ["performance-lead"] });
      await s.tick();
      const old = s.o as SearchOrder & { returns?: number };
      s.o.done = [...s.o.done, "approval", "preview", "client-approval"];
      old.returns = 1;
      s.o.approvedBy = "client";
      s.o.set!.approval = { seat: RULES.seat, verdict: "approved",
        at: AT(), notes: [] };
      delete s.o.stuck;
      s.calls.length = 0;
      await s.tick();
      // the code writes no answer: the maker answers, the senior confirms
      expect(s.calls).toEqual(["seo-specialist", "performance-lead"]);
      expect(s.o.talks?.[0]?.turns?.filter((t) => t.kind === "confirm")
        .map((t) => t.by)).toEqual(["performance-lead"]);
    });
});

describe("three rounds go up to the manager above both", () => {
  const never = () => Array.from({ length: 9 }, () => "Still wrong.");

  it("search: the ruling is confirmed by both and frees the set",
    async () => {
      const s = await searchRun({ verdicts: never() });
      await s.tick();
      const t = s.o.talks![0]!;
      expect(kinds(t, "again")).toBe(3);
      expect(t.ruler).toBeDefined();
      expect([RULES.seat, "seo-specialist"]).not.toContain(t.ruler);
      expect(t.turns!.filter((x) => x.kind === "confirm")
        .map((x) => x.by).sort())
        .toEqual(["performance-lead", "seo-specialist"]);
      expect(s.o.set?.approval).toMatchObject({ verdict: "approved",
        seat: t.ruler });
      expect(probeFaults("search-change-set", await probeSearch()))
        .toEqual([]);
    });

});

/** What the real gates say while each talk is open, the talk the
 * opener confirmed, and the one that went up. */
async function probeSearch() {
  const held = await searchRun({ verdicts: ["Fix it."],
    lost: ["seo-specialist"] });
  await held.tick();
  const good = await searchRun({ verdicts: ["Fix it.", "OK"] });
  await good.tick();
  const never = await searchRun({ verdicts: ["a", "b", "c", "d"] });
  await never.tick();
  return { block: held.o.log, confirmed: good.o.talks![0],
    third: never.o.talks![0] };
}
