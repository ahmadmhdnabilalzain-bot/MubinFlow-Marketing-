// am-10: a draft that leaves `logo` out is asked once more with the
// exact shape errors, kept when the revision is right, dropped when it
// is still wrong; and the draft prompt names the primary kept file.
import { describe, expect, it } from "vitest";
import {
  MARKETING_COUNCIL_PREFACE as PREFACE,
  MARKETING_COUNCIL_TASK_MAX as TASK_MAX,
  marketingCouncilQuestionAt as questionAt, marketingRunCouncil,
} from "../../src/marketing";
import { draftPrompt } from "../../src/marketing/services/council-prompts";
import { draftOf, input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const REPAIRED = "REPAIR (the council's own note to you";
const noLogo = (id: string) => JSON.stringify({ concepts: [1, 2].map((n) => {
  const { logo: _l, ...rest } = JSON.parse(draftOf(id, n));
  return rest;
}) });

/** `alpha` leaves logo out of its first draft ask; `fixed` says whether
 * the revision ask is answered rightly (else it leaves logo out again). */
function leaky(fixed: boolean) {
  const base = three();
  const asks: string[] = [];
  const m = { ...base[0]!, async ask(a: Parameters<typeof base[0]["ask"]>[0]) {
    if (a.phase !== "draft") return base[0]!.ask(a);
    asks.push(a.prompt);
    if (!a.prompt.includes(REPAIRED) || !fixed) {
      return { text: noLogo("alpha"), costUsd: 0.01 };
    }
    return base[0]!.ask(a);
  } };
  return { members: [m, base[1]!, base[2]!], asks };
}

describe("am-10: a draft that leaves the logo out", () => {
  it("is asked once more with the shape errors and kept", async () => {
    resetJudge();
    const l = leaky(true);
    const r = await marketingRunCouncil(input, l.members,
      { rng: seeded() });
    expect(l.asks).toHaveLength(2);
    expect(l.asks[1]).toContain(REPAIRED);
    expect(l.asks[1]).toMatch(/concepts\.0\.logo/);
    expect(l.asks[1]).toContain("Keep every key of every concept");
    expect(r.repairs?.[0]).toMatchObject({ seat: "alpha", phase: "draft",
      fixed: true });
    expect(r.seats[0]!.failures).toEqual([]);
    expect(r.drafts.some((d) => d.drafter === "alpha")).toBe(true);
    expect(r.status).toBe("accepted");
  });
  it("is dropped when the revision still leaves it out", async () => {
    resetJudge();
    const l = leaky(false);
    const r = await marketingRunCouncil(input, l.members,
      { rng: seeded() });
    expect(l.asks).toHaveLength(2);
    expect(r.repairs?.[0]).toMatchObject({ seat: "alpha", fixed: false });
    expect(r.seats[0]!.failures[0]!.why).toMatch(/logo/);
    expect(r.status).toBe("refused");
  });
  it("is told in the draft prompt which file the logo is", () => {
    const kept = { logo: "ink.svg", files: ["ink.svg", "paper.svg"],
      colours: ["0A0A0A"] };
    const p = draftPrompt(input, kept, [], false, ["S1", "S2"], [])
      .replace(/\s+/g, " ");
    expect(p).toContain("never left out: one string, exactly ink.svg");
    expect(p).toContain("or another kept file");
    expect(p).toContain("logo file: ink.svg");
  });
  it("keeps the question of a real order's logo name in a task", () => {
    const kept = { logo: "mubinflow-wordmark-ink.svg", colours: ["0A0A0A"],
      files: ["mubinflow-wordmark-ink.svg", "mubinflow-wordmark-paper.svg",
        "favicon.svg", "app-icon-180.png"] };
    for (const p of [
      draftPrompt(input, kept, [], true, ["S1", "S2"], [["a", "b"], ["c"]]),
      draftPrompt(input, kept, [], true, ["S1"], [["a"]], "avoid x")]) {
      const task = `${PREFACE}\n\n${p.slice(questionAt(p))}`;
      expect(task.length).toBeLessThanOrEqual(TASK_MAX - 20);
    }
  });
});
