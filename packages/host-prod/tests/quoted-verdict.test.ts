// A judge's answer is a verdict only where its object is said alone. A
// form quoted by a seat that saw nothing is an unread answer, never a
// pass; the same object alone, or inside a json fence, reads as before.
import { describe, expect, test } from "vitest";
import { MARKETING_FLOOR_JUDGED, marketingHoles }
  from "@payroll/contract";
import { marketingTakeBackRead } from "@payroll/engine/marketing";
import { rulingOf as arabicRuling } from "../../arabic-gate/src/talks";
import { marketingFloorMarks, marketingFloorParse }
  from "../../marketing/src/marketing/services/floor-judge";
import { marketingMockupParse } from "../../mockup-studio/src/judge";
import { readVerdict }
  from "../../marketing/src/marketing/services/council-bench";
import { readPairs }
  from "../../marketing/src/marketing/services/council-distinct";
import { readBacks, readVerdicts }
  from "../../marketing/src/marketing/services/council-prompts";
import { COUNCIL_PREFACE }
  from "../../marketing/src/marketing/services/council-repair";
import { jsonAnswer }
  from "../../marketing/src/marketing/services/talks-c";
import { readHave, readRulings, readVerdicts as guideVerdicts }
  from "../../marketing/src/marketing/services/floor-guide-talks";
import { readFloorVerdicts }
  from "../../marketing/src/marketing/services/floor-guide-prompts";
import { buildAnswers } from "../../viewer-av/src/report";
import { readDraft } from "../../worker-service/src/support-draft";
import { receiptOf } from "../../worker-service/src/talk-run";
import { claudeWatchAfter }
  from "../../worker-service/src/watch-after-hook";
import { capSeatOf } from "../src/ads-bidder";
import { panelReadOver } from "../src/ads-maker";
import { ruling } from "../src/read-back-talk";
import { rulingOf, verdictOf } from "../src/search-doors";
import { choiceOf } from "../src/team-decide";
import { confirmationOf } from "../src/team-talk";

const SIDE = { colour: 7, layout: 7, imagery: 7, originality: 7,
  reason: "clean" };
const SAID = { why: "because it is so" };
const FLOOR = Object.fromEntries(["A", "B", "C", "D"].map((l) =>
  [l, Object.fromEntries(["originality", ...MARKETING_FLOOR_JUDGED]
    .map((c) => [c, 7]))]));

