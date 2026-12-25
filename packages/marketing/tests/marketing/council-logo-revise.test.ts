// am-10: a draft that leaves `logo` out used to be dropped for the
// shape. Since am-11 code sets the logo, so no revision ask is spent
// on it; a key the seat must write (here `motion`) is still asked once
// more with the exact shape errors, kept when the revision is right and
// dropped when it is still wrong.
import { describe, expect, it } from "vitest";
import {
  MARKETING_COUNCIL_PREFACE as PREFACE,
  marketingCouncilQuestionAt as questionAt, marketingRunCouncil,
} from "../../src/marketing";
import { draftPrompt } from "../../src/marketing/services/council-prompts";
import { draftOf, input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const REPAIRED = "REPAIR (the council's own note to you";
const without = (key: string) => (text: string) => {
  const o = JSON.parse(text) as { concepts: Record<string, unknown>[] };
  o.concepts.forEach((c) => delete c[key]);
  return JSON.stringify(o);
};
const noLogo = without("logo");
const noMotion = without("motion");

/** `alpha` leaves logo out of its first draft ask; `fixed` says whether
 * the revision ask is answered rightly (else it leaves logo out again). */
function leaky(fixed: boolean, gap = noMotion) {
  const base = three();
  const asks: string[] = [];
  const m = { ...base[0]!, async ask(a: Parameters<typeof base[0]["ask"]>[0]) {
    if (a.phase !== "draft") return base[0]!.ask(a);
    asks.push(a.prompt);
    if (!a.prompt.includes(REPAIRED) || !fixed) {
      const full = await base[0]!.ask(a);
      return { ...full, text: gap(full.text) };
    }
    return base[0]!.ask(a);
  } };
  return { members: [m, base[1]!, base[2]!], asks };
}

/** What the council's prompts aim to fit in. */
const TASK_MAX = 2000;
describe("am-10: a draft that leaves the logo out", () => {
  it("is kept at once: code sets the logo, no revision ask", async () => {
    resetJudge();
    const l = leaky(false, noLogo);
    const r = await marketingRunCouncil(input, l.members,
      { rng: seeded() });
    expect(r.dropped).toEqual([]);
    expect(l.asks).toHaveLength(1);
    expect(r.repairs ?? []).toEqual([]);
    expect(r.drafts.filter((d) => d.drafter === "alpha")
      .map((d) => d.logo)).toEqual(["logo.svg", "logo.svg"]);
    expect(r.status).toBe("accepted");
  });
  it("asks once more about another missing key, and keeps it", async () => {
    resetJudge();
    const l = leaky(true);
    const r = await marketingRunCouncil(input, l.members,
      { rng: seeded() });
    expect(l.asks).toHaveLength(2);
    expect(l.asks[1]).toContain(REPAIRED);
    expect(l.asks[1]).toMatch(/concepts\.0\.motion/);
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
    expect(r.seats[0]!.failures[0]!.why).toMatch(/motion/);
    expect(r.status).toBe("refused");
  });
  it("tells the draft prompt that the council sets the logo", () => {
    const kept = { logo: "ink.svg", files: ["ink.svg", "paper.svg"],
      colours: ["0A0A0A"] };
    const p = draftPrompt(input, kept, [], false, ["S1", "S2"], [])
      .replace(/\s+/g, " ");
    expect(p).toContain("The council sets the logo.");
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
