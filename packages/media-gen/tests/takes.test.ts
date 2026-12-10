import { describe, expect, it } from "vitest";
import { createTakeLog } from "../src/takes-log";
import { nextStep } from "../src/takes-ladder";
import { firstPassReport } from "../src/takes-rate";
import type { TakeIn } from "../src/takes-types";

const mk = (o: Partial<TakeIn> = {}): TakeIn => ({ shot: "s1",
  kind: "film", attempt: 1, model: "seedance_2_5", prompt: "a jar",
  promptVersion: 1, move: "first", cost: { amount: 2, unit: "credits" },
  verdict: "re-roll", ...o });
const next = (n: number, o: Partial<TakeIn> = {}): TakeIn => mk({
  attempt: n, move: "reword", change: "one word", prompt: `a jar ${n}`,
  promptVersion: n, ...o });

describe("the take log", () => {
  it("records a take and refuses a bad form", () => {
    const l = createTakeLog();
    expect(l.record(mk()).ok).toBe(true);
    expect(l.record({ shot: "s1" }).ok).toBe(false);
  });
  it("refuses a repeat of the same prompt", () => {
    const l = createTakeLog([mk()]);
    const r = l.record(next(2, { prompt: "a jar" }));
    expect(r).toMatchObject({ ok: false });
  });
  it("needs the change, the right number, and stops after keep", () => {
    const l = createTakeLog([mk()]);
    expect(l.record(next(2, { change: "" })).ok).toBe(false);
    expect(l.record(next(3)).ok).toBe(false);
    expect(l.record(next(2, { verdict: "keep" })).ok).toBe(true);
    expect(l.record(next(3)).ok).toBe(false);
  });
  it("keeps shots apart", () => {
    const l = createTakeLog([mk(), mk({ shot: "s2" })]);
    expect(l.forShot("s2")).toHaveLength(1);
    expect(l.all()).toHaveLength(2);
  });
});

describe("the stop ladder", () => {
  const run = (list: TakeIn[], b?: Parameters<typeof nextStep>[1]) =>
    nextStep(createTakeLog(list).all(), b);
  it("starts, finishes, and routes fixes", () => {
    expect(run([]).step).toBe("make-first");
    expect(run([mk({ verdict: "keep" })]).step).toBe("done");
    expect(run([mk({ verdict: "fix-in-post" })]).step)
      .toBe("finish-in-post");
    expect(run([mk({ verdict: "edit" })]).step).toBe("use-edit-lane");
  });
  it("shortens or splits after a second failure", () => {
    expect(run([mk(), next(2)]).step).toBe("shorten-or-split");
  });
  it("rewrites at once when two takes share a flaw", () => {
    const l = [mk({ flaw: "drift" }), next(2, { flaw: "drift" })];
    expect(run(l).step).toBe("rewrite-one-thing");
  });
  it("switches model once shorten was tried", () => {
    const l = [mk(), next(2, { move: "shorten" })];
    expect(run(l).step).toBe("switch-model");
  });
  it("stops and asks after three paid attempts", () => {
    const r = run([mk(), next(2), next(3)]);
    expect(r.step).toBe("stop-and-ask");
    expect("options" in r && r.options).toHaveLength(4);
  });
  it("uses a declared budget instead of three attempts", () => {
    const b = { total: 100, unit: "credits" as const };
    expect(run([mk(), next(2), next(3)], b).step).not.toBe("stop-and-ask");
    expect(run([mk({ cost: { amount: 60, unit: "credits" } })], b).step)
      .toBe("change-strategy");
    expect(run([mk({ cost: { amount: 100, unit: "credits" } })], b).step)
      .toBe("stop-and-ask");
  });
  it("simplifies after ten single-line changes", () => {
    const l = [mk({ cost: { amount: 1, unit: "credits" } })];
    for (let i = 2; i <= 11; i++) {
      l.push(next(i, { cost: { amount: 1, unit: "credits" } }));
    }
    const b = { total: 1000, unit: "credits" as const };
    expect(run(l, b).step).toBe("simplify-shot");
  });
});

describe("the first-pass report", () => {
  const assets = (pass: number, total: number) => Array.from(
    { length: total }, (_, i) => mk({ shot: `a${i}`,
      verdict: i < pass ? "keep" : "re-roll",
      flaw: i < pass ? undefined : "drift" }));
  const rep = (p: number, t: number) =>
    firstPassReport(createTakeLog(assets(p, t)).all());
  it("grades against the aim and the alarm line", () => {
    expect(rep(18, 20).status).toBe("meets-aim");
    expect(rep(17, 20).status).toBe("below-aim");
    expect(rep(15, 20).status).toBe("alarm");
    expect(rep(5, 5).status).toBe("too-few");
  });
  it("counts the first attempt only, never a test draft", () => {
    const l = createTakeLog([
      mk({ shot: "x", role: "test" }),
      mk({ shot: "x", attempt: 2, move: "reword", change: "c",
        prompt: "p2", verdict: "keep" }),
      mk({ shot: "y" }),
      mk({ shot: "y", attempt: 2, move: "reword", change: "c",
        prompt: "p3", verdict: "keep" })]);
    const r = firstPassReport(l.all());
    expect(r.assets).toBe(2);
    expect(r.passed).toBe(1);
  });
  it("splits by kind and model and names top flaws", () => {
    const r = rep(15, 20);
    expect(r.byKind.film?.assets).toBe(20);
    expect(r.byModel.seedance_2_5?.passed).toBe(15);
    expect(r.topFlaws[0]).toEqual(["drift", 5]);
  });
});
