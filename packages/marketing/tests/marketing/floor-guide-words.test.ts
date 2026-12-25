// The floor talks carry each seat's own words: the writer's on its
// revision, the checker's on passing it, each seat's on a ruling. A
// reply without them is refused; a pruned site is not a pass.
import { describe, expect, it } from "vitest";
import { marketingFloorGuidelines } from "../../src/marketing";
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, rulerOn, seat, studyOf,
  verdicts, writerOn, WRITER_MODEL, WRITER_SAYS,
} from "./floor-guide-kit";

const NOW = () => "2026-12-25T08:00:00Z";
const VAGUE = "vague: it names no number a gate can read";
const set = () => {
  const root = floorRoot();
  return { root, d: JSON.stringify(goodDraft(studyOf(root).sites)) };
};
const texts = (t: { turns: { text: string }[] }) => t.turns.map((x) =>
  x.text);

describe("floor-guide talk words", () => {
  it("files the writer's and the checker's own words", async () => {
    const { root, d } = set();
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: writerOn(() => d), ruler: rulerOn(),
      checker: checkerOn(onceRefusing({ "general-speed": VAGUE })) });
    expect(out.status).toBe("accepted");
    const [, answer, confirm] = texts(out.talks[0]!);
    expect(answer).toContain(WRITER_SAYS);
    expect(confirm).toContain("backed");
    expect(confirm).not.toContain("passed by my verdict");
  });
  it("files each seat's own receipt of a ruling", async () => {
    const { root, d } = set();
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: writerOn(() => d), ruler: rulerOn(),
      checker: checkerOn((_, k) => verdicts(k.prompt,
        { "general-speed": VAGUE })) });
    expect(texts(out.talks[0]!).slice(-2)).toEqual([
      "I have the ruling on general-speed.",
      "I have the ruling on general-speed."]);
  });
  it("refuses a revision that says nothing, and asks again", async () => {
    const { root, d } = set();
    const mute = seat("anthropic", WRITER_MODEL, () => d);
    const ask = mute.ask.bind(mute);
    const prompts: string[] = [];
    mute.ask = async (a) => {
      prompts.push(a.prompt);
      const r = await ask(a);
      const j = JSON.parse(r.text) as Record<string, unknown>;
      delete j["words"];
      return { ...r, text: JSON.stringify(j) };
    };
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: mute, ruler: rulerOn(),
      checker: checkerOn(onceRefusing({ "general-speed": VAGUE })) });
    expect(out.status).toBe("held");
    expect(prompts.some((p) => p.includes('"words"'))).toBe(true);
  });
  it("does not record a pruned guideline as passed", async () => {
    const { root, d } = set();
    let round = 0;
    const g = goodDraft(studyOf(root).sites).general.at(-2)!;
    const site = g.sites[0]!;
    // refused outright first; on the revision only one site is refused
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: writerOn(() => d), ruler: rulerOn(),
      checker: checkerOn((_, k) => {
        if (!k.prompt.includes(`"id":"${g.id}@`)) return verdicts(k.prompt);
        round += 1;
        const bad = round === 1 ? `${g.id}@` : `${g.id}@${site}`;
        const j = JSON.parse(verdicts(k.prompt)) as { verdicts:
          { id: string; ok: boolean; why: string }[] };
        return JSON.stringify({ verdicts: j.verdicts.map((v) =>
          v.id.startsWith(bad) && round < 3
            ? { ...v, ok: false, why: VAGUE } : v) });
      }) });
    const t = out.talks.find((x) => x.id === g.id)!;
    expect(texts(t).filter((x) => x.includes(VAGUE)).length).toBe(2);
    expect(t.turns!.map((x) => x.kind).slice(0, 3)).toEqual(
      ["ask", "answer", "again"]);
  });
});
