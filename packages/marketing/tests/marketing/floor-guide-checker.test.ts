import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingFloorGuidelines } from "../../src/marketing";
import {
  checkerOn, FLOOR, floorRoot, goodDraft, onceRefusing, rulerOn,
  studyOf, verdicts, writerOn,
} from "./floor-guide-kit";

describe("the checker", () => {
  it("sends a refused guideline back to the writer with the reason",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn(() => JSON.stringify(goodDraft(sites)));
      const c = checkerOn(onceRefusing({
        "general-speed": "vague: it names no number a gate can read" }));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: c, now: () => "2026-12-17T08:00:00Z" });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(2);
      // the round back reads the one guideline that was refused, no more
      expect(c.calls.at(-1)!.prompt).toContain("each of 2 items");
      expect(c.calls.at(-1)!.prompt).toContain('"id":"general-speed@');
      expect(w.calls[1]!.prompt).toMatch(
        /general-speed: \S+: vague: it names no number a gate can read/);
      expect(out.rounds[0]!.refused.map((v) => v.id))
        .toEqual(["general-speed"]);
      expect(out.status).toBe("accepted");
      if (out.status === "accepted") expect(out.guidelines.rounds).toBe(1);
    });
  it("takes a third revision still refused to the ruler, and ends",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const good = JSON.stringify(goodDraft(sites));
      const w = writerOn(() => good);
      const c = checkerOn((_, k) => verdicts(k.prompt,
        { "general-motion": "below what the files show" }));
      const ruler = rulerOn();
      const out = await marketingFloorGuidelines({ root, writer: w,
        checker: c, ruler });
      expect(out.status).toBe("accepted");
      // the draft, three revisions, then the writer's confirmation
      expect(w.calls).toHaveLength(5);
      expect(ruler.calls).toHaveLength(1);
      const talk = out.talks.find((t) => t.id === "general-motion")!;
      expect(talk.state).toBe("confirmed");
      expect(talk.turns!.map((t) => t.kind)).toEqual(["ask", "answer",
        "again", "answer", "again", "answer", "again", "ruling",
        "confirm", "confirm"]);
      expect(talk.ruler).toBe("managing-director");
    });
  it("holds a run whose checker leaves a guideline without a verdict",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn(() => JSON.stringify(goodDraft(sites)));
      const c = checkerOn(() => JSON.stringify({ verdicts: [
        { id: "general-type", ok: true, why: "fine" }] }));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: c });
      expect(out.status).toBe("held");
      if (out.status === "held") {
        expect(out.why).toMatch(/no verdict for|which is no guideline/);
      }
      expect(existsSync(path.join(root, "org/floor-guidelines.json")))
        .toBe(false);
    });
  it("holds a run whose checker refuses without a reason", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const out = await marketingFloorGuidelines({ ruler: rulerOn(), root,
      writer: writerOn(() => JSON.stringify(goodDraft(sites))),
      checker: checkerOn(() => JSON.stringify({ verdicts: [
        { id: "general-type", ok: false, why: "" }] })) });
    expect(out.status).toBe("held");
  });
  it("holds a run whose writer keeps failing: the third failure holds",
    async () => {
      const root = floorRoot();
      const w = writerOn(() => new Error("relay down"));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: checkerOn(() => "{}") });
      expect(out.status).toBe("held");
      expect(w.calls).toHaveLength(3);
      if (out.status === "held") {
        expect(out.why).toMatch(/failure budget of 2 is used/);
        expect(out.why).toMatch(/relay down/);
      }
    });
  it("asks again after a failure and goes on, within the budget",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const w = writerOn((n) => n === 0 ? new Error("HTTP 524")
        : JSON.stringify(goodDraft(sites)));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: checkerOn((_, k) => verdicts(k.prompt)) });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(2);
    });
  it("shares one budget across every call, writer and checker",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      // a failure of the writer is one spent; a failure of the checker
      // is two; a slip of its verdicts is the third and holds the run
      const w = writerOn((n) => n === 0 ? new Error("HTTP 524")
        : JSON.stringify(goodDraft(sites)));
      const c = checkerOn((n, k) => n === 0 ? new Error("HTTP 503")
        : n === 1 ? "Verdicts in words." : verdicts(k.prompt));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: c });
      expect(out.status).toBe("held");
      if (out.status === "held") {
        expect(out.why).toMatch(/failure budget of 2 is used/);
      }
      expect(w.calls).toHaveLength(2);
      expect(c.calls).toHaveLength(2);
    });
  it("limits every writer answer so it ends in time", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const asks: (number | undefined)[] = [];
    const w = writerOn(() => JSON.stringify(goodDraft(sites)));
    const real = w.ask;
    w.ask = (a) => { asks.push(a.maxOutputTokens); return real(a); };
    const c = checkerOn((_, k) => verdicts(k.prompt));
    const seen: (number | undefined)[] = [];
    const cReal = c.ask;
    c.ask = (a) => { seen.push(a.maxOutputTokens); return cReal(a); };
    await marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer: w, checker: c });
    expect(asks).toEqual([17_700]);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((n) => n === undefined)).toBe(true);
  });
});

