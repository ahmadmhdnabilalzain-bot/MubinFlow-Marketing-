// Share D: a floor talk's turns hold the seat's own words and no others.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { marketingFloorGuidelines } from "../../../src/marketing";
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, rulerOn, studyOf,
  verdicts, writerOn,
} from "../floor-guide-kit";

const NOW = () => "2026-12-25T08:00:00Z";
const VAGUE = "vague: it names no number a gate can read";
const LONG = `I set the number. ${"It reads as a gate would. ".repeat(40)}`
  .trim();

type Seat = ReturnType<typeof writerOn>;
/** The seat, with `change` made to its answers to prompts of one kind. */
function changing(w: Seat, kind: (p: string) => boolean,
  change: (got: Record<string, unknown>, n: number) => void) {
  const ask = w.ask.bind(w), prompts: string[] = [];
  let n = 0;
  w.ask = async (a) => {
    const got = await ask(a);
    prompts.push(a.prompt);
    if (!kind(a.prompt)) return got;
    const body = JSON.parse(got.text) as Record<string, unknown>;
    change(body, n += 1);
    return { ...got, text: JSON.stringify(body) };
  };
  return prompts;
}

async function run(always: boolean, seats: { writer?: Seat; ruler?: Seat }) {
  const root = floorRoot();
  const draft = JSON.stringify(goodDraft(studyOf(root).sites));
  const out = await marketingFloorGuidelines({ root, now: NOW,
    writer: seats.writer ?? writerOn(() => draft),
    ruler: seats.ruler ?? rulerOn(),
    checker: checkerOn(always
      ? (_, k) => verdicts(k.prompt, { "general-speed": VAGUE })
      : onceRefusing({ "general-speed": VAGUE })) });
  const t: MarketingTalk = out.talks![0]!;
  return { out, turns: (kind: string) => t.turns!
    .filter((x) => x.kind === kind).map((x) => x.text) };
}
const writer = () => {
  const d = JSON.stringify(goodDraft(studyOf(floorRoot()).sites));
  return writerOn(() => d);
};

describe("floor-guide: turns in the seats' own words", () => {
  it("files the writer's words whole, with no guideline pasted on",
    async () => {
      const w = writer();
      let seen = 0;
      const ask = w.ask.bind(w);
      w.ask = async (a) => {
        const got = await ask(a);
        const body = JSON.parse(got.text) as Record<string, unknown>;
        if (body["words"] === undefined) return got;
        seen += 1;
        return { ...got, text: JSON.stringify({ ...body, words: LONG }) };
      };
      const r = await run(false, { writer: w });
      expect(seen).toBeGreaterThan(0);
      expect(r.turns("answer")).toEqual([LONG]);
    });
  it("files the ruler's reason alone, and tells the seats keep or drop",
    async () => {
      const w = writer(), ruler = rulerOn();
      let why = "";
      changing(ruler, () => true, (b) => {
        why = (b["rulings"] as { why: string }[])[0]!.why;
      });
      const prompts = changing(w, () => false, () => {});
      const r = await run(true, { writer: w, ruler });
      expect(r.turns("ruling")).toEqual([why]);
      expect(prompts.find((p) => p.startsWith("RULINGS:")))
        .toContain('"kept":true');
    });
  it("refuses a ruling with empty words and asks again", async () => {
    const ruler = rulerOn(), ask = ruler.ask.bind(ruler);
    const asked: string[] = [];
    let first = "";
    ruler.ask = async (a) => {
      asked.push(a.prompt);
      // the second answer is the first one, its reason now given
      if (asked.length > 1) {
        return { text: first.replace('"   "', '"it names no number"'),
          costUsd: 0 };
      }
      first = (await ask(a)).text.replace('"as shown"', '"   "');
      return { text: first, costUsd: 0 };
    };
    const r = await run(true, { ruler });
    expect(asked).toHaveLength(2);
    expect(asked[1]).toContain("broke the shape");
    expect(r.turns("ruling")).toEqual(["it names no number"]);
  });
  it("files the checker's reasons alone, and tells the ruler the rest",
    async () => {
      const ruler = rulerOn();
      const prompts = changing(ruler, () => false, () => {});
      const r = await run(true, { ruler });
      const own = "vague: it names no number a gate can read";
      for (const text of [...r.turns("ask"), ...r.turns("again")]) {
        expect(text).toBe(`${own}; ${own}`);
      }
      expect(r.turns("again")).toHaveLength(3);
      expect(r.turns("event")).toEqual([]);
      expect(prompts[0]).toContain(
        "refused for family.co, hilos.sh; sites left: none (needs 2)");
    });
});
