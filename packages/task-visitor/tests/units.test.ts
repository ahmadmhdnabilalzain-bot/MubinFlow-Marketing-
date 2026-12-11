import { describe, expect, it } from "vitest";
import { describe as words, pick } from "../src/observe";
import { defaultLine, summarise } from "../src/panel";
import { table } from "../src/report";
import { ActionSchema, type Control, type VisitorResult }
  from "../src/types";

const c = (index: number, role: string, name: string): Control =>
  ({ index, role, name, value: "", disabled: false });
const cs = [c(0, "link", "Book a consultation"), c(1, "link", "Book"),
  c(2, "textbox", "Your name"), c(3, "combobox", "Preferred day"),
  c(4, "button", "Request consultation"), c(5, "link", "Contact us"),
  c(6, "link", "Contact sales")];

describe("pick", () => {
  it("prefers an exact name, ignoring case and spacing", () => {
    expect(pick(cs, "  book ", false)).toEqual({ control: cs[1] });
  });
  it("takes a part of a name when only one control has it", () => {
    expect(pick(cs, "request", false)).toEqual({ control: cs[4] });
  });
  it("refuses an ambiguous or missing name, in words", () => {
    const a = pick(cs, "contact", false);
    expect("error" in a && a.error).toContain("2 controls");
    const m = pick(cs, "basket", false);
    expect("error" in m && m.error).toContain("is in view");
  });
  it("types only into fields", () => {
    expect(pick(cs, "book", true)).toHaveProperty("error");
    expect(pick(cs, "day", true)).toEqual({ control: cs[3] });
  });
});

describe("the action shape", () => {
  it("accepts the four actions and nothing else", () => {
    const ok = (x: unknown) => ActionSchema.safeParse(x).success;
    expect(ok({ do: "click", control: "Go" })).toBe(true);
    expect(ok({ do: "type", field: "Name", text: "Sara" })).toBe(true);
    expect(ok({ do: "scroll", direction: "up" })).toBe(true);
    expect(ok({ do: "give_up", reason: "lost" })).toBe(true);
    expect(ok({ do: "click" })).toBe(false);
    expect(ok({ do: "scroll", direction: "left" })).toBe(false);
    expect(ok({ do: "click", control: "Go", extra: 1 })).toBe(false);
    expect(ok({ do: "eval", code: "1" })).toBe(false);
  });
});

const v = (id: string, passed: boolean): VisitorResult => ({ id, passed,
  steps: passed ? 4 : 2, wrongTurns: passed ? 0 : 1, ms: 2000,
  ended: passed ? "goal" : "gave-up", log: [], costMicros: 0,
  ...(passed ? {} : { stall: { step: 2, url: "http://x/a",
    reason: "lost", lastAction: null } }) });

describe("the panel's verdict", () => {
  it("has a line of 4 for 5 and four fifths otherwise", () => {
    expect(defaultLine(5)).toBe(4);
    expect(defaultLine(10)).toBe(8);
    expect(defaultLine(1)).toBe(1);
  });
  it("passes on the line and not below it", () => {
    const at = (k: number) => summarise([1, 2, 3, 4, 5].map((i) =>
      v(`v${i}`, i <= k)), 4);
    expect(at(4).passed).toBe(true);
    expect(at(3).passed).toBe(false);
    expect(at(5).medianSteps).toBe(4);
    expect(at(3).stalls).toHaveLength(2);
  });
  it("prints a table naming where a visitor stalled", () => {
    const t = table(summarise([v("v1", true), v("v2", false)], 2));
    expect(t).toContain("FAILED: 1 of 2");
    expect(t).toContain("step 2, http://x/a: lost");
  });
  it("describes controls with role, name and state", () => {
    const text = words({ url: "http://x/", title: "T", text: "Hi",
      controls: [{ ...c(0, "button", "Go"), disabled: true }] });
    expect(text).toContain('[button] "Go" (disabled)');
  });
});
