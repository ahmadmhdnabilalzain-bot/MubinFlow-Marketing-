// The gate's talks are kept where the caller says, so a run that stops
// is taken up: the talk goes on, and a ruling is never paid twice.
import { pointedText } from "../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkDue, marketingTalkMemory,
} from "@payroll/engine/marketing";
import { marketingArabicApproved, type MarketingApprovalDeps }
  from "../src/approve";
import {
  CLEAN, failing, LINES, NOW, obeys, PASS, rewrite, seat,
} from "./kit";

const FIXED = "سجّل الدخول إلى حسابك.";

function deps(editor: string[], more: Partial<MarketingApprovalDeps> = {}) {
  return { editor: seat("arabic-editor", "sonnet", editor),
    second: seat("second", "opus", [PASS]),
    writer: seat("writer", "sonnet", [rewrite("a", FIXED)]),
    runTools: async () => CLEAN, now: NOW, ...more };
}
const run = (d: MarketingApprovalDeps) =>
  marketingArabicApproved({ subject: "t", lines: LINES }, d);

const HELD = '{"stands":false,"words":"It stays held."}';

describe("the Arabic gate's talks across a stopped run", () => {
  it("confirms the talk a stopped run left open", async () => {
    const talks = marketingTalkMemory();
    let n = 0;
    await expect(run(deps([failing("a")], { talks, runTools: async () => {
      if (n++ > 0) throw new Error("the run stopped");
      return CLEAN;
    } }))).rejects.toThrow("stopped");
    const r = await run(deps([PASS], { talks }));
    expect(r.approved).toBe(true);
    const t = r.record.talks!.find((x) => x.id === "t:editor")!;
    expect(t.turns!.map((x) => x.kind))
      .toEqual(["ask", "answer", "confirm"]);
  });
  it("finishes a ruled talk without a second ruling", async () => {
    const talks = marketingTalkMemory();
    const ruler = seat("ruler", "opus", [HELD]);
    const editor = [failing("a"), failing("a"), failing("a"), failing("a")];
    const first = deps(editor, { talks, ruler });
    first.writer = seat("writer", "sonnet", [rewrite("a", FIXED)]);
    let stop = true;
    const ask = first.writer.ask;
    first.writer.ask = async (task) => {
      if (stop && task.includes("ruling")) throw new Error("stopped");
      return ask(task);
    };
    first.writer.pauseMs = 0;
    await expect(run(first)).rejects.toThrow("stopped");
    stop = false;
    await run(deps([PASS], { talks, ruler }));
    expect(ruler.asked).toHaveLength(1);
    expect((await talks.get("t:editor"))!.state).toBe("confirmed");
  });
});

describe("the writer's answer in the gate's talks", () => {
  const WORDS = "I put the line into plain words.";
  const said = `LINE a: ${FIXED}\nSAID: ${WORDS}`;

  it("is the writer's own words from its rewrite", async () => {
    const d = deps([failing("a"), PASS]);
    d.writer = seat("writer", "sonnet", [said]);
    const r = await run(d);
    expect(r.approved).toBe(true);
    const t = r.record.talks!.find((x) => x.id === "t:editor")!;
    expect(t.turns!.find((x) => x.kind === "answer")!.text).toBe(WORDS);
  });
  it("holds a rewrite that says nothing", async () => {
    const d = deps([failing("a"), PASS]);
    d.writer = seat("writer", "sonnet", [`LINE a: ${FIXED}`]);
    const r = await run(d);
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("did not say");
  });
});

describe("a no to the gate's ruling", () => {
  it("is put to the manager, who rules again on it", async () => {
    const talks = marketingTalkMemory();
    const ruler = seat("ruler", "opus", [HELD,
      '{"stands":false,"words":"Cut the line."}']);
    const d = deps(Array.from({ length: 4 }, () => failing("a")),
      { talks, ruler });
    const writer = obeys(rewrite("a", FIXED),
      rewrite("a", "ادخل إلى حسابك."));
    d.writer = writer;
    const ask = writer.ask;
    let no = true;
    d.writer.ask = async (task) => {
      if (no && task.startsWith("The ruling on the text")) {
        no = false;
        return pointedText(
          "CONFIRMED: no\nSAID: The line still reads badly.");
      }
      return ask(task);
    };
    await run(d);
    // two on the first version, one on the version sent back
    expect(ruler.asked).toHaveLength(3);
    expect(ruler.asked[1]).toContain("The line still reads badly.");
    // it went back once, in the writer's words: the first ruling is
    // acted on, and the one on the new version is owed
    expect(marketingTalkDue((await talks.get("t:editor"))!)).toBe(false);
    const t = (await talks.get("t:editor:2"))!;
    expect(t.state).toBe("confirmed");
    expect(t.stands).toBe(false);
    expect(marketingTalkDue(t)).toBe(true);
    expect(writer.asked.some((x) =>
      x.includes("creative director has ruled"))).toBe(true);
  });
});