describe("a round back asks only for what changes", () => {
  it("merges the changes into the last draft by id", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const full = goodDraft(sites);
    const fixed = { ...full.general[8]!, sentence:
      "The largest paint is under 2.5 s on a plain phone connection." };
    const w = writerOn((n) => n === 0 ? JSON.stringify(full)
      : JSON.stringify({ general: [fixed], drop: ["general-motion"] }));
    const c = checkerOn(onceRefusing({ "general-speed": "vague" }));
    const out = await marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer: w,
      checker: c });
    expect(w.calls[1]!.prompt).toContain("only the guidelines you change");
    expect(out.status).toBe("held");
    expect(out.rounds[1]!.problems.join()).toMatch(/point motion: no general/);
  });
  it("accepts the patched draft when it is whole again", async () => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    const full = goodDraft(sites);
    const fixed = { ...full.general[8]!, sentence:
      "The largest paint is under 2.5 s on a plain phone connection." };
    const w = writerOn((n) => n === 0 ? JSON.stringify(full)
      : JSON.stringify({ general: [fixed] }));
    const c = checkerOn(onceRefusing({ "general-speed": "vague" }));
    const out = await marketingFloorGuidelines({ ruler: rulerOn(),
      root, writer: w,
      checker: c });
    expect(out.status).toBe("accepted");
    if (out.status !== "accepted") return;
    expect(out.guidelines.general).toHaveLength(10);
    expect(out.guidelines.general.find((g) => g.id === "general-speed")
      ?.sentence).toMatch(/under 2\.5 s on a plain/);
  });
});

describe("the guideline talks across a stopped run", () => {
  it("takes them up from the kept answers, asking nobody again",
    async () => {
      const root = floorRoot();
      const good = JSON.stringify(goodDraft(studyOf(root).sites));
      const partsDir = path.join(root, "parts");
      const writer = () => writerOn(() => good);
      const checker = () => checkerOn((_, k) => verdicts(k.prompt,
        { "general-motion": "below what the files show" }));
      const first = writer();
      const stopped = await marketingFloorGuidelines({ root, partsDir,
        // an unreadable ruling stops the run at the ruler
        writer: first, checker: checker(), ruler: rulerOn(() =>
          "none" as never) }).catch((e: unknown) => e);
      expect(stopped).not.toMatchObject({ status: "accepted" });
      const again = writer();
      const c = checker();
      const ruler = rulerOn();
      const out = await marketingFloorGuidelines({ root, partsDir,
        writer: again, checker: c, ruler });
      expect(out.status).toBe("accepted");
      expect(ruler.calls).toHaveLength(1);
      // only what had not been answered is asked: the two confirmations
      expect(again.calls).toHaveLength(1);
      expect(c.calls).toHaveLength(1);
      expect(out.talks.find((t) => t.id === "general-motion")!.state)
        .toBe("confirmed");
    });
});