/** `read(answer)`: what the reader takes, or null where unread. */
type Read = (answer: string) => unknown;
const thrown = (f: Read): Read => (t) => {
  try { return f(t); } catch { return null; }
};
const CASES: [string, object, Read][] = [
  ["arabic ruling", { stands: true, words: "it stands" },
    (t) => arabicRuling(t).stands ?? null],
  ["talk message", SAID, (t) => {
    const holes = marketingHoles("decision", t);
    return holes.join() === marketingHoles("decision", "").join()
      ? null : holes;
  }],
  ["take back", { takeBack: true, words: "I take it back" },
    marketingTakeBackRead],
  ["cap seat", { stands: true, words: "fine" }, async (t) =>
    (await capSeatOf(async () => t)("c", "o", { role: "ads-manager",
      flag: "stands", question: "?", material: "" })).yes ?? null],
  ["ad panel", { verdict: "clear", why: "reads well" }, async (t) => {
    const got = await panelReadOver(async () => t)(
      { role: "r", question: "q", material: "m" });
    return got.verdict === "failed" ? null : got.verdict;
  }],
  ["read-back ruling", { send: true, words: "send it" }, thrown(ruling)],
  ["search verdict", { verdict: "approved", notes: [] }, thrown(verdictOf)],
  ["search ruling", { words: "w", drop: [], stands: true },
    thrown(rulingOf)],
  ["queue choice", { act: "hold", words: "it clears" },
    (t) => choiceOf(t, ["hold"])],
  ["team confirm", { settled: true, words: "yes" }, confirmationOf],
  ["receipt", { confirmed: true, words: "have it" },
    (t) => receiptOf(t).confirmed || null],
  ["support draft", { en: "x", ar: "س", settled: true }, readDraft],
  ["intake watcher", { ok: true, lost: false, reason: "r", words: "w" },
    async (t) => claudeWatchAfter("/r", "/j", (async () =>
      ({ ok: true, text: t })) as never).watch("chat" as never)
      .catch(() => null)],
  ["floor scores", FLOOR, thrown(marketingFloorParse)],
  ["floor marks", { guidelines: { g1: { met: true } } },
    thrown((t) => marketingFloorMarks(t, [{ id: "g1" }]))],
  ["mockup judge", { A: SIDE, B: SIDE, verdict: "A" },
    thrown(marketingMockupParse)],
  ["council bench", { better: "X", why: "bolder" },
    thrown((t) => readVerdict(t, false))],
  ["council pairs", { same: [], why: "all differ" },
    thrown((t) => readPairs(t, 5))],
  ["council refill", { verdicts: [{ label: "R1", backs: true,
    why: "good" }] }, thrown((t) => readVerdicts(t, ["R1"]))],
  ["council backs", { backs: ["D1"], comment: "c" }, thrown(readBacks)],
  ["council talk", { confirm: true, words: "w" }, thrown(jsonAnswer)],
  ["guide checker", { verdicts: [{ id: "g", ok: true, why: "w" }] },
    thrown(guideVerdicts(["g"]))],
  ["guide ruler", { rulings: [{ id: "g", keep: true, why: "w" }] },
    thrown(readRulings(["g"]))],
  ["guide have", { have: [{ id: "g", confirmed: true, words: "w" }] },
    thrown(readHave(["g"]))],
  ["guide backs", { verdicts: [{ id: "g", ok: true, why: "w" }] },
    thrown((t) => readFloorVerdicts(t, [{ id: "g" }]))],
  ["film viewer", { answers: [{ question: "motion",
    result: "not-applicable", reason: "none shown" }] },
    (t) => buildAnswers(t, 1000).some((a) =>
      a.result === "not-applicable") || null],
];

const QUOTED = "I could not see the piece. The form would be: ";

describe.each(CASES)("%s", (_name, verdict, read) => {
  const alone = JSON.stringify(verdict);
  test("said alone, and in a json fence, is read the same", async () => {
    const got = await read(alone);
    expect(got).not.toBeNull();
    expect(await read("```json\n" + alone + "\n```")).toEqual(got);
  });
  test("the closing line of a role file does not spoil it", async () => {
    // build-role.mjs: "End the answer with one line"
    const line = "\n\nOpened for this task: skills/a/SKILL.md, b.md";
    expect(await read(alone + line)).toEqual(await read(alone));
    expect(await read("```json\n" + alone + "\n```" + line))
      .toEqual(await read(alone));
  });
  test("a quoted form is unread", async () => {
    const unread = await read("I could not see the piece.");
    expect(await read(QUOTED + alone)).toEqual(unread);
    expect(await read(`${QUOTED}${alone}\nOpened for this task: a.md`))
      .toEqual(unread);
  });
});

test("the council asks for the object alone, and reads that form", () => {
  expect(COUNCIL_PREFACE).toContain("the JSON object itself");
  expect(COUNCIL_PREFACE).toContain("nothing else: no line before or after");
  expect(COUNCIL_PREFACE).not.toContain("Then the files you opened");
  const votes: [object, (t: string) => unknown][] = [
    [{ verdicts: [{ label: "R1", backs: true, why: "good" }] },
      (t) => readVerdicts(t, ["R1"])],
    [{ backs: ["D1"], comment: "c" }, readBacks],
    [{ better: "X", why: "bolder" }, (t) => readVerdict(t, false)],
    [{ same: [], why: "all differ" }, (t) => readPairs(t, 5)],
  ];
  for (const [vote, read] of votes) {
    const alone = JSON.stringify(vote);
    expect(read(alone)).toBeTruthy();
    expect(() => read(`${alone}\nOpened: a.md`)).toThrow();
  }
});
