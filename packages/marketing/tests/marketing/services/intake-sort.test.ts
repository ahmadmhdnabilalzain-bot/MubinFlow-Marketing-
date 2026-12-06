import { describe, expect, it } from "vitest";
import {
  marketingProposalGiven, marketingScreenFromClassifier,
  marketingScriptedClassifier, marketingScriptedSorter, marketingSortNotes,
  marketingStatements,
} from "../../../src/marketing";
import { rig } from "./intake-kit";

const NOTES = "We want more bookings from Dubai families. "
  + "We are a family clinic on Jumeirah Road.\n"
  + "We are the best clinic in Dubai. Our budget cannot go above 5,000.";
const KINDS: Record<string, string> = {
  "We want more bookings from Dubai families.": "wish",
  "We are a family clinic on Jumeirah Road.": "fact",
  "We are the best clinic in Dubai.": "fact",
  "Our budget cannot go above 5,000.": "limit",
};
const script = (s: string) => KINDS[s] ?? "fact";
const clear = async () => true;

describe("sorting what a client writes at intake", () => {
  it("splits the notes into statements, in order", () => {
    expect(marketingStatements(NOTES)).toHaveLength(4);
    expect(marketingStatements("  \n . \n")).toEqual([]);
  });
  it("sorts each statement by what it is", async () => {
    const out = await marketingSortNotes({
      sorter: marketingScriptedSorter(script), screen: clear },
    "c", NOTES);
    expect(out.map((o) => o.kind)).toEqual(
      ["wish", "fact", "claim", "limit"]);
    expect(out.every((o) => !o.held)).toBe(true);
  });
  it("keeps a statement that reads like a claim a claim", async () => {
    const out = await marketingSortNotes({
      sorter: marketingScriptedSorter(() => "fact"), screen: clear },
    "c", "Our laser is clinically proven. We guarantee results.");
    expect(out.map((o) => o.kind)).toEqual(["claim", "claim"]);
  });
  it.each([
    ["the sorter is down", (s: any) => { s.down = true; }],
    ["an answer is for other words", (s: any) => { s.wrongHash = true; }],
    ["a kind is not one of four", (s: any) => { s.script = () => "rumour"; }],
  ])("holds every statement as a claim when %s", async (_n, break_) => {
    const s = marketingScriptedSorter(script);
    break_(s);
    const out = await marketingSortNotes({ sorter: s, screen: clear },
      "c", NOTES);
    expect(out).toHaveLength(4);
    expect(out.every((o) => o.kind === "claim" && o.held)).toBe(true);
  });
  it("holds everything when the flagger does not clear the words",
    async () => {
      const s = marketingScriptedSorter(script);
      for (const screen of [async () => false,
        async () => { throw new Error("flagger fell over"); }]) {
        const out = await marketingSortNotes({ sorter: s, screen },
          "c", NOTES);
        expect(out.every((o) => o.kind === "claim" && o.held)).toBe(true);
      }
      expect(s.asked).toBe(0);
    });
  it("keeps the sorted notes on the record, the notes untouched",
    async () => {
      const r = await rig({ sorter: marketingScriptedSorter(script),
        screen: clear });
      await r.intake.saveDetails({ session: r.owner, client: r.client,
        notesData: NOTES });
      const done: any = await r.intake.sortNotes(
        { session: r.owner, client: r.client });
      expect(done).toMatchObject({ ok: true, count: 4, held: 0 });
      const [rec] = await r.list(r.client, "intake");
      expect(rec.notesData).toBe(NOTES);
      expect(rec.sorted.map((x: any) => x.kind)).toEqual(
        ["wish", "fact", "claim", "limit"]);
    });
  it("refuses with no sorter, and with no intake", async () => {
    const r = await rig();
    const a: any = await r.intake.sortNotes(
      { session: r.owner, client: r.client });
    expect(a.code).toBe("no-sorter");
    const w = await rig({ sorter: marketingScriptedSorter(script) });
    const b: any = await w.intake.sortNotes(
      { session: w.owner, client: w.client });
    expect(b.code).toBe("no-intake");
  });
});

describe("the proposal's client-given fields", () => {
  const st = (text: string, kind: any, held = false) =>
    ({ text, kind, held });
  it("uses the client's words as written", () => {
    const g = marketingProposalGiven([
      st("More bookings.", "wish"), st("Spend under 5,000.", "limit"),
      st("The best clinic.", "claim")]);
    expect(g.goal).toBe("More bookings.");
    expect(g.constraints).toBe("Spend under 5,000.");
    expect(g.needsProof).toEqual(["The best clinic."]);
  });
  it("says not set where nothing was given, or only held words", () => {
    for (const s of [undefined, [], [st("More bookings.", "wish", true)]]) {
      const g = marketingProposalGiven(s);
      expect(g.goal).toEqual({ notSet: "not set" });
      expect(g.constraints).toEqual({ notSet: "not set" });
    }
  });
});

describe("the screen made from the flagger's classifier", () => {
  const QS = ["complaint", "medical", "legal", "financial",
    "threat-or-claim", "data-request", "minor", "instruction-attempt"];
  const answers = (yes: string[] = []) => QS.map((q) => ({ question: q,
    answer: yes.includes(q) ? "yes" : "no", sure: "high" }));
  it("clears words when every answer is a plain no", async () => {
    const screen = marketingScreenFromClassifier(
      marketingScriptedClassifier(() => answers()));
    expect(await screen("c", "We sell bread.")).toBe(true);
  });
  it.each([
    ["a yes", () => answers(["medical"])],
    ["no answer", () => undefined],
    ["a broken answer", () => [{ question: "x" }]],
  ])("holds the words on %s", async (_n, script) => {
    const screen = marketingScreenFromClassifier(
      marketingScriptedClassifier(script as never));
    expect(await screen("c", "We sell bread.")).toBe(false);
  });
  it("holds the words when the classifier is down or answers for others",
    async () => {
      const c = marketingScriptedClassifier(() => answers());
      c.down = true;
      expect(await marketingScreenFromClassifier(c)("c", "x")).toBe(false);
      c.down = false; c.fault = "wrong-hash";
      expect(await marketingScreenFromClassifier(c)("c", "x")).toBe(false);
    });
});
