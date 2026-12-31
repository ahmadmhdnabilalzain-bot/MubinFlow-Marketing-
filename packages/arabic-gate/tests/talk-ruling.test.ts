// The ruler's answer on a text a reader will not pass: it stands and
// goes on, or it goes back to the writer. Code files no act.
import { pointedText } from "../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkDue, marketingTalkMemory,
} from "@payroll/engine/marketing";
import { marketingArabicApproved, type MarketingApprovalDeps }
  from "../src/approve";
import {
  MarketingArabicRecord, marketingArabicRecordProblems,
} from "../src/record";
import { ArabicTalks } from "../src/talks";
import {
  CLEAN, failing, LINES, obeys, PASS, rewrite, seat,
} from "./kit";

// a record keeps its times in UTC
const NOW = () => "2026-12-25T09:00:00.000Z";

const FIXED = "سجّل الدخول إلى حسابك.";
const AS_RULED = "ادخل إلى حسابك.";
const ruled = (stands: boolean) =>
  JSON.stringify({ stands, words: stands ? "It reads well enough."
    : "Say it in plain words." });
const fails = Array.from({ length: 4 }, () => failing("a"));
function deps(stands: boolean,
  more: Pick<Partial<MarketingApprovalDeps>, "runTools"> = {}) {
  return { editor: seat("arabic-editor", "sonnet", fails),
    second: seat("second", "opus", [PASS]),
    writer: obeys(rewrite("a", FIXED), rewrite("a", AS_RULED)),
    ruler: seat("ruler", "opus", [ruled(stands)]),
    talks: marketingTalkMemory(), runTools: async () => CLEAN, now: NOW,
    ...more };
}
const run = (d: MarketingApprovalDeps) =>
  marketingArabicApproved({ subject: "t", lines: LINES }, d);

describe("a ruling that the text stands", () => {
  // a reader's fault is about Arabic words: hard, whatever it is called
  it("lifts nothing: held, naming the talk and what frees it", async () => {
    const d = deps(true);
    const r = await run(d);
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("t:editor");
    expect(r.record.heldBecause).toContain("new wording");
    expect(await d.talks.get("t:editor"))
      .toMatchObject({ state: "confirmed", stands: true });
    // nothing is paid for beyond the three rewrites' readings
    expect(d.editor.asked).toHaveLength(4);
    expect(d.second.asked).toHaveLength(0);
  });
  it("lifts no checker's finding the reader did not clear", async () => {
    const found = CLEAN.map((t, i) => i ? t : { ...t, findings: [{
      tool: t.tool, line: "a", excerpt: "x", message: "misspelt" }] });
    const r = await run(deps(true, { runTools: async () => found as never }));
    expect(r.approved).toBe(false);
  });
  it("holds a second run of the same wording and passes new wording",
    async () => {
      const first = deps(true);
      await run(first);
      const again = deps(true);
      again.talks = first.talks;
      again.editor = seat("arabic-editor", "sonnet",
        Array.from({ length: 6 }, () => failing("a")));
      expect((await run(again)).approved).toBe(false);
      const fresh = deps(true);
      fresh.talks = first.talks;
      fresh.editor = seat("arabic-editor", "sonnet", [PASS]);
      expect((await run(fresh)).approved).toBe(true);
    });
});

describe("what the creative director rules on", () => {
  it("is the brief, where the client's words stand, and the text", async () => {
    const d = deps(true);
    await run(d);
    const shown = d.ruler.asked[0]!;
    for (const part of ["The signed brief, as data:", LINES[0]!.en!,
      "The gate is handed a text", "The work, as data:", FIXED]) {
      expect(shown).toContain(part);
    }
  });
});

