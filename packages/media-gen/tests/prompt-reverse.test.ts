// Reverse engineering: breakdown in, model-free draft out, with what
// was not recorded named and never guessed. The lines are shaped like
// the sample files' shot lines; wording here is our own.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { completeShot, reverse } from "../src/prompt-reverse";
import { parseShotLine } from "../src/prompt-reverse-line";
import { found, readOne, readSize } from "../src/prompt-reverse-words";
import type { FilmBreakdown } from "../src/prompt-reverse-types";
import { film } from "./prompt-kit";

const LINE = "- 0.0-9.0 s: Medium Long Shot to Medium Shot; Eye-level; "
  + "Slow forward dolly push-in, unmotivated.; Waves break on stone "
  + "slabs and the spray turns to snow.; Low golden hour light with "
  + "warm rim light; held: the seated figure stays still; sound: "
  + "heavy surf easing to cold wind";

describe("reading a sample line", () => {
  it("takes range, fields, held and sound", () => {
    const s = parseShotLine(LINE)!;
    expect([s.from, s.to]).toEqual([0, 9]);
    expect(s.framing).toBe("Medium Long Shot to Medium Shot");
    expect(s.camera).toContain("push-in");
    expect(s.held).toBe("the seated figure stays still");
    expect(s.sound).toContain("surf");
  });
  it("returns nothing for a line that is not in the form", () => {
    expect(parseShotLine("a loose remark")).toBeUndefined();
    expect(parseShotLine("- 0-4 s: Close-up; Eye-level")).toBeUndefined();
  });
});

describe("reading the vocabulary", () => {
  it("takes the first size of a change of size", () => {
    expect(readSize("Medium Long Shot to Medium Shot").value)
      .toBe("medium wide");
  });
  it("takes one camera move and refuses two", () => {
    expect(readOne("move", "Slow forward dolly push-in").value)
      .toBe("push-in");
    const two = readOne("move", "push-in, then tilt up");
    expect(two.value).toBeUndefined();
    expect(two.why).toContain("push-in and tilt up");
    expect(readOne("move", "a quick whip pan").value).toBe("whip-pan");
  });
  it("does not take a one-word alias from running text", () => {
    expect(found("move", "a slide of light across the floor")).toEqual([]);
    expect(found("size", "a tight squeeze")).toEqual([]);
  });
});

describe("a breakdown back to a draft spec", () => {
  const b = (): FilmBreakdown => ({ kind: "film", shots: [
    parseShotLine(LINE)!,
    { from: 9, to: 12, framing: "Close-up", angle: "Eye-level",
      camera: "Locked off", action: "A hand closes the book",
      light: "Window light" }] });
  it("reads size, move, light and holds, and totals the time", () => {
    const r = reverse(b());
    if (!r.ok || r.kind !== "film") throw new Error("refused");
    expect(r.seconds).toBe(12);
    const d = r.drafts[0]!;
    expect(d.shot).toMatchObject({ size: "medium wide",
      angle: "eye-level", move: "push-in", speed: "slow", seconds: 9 });
    expect(d.shot.holds).toEqual(["the seated figure stays still"]);
    expect(r.drafts[1]!.shot.light).toBe("window light");
  });
  it("never guesses the subject, the cause or the end state", () => {
    const r = reverse(b());
    if (!r.ok || r.kind !== "film") throw new Error("refused");
    for (const d of r.drafts) {
      expect(d.missing).toContain("subject");
      expect(d.shot.subject).toBeUndefined();
      expect(d.advised).toEqual(["cause", "endState"]);
    }
  });
  it("names what it could not read, with where", () => {
    const x = b();
    x.shots[1]!.camera = "Slow pan then tilt up";
    const r = reverse(x);
    if (!r.ok || r.kind !== "film") throw new Error("refused");
    expect(r.unknowns.map((u) => u.where)).toContain("shots[1].move");
    expect(r.drafts[1]!.shot.move).toBeUndefined();
  });
  it("refuses an empty, overlapping or gapped timeline", () => {
    const c = (shots: FilmBreakdown["shots"]) => reverse({ kind: "film",
      shots });
    expect(c([]).ok).toBe(false);
    const s = b().shots;
    expect(c([s[0]!, { ...s[1]!, from: 8 }]).ok).toBe(false);
    expect(c([s[0]!, { ...s[1]!, from: 10 }]).ok).toBe(false);
  });
  it("builds a spec for a prompt only once the writer fills the gaps",
    () => {
      const r = reverse(b());
      if (!r.ok || r.kind !== "film") throw new Error("refused");
      const d = r.drafts[1]!;
      expect(completeShot(d, {}).ok).toBe(false);
      const done = completeShot(d, { subject: "a reader in a blue coat",
        cause: "the chapter has ended",
        endState: "the closed book on her knee" });
      if (!done.ok) throw new Error("refused");
      const p = buildPrompt(film({ seconds: 5, shots: [done.shot] }));
      expect(p.ok).toBe(true);
      if (p.ok) expect(p.prompt).toContain("because the chapter has "
        + "ended");
    });
});

describe("a picture breakdown", () => {
  it("keeps frame, light, colour and what held; asks for the rest", () => {
    const r = reverse({ kind: "picture", frame: "Very wide, low angle",
      light: "Cold dawn", colour: "Muted teal and slate",
      held: "the pillar's relief", text: "None present.",
      detail: "mist layers" });
    if (!r.ok || r.kind !== "picture") throw new Error("refused");
    expect(r.draft).toMatchObject({ framing: "Very wide, low angle",
      style: "Muted teal and slate", keep: ["the pillar's relief"] });
    expect(r.missing).toEqual(["use", "scene", "subject", "kind"]);
    expect(r.unknowns).toEqual([]);
  });
  it("flags words in the reference, which we never ask for", () => {
    const r = reverse({ kind: "picture", text: "A sign reading OPEN" });
    if (!r.ok || r.kind !== "picture") throw new Error("refused");
    expect(r.unknowns[0]!.code).toBe("text-in-reference");
  });
});
