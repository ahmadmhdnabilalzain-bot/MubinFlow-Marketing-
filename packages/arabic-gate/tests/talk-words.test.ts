// The gate's talks carry what the reader and the writer said; a reply
// with no words of its own is refused and asked again.
import { pointedText, pointsLine } from "../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, failing, LINES, NOW, PASS, rewrite, seat } from "./kit";

const FIXED = "سجّل الدخول إلى حسابك.";
const run = (editor: string[], writer: string[]) => {
  const d = { editor: seat("arabic-editor", "sonnet", editor),
    second: seat("second", "opus", [PASS]),
    writer: seat("writer", "sonnet", writer),
    runTools: async () => CLEAN, now: NOW };
  return marketingArabicApproved({ subject: "t", lines: LINES }, d)
    .then((r) => ({ r, d }));
};
const texts = (t: { turns?: { text: string }[] }) => t.turns!.map((x) =>
  x.text);

const HELD = '{"stands":false,"words":"It stays held."}';

describe("the Arabic gate's talk words", () => {
  it("files the writer's and the reader's own words", async () => {
    const { r } = await run([failing("a"), PASS], [rewrite("a", FIXED)]);
    expect(r.approved).toBe(true);
    const t = r.record.talks!.find((x) => x.id === "t:editor")!;
    expect(texts(t).slice(1)).toEqual(["I put that line right.",
      "I find no fault in these lines."]);
  });
  it("carries what must change, where, and to what", async () => {
    const { r } = await run([failing("a", FIXED), PASS],
      [rewrite("a", FIXED)]);
    const t = r.record.talks!.find((x) => x.id === "t:editor")!;
    expect(t.turns![0]!.text).toContain(
      `[a] the wording is wrong | Change to: ${FIXED}`);
  });
  it("asks a reader with no words again, then holds the text", async () => {
    const { r, d } = await run(["VERDICT: pass"], []);
    expect(r.approved).toBe(false);
    expect(d.editor.asked.length).toBeGreaterThan(1);
  });
  it("asks a writer with no words again, then holds the text", async () => {
    const { r, d } = await run([failing("a"), PASS], [`LINE a: ${FIXED}`]);
    expect(d.writer.asked).toHaveLength(2);
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("did not say");
  });
});

describe("a side's receipt of the ruling in the gate's talks", () => {
  const always = [failing("a"), failing("a"), failing("a"), failing("a")];
  const given = async (answer: string) => {
    const talks = marketingTalkMemory();
    const receipt = (s: ReturnType<typeof seat>) => {
      const ask = s.ask;
      s.ask = async (task) => task.includes("The ruling on the text")
        // an answer with no CONFIRMED line is a no, with its points
        ? answer.startsWith("SAID") ? `${answer}\n${pointsLine("question")}`
          : pointedText(answer)
        : ask(task);
      return s;
    };
    await marketingArabicApproved({ subject: "t", lines: LINES }, {
      editor: seat("arabic-editor", "sonnet", always),
      second: seat("second", "opus", [PASS]),
      writer: receipt(seat("writer", "sonnet", [rewrite("a", FIXED)])),
      ruler: seat("ruler", "opus", [HELD]), talks,
      runTools: async () => CLEAN, now: NOW });
    return (await talks.get("t:editor"))!;
  };
  const writers = (t: { turns?: { by: string; kind: string;
    text: string }[] }) => t.turns!.filter((x) => x.by === "copywriter"
    && !["answer", "event"].includes(x.kind));

  it("closes on a yes, in the side's words", async () => {
    const t = await given("CONFIRMED: yes\nSAID: I have it.");
    expect(writers(t).map((x) => [x.kind, x.text]))
      .toEqual([["confirm", "I have it."]]);
    // no code files an act for anyone
    expect(t.turns!.map((x) => x.text).join()).not.toContain("stays out");
  });
  for (const no of ["CONFIRMED: no\nSAID: I cannot do that.",
    "SAID: I cannot do that."]) {
    it(`closes nothing on "${no.split("\n")[0]}"`, async () => {
      const t = await given(no);
      expect(t.state).not.toBe("confirmed");
      expect(writers(t).map((x) => x.kind)).not.toContain("confirm");
      expect(writers(t).at(-1)!.text).toBe("I cannot do that.");
    });
  }
});

describe("a review with no SAID line", () => {
  const silent = async (role: "editor" | "second") => {
    const mute = seat(role, role === "editor" ? "sonnet" : "opus",
      ["VERDICT: pass"]);
    const r = await marketingArabicApproved({ subject: "t", lines: LINES }, {
      editor: role === "editor" ? mute
        : seat("arabic-editor", "sonnet", [PASS]),
      second: role === "second" ? mute : seat("second", "opus", [PASS]),
      writer: seat("writer", "sonnet", []), runTools: async () => CLEAN,
      now: NOW });
    return { r, mute };
  };
  for (const role of ["editor", "second"] as const) {
    it(`is asked twice of the ${role}, then holds the text, saying why`,
      async () => {
        const { r, mute } = await silent(role);
        expect(mute.asked).toHaveLength(2);
        expect(r.approved).toBe(false);
        expect(r.record.verdict).toBe("held");
        expect(r.record.heldBecause).toBe(
          `the ${role} passed no judgement in its own words`);
      });
  }
});