describe("the one return a ruling makes, over restarts", () => {
  const again = async (first: ReturnType<typeof deps>) => {
    const d = deps(false, {});
    d.talks = first.talks;
    d.editor = seat("arabic-editor", "sonnet",
      Array.from({ length: 6 }, () => failing("a")));
    return { d, r: await run(d) };
  };
  it("is not made a second time", async () => {
    const first = deps(false);
    first.editor = seat("arabic-editor", "sonnet", [...fails, failing("a")]);
    await run(first);
    expect(first.writer.asked).toHaveLength(4);
    const { d, r } = await again(first);
    expect(r.approved).toBe(false);
    expect(d.writer.asked).toHaveLength(3);
  });
  it("gives a ruling a lost run left owed to the writer, within three",
    async () => {
      const first = deps(false);
      const ask = first.writer.ask;
      let n = 0;
      // the rewrite that carries the ruling comes back as nothing
      first.writer.ask = async (task) => task.startsWith("The ruling on")
        || (n += 1) < 4 ? ask(task) : "LINE a: \n";
      await run(first);
      expect(marketingTalkDue((await first.talks.get("t:editor"))!))
        .toBe(true);
      const { d } = await again(first);
      expect(d.writer.asked).toHaveLength(3);
      expect(d.writer.asked[0]).toContain("Say it in plain words.");
      expect(marketingTalkDue((await first.talks.get("t:editor"))!))
        .toBe(false);
    });
});

describe("a ruling that the text does not stand", () => {
  it("sends it back, and files the writer's words as the act",
    async () => {
      const d = deps(false);
      d.editor = seat("arabic-editor", "sonnet", [...fails, PASS]);
      const r = await run(d);
      expect(d.writer.asked.some((t) => t.includes("Say it in plain words.")
        && t.includes("LINE"))).toBe(true);
      expect(r.approved).toBe(true);
      expect(marketingArabicRecordProblems(r.record, r.lines)).toEqual([]);
      const t = (await d.talks.get("t:editor"))!;
      expect(marketingTalkDue(t)).toBe(false);
      expect(t.turns!.at(-1)).toMatchObject({ kind: "answer",
        by: "copywriter" });
    });
  it("keeps the ruled talk when the reader refuses again", async () => {
    const d = deps(false);
    d.editor = seat("arabic-editor", "sonnet", [...fails, failing("a")]);
    const r = await run(d);
    expect(r.approved).toBe(false);
    const first = (await d.talks.get("t:editor"))!;
    expect(first.turns!.map((x) => x.kind)).toContain("ruling");
    expect(marketingTalkDue(first)).toBe(false);
    expect((await d.talks.get("t:editor:2"))?.state).toBe("confirmed");
    expect(r.record.talks!.map((t) => t.id))
      .toEqual(["t:editor", "t:editor:2"]);
    expect(MarketingArabicRecord.safeParse(r.record).error).toBeUndefined();
  });
  it("holds it, the act still owed, where the writer says nothing",
    async () => {
      const d = deps(false);
      let n = 0;
      const ask = d.writer.ask;
      d.writer.ask = async (task) => task.startsWith("The ruling on")
        || (n += 1) < 4 ? ask(task) : `LINE a: ${FIXED}`;
      const r = await run(d);
      expect(r.approved).toBe(false);
      const t = (await d.talks.get("t:editor"))!;
      expect(marketingTalkDue(t)).toBe(true);
      expect(t.turns!.map((x) => x.text).join()).not.toContain("stays out");
    });
});

describe("a \"stands\" given to the writer's question", () => {
  it("lifts nothing: the ruler is asked to take it back", async () => {
    const talks = new ArabicTalks("t", NOW, marketingTalkMemory());
    for (let n = 0; n < 4; n += 1) {
      await talks.verdict("editor", "line a is wrong", `Still wrong ${n}.`);
      await talks.answer(`I changed it ${n}.`);
    }
    const writer = seat("writer", "sonnet", []);
    let receipts = 0;
    writer.ask = async () => (receipts += 1) === 1
      ? pointedText("CONFIRMED: no\nSAID: Which line?")
      : pointedText("CONFIRMED: yes\nSAID: I have it.");
    const ruler = seat("ruler", "opus", [ruled(false), ruled(true),
      '{"takeBack": false, "words": "Change it."}']);
    const editor = seat("arabic-editor", "sonnet",
      ["CONFIRMED: yes\nSAID: I have it."]);
    editor.ask = async () =>
      pointedText("CONFIRMED: yes\nSAID: I have it.");
    // no ruling lifts: finish gives nothing back
    expect(await talks.finish({ editor, second: editor, writer, ruler }, LINES))
      .toBeUndefined();
    expect(ruler.asked).toHaveLength(3);
    expect(ruler.asked[2]).toContain("take your earlier decision back");
  });
});
