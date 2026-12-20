// The author loop with a fake render check: the retry on a refusal,
// the reasons handed to the model, and the stop after two tries.
import { describe, expect, it } from "vitest";
import { authorShader, recordedModel, type Checker,
  type Inspect, type ModelRequest } from "../src";
import { DUNES } from "../recordings/briefs";
import { REPLIES } from "../recordings/replies";

const fine: Inspect = { spread: 0.15, motion: 0.02, seam: 0.004,
  step: 0.004, ms: 20 };
const passes: Checker = async () => ({ compiled: true, inspect: fine });
const dunes = REPLIES["dubai-dunes-haze"]![0]!;

describe("authorShader", () => {
  it("accepts a good reply first time", async () => {
    const r = await authorShader(DUNES, recordedModel({
      [DUNES.id]: [dunes] }), { checker: passes });
    expect(r.ok).toBe(true);
    expect(r.attempts).toHaveLength(1);
    expect(r.passes[0]!.source).toContain("vec3 shade(vec2 p)");
  });
  it("hands the refusal to the model and takes the fix", async () => {
    const seen: ModelRequest[] = [];
    const model = recordedModel({ [DUNES.id]: ["```glsl\n"
      + "vec3 shade(vec2 p){return ramp(.5);}\n```", dunes] });
    const r = await authorShader(DUNES, async (q) => {
      seen.push(q); return model(q); }, { checker: passes });
    expect(r.ok).toBe(true);
    expect(r.attempts[0]!.refusals.map((x) => x.code))
      .toEqual(["control-dropped", "control-dropped"]);
    expect(seen[1]!.prompt).toContain("control-dropped: u_drift");
    expect(seen[0]!.prompt).not.toContain("was refused");
  });
  it("turns a compile failure into a refusal on the body's line", async () => {
    let n = 0;
    const checker: Checker = async (p) => ++n === 1
      ? { compiled: false, pass: 0, log: `ERROR: 0:${
        p[0]!.headerLines + 2}: 'q' : undeclared identifier` }
      : { compiled: true, inspect: fine };
    const r = await authorShader(DUNES, recordedModel({
      [DUNES.id]: [dunes, dunes] }), { checker });
    expect(r.ok).toBe(true);
    const first = r.attempts[0]!.refusals[0]!;
    expect(first.code).toBe("compile");
    expect(first.message).toContain("dunes: ERROR: line 2");
  });
  it("refuses a blank picture and stops after two tries", async () => {
    const flat: Checker = async () => ({ compiled: true,
      inspect: { ...fine, spread: 0, motion: 0 } });
    const r = await authorShader(DUNES, recordedModel({
      [DUNES.id]: [dunes, dunes] }), { checker: flat });
    expect(r.ok).toBe(false);
    expect(r.attempts).toHaveLength(2);
    expect(r.attempts[1]!.refusals.map((x) => x.code))
      .toEqual(["blank", "static"]);
    expect(r.passes).toEqual([]);
  });
  it("never calls the checker on a reply the static check refused",
    async () => {
      let calls = 0;
      const r = await authorShader(DUNES, recordedModel({
        [DUNES.id]: ["no shader here", "still none"] }), { checker:
        async () => { calls++; return { compiled: true, inspect: fine }; } });
      expect(r.ok).toBe(false);
      expect(calls).toBe(0);
    });
  it("fails loudly with no recording for a brief", async () => {
    await expect(authorShader(DUNES, recordedModel({}),
      { checker: passes })).rejects.toThrow("no recorded reply");
  });
  it("rejects a control key it cannot make a uniform of", async () => {
    const bad = { ...DUNES, controls: [{ ...DUNES.controls[0]!,
      key: "Bad Key" }] };
    await expect(authorShader(bad, recordedModel({}),
      { checker: passes })).rejects.toThrow("not usable");
  });
});
