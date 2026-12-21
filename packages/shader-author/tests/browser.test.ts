// The real thing in headless Chromium (software WebGL2): the
// recorded replies compile and render, multi-pass reads the pass
// before it, controls change the picture, and blank, still,
// non-looping and heavy output are measured and refused.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assemble, authorShader, judge, recordedModel, type Pass }
  from "../src";
import { DUNES, LATTICE, SHIMMER } from "../recordings/briefs";
import { REPLIES } from "../recordings/replies";
import { has, inspect, launch, png, recorded, type Live } from "./helpers";

const d = has ? describe : describe.skip;
let live: Live;
beforeAll(async () => { if (has) live = await launch(); }, 60_000);
afterAll(async () => { await live?.browser.close(); });

const one = (src: string): Pass[] => [{ name: "t", body: src }];
const ctlless = { id: "x", text: "x", controls: [] };

d("compile and render", () => {
  it.each([[DUNES, 0], [SHIMMER, 0], [LATTICE, 1]] as const)(
    "%o compiles, moves, is not blank and loops", async (brief, n) => {
      const r = await inspect(live.page, recorded(brief, n), brief);
      if (!r.compiled) throw new Error(r.log);
      expect(judge(r.inspect)).toEqual([]);
    }, 60_000);

  it("reports a compile error with the log", async () => {
    const bad = assemble(one("vec3 shade(vec2 p){return nope;}"), []);
    const r = await inspect(live.page, bad, ctlless);
    expect(r.compiled).toBe(false);
    if (!r.compiled) expect(r.log).toMatch(/nope/);
  });

  it("names the pass that fails to compile", async () => {
    const two = assemble([...one("vec3 shade(vec2 p){return vec3(.5);}"),
      { name: "b", body: "vec3 shade(vec2 p){return nope(UV);}" }], []);
    const r = await inspect(live.page, two, ctlless);
    expect(!r.compiled && r.pass).toBe(1);
  });
});

d("multi-pass and controls", () => {
  it("the second pass reads the first and changes the picture", async () => {
    const both = recorded(SHIMMER);
    const first = await png(live.page, [both[0]!], SHIMMER, 0.25);
    const all = await png(live.page, both, SHIMMER, 0.25);
    expect(first.length).toBeGreaterThan(200);
    expect(all.length).toBeGreaterThan(200);
    expect(all).not.toBe(first);
  });

  it("a control the shader reads changes the picture", async () => {
    const passes = recorded(DUNES);
    const calm = await png(live.page, passes, DUNES, 0.3,
      { values: { haze: 0 } });
    const hazy = await png(live.page, passes, DUNES, 0.3,
      { values: { haze: 1 } });
    expect(hazy).not.toBe(calm);
  });

  it("a frame at loop angle 0 and at 2 pi are the same picture", async () => {
    const passes = recorded(LATTICE, 1);
    expect(await png(live.page, passes, LATTICE, 1))
      .toBe(await png(live.page, passes, LATTICE, 0));
  });
});

d("refusals", () => {
  it("measures a flat colour as blank and still", async () => {
    const r = await inspect(live.page, recorded(LATTICE, 0), LATTICE);
    if (!r.compiled) throw new Error(r.log);
    expect(judge(r.inspect).map((x) => x.code)).toEqual(["blank", "static"]);
  });

  it("measures a shader that runs on a wall clock as not looping",
    async () => {
      const line = "vec3 shade(vec2 p){return ramp(.5+.5*sin(p.x*3.+u_a*"
        + "1.3+p.y))*(.6+.4*fract(u_a*.159));}";
      const r = await inspect(live.page, assemble(one(line), []), ctlless);
      if (!r.compiled) throw new Error(r.log);
      expect(judge(r.inspect).map((x) => x.code)).toContain("no-loop");
    });

  it("a heavy shader the static count cannot see draws far slower",
    async () => {
      const slow = "float slow(vec2 q){float s=0.;for(int i=0;i<40;i++)"
        + "{s+=fbm(q+float(i));}return s/40.;}\n"
        + "vec3 shade(vec2 p){float a=slow(p)+slow(p*1.3)+slow(p*1.7)"
        + "+slow(p*2.1);return ramp(a*.25+.2*sin(u_a));}";
      const light = "vec3 shade(vec2 p){return ramp(fbm(p)+.2*sin(u_a));}";
      const hv = await inspect(live.page, assemble(one(slow), []), ctlless);
      const lt = await inspect(live.page, assemble(one(light), []),
        ctlless);
      if (!hv.compiled || !lt.compiled) throw new Error("did not compile");
      expect(hv.inspect.ms).toBeGreaterThan(lt.inspect.ms * 8);
    }, 120_000);
});

d("heavy output is refused end to end", () => {
  it("a shader over the frame-time limit never gets accepted", async () => {
    const calls = Array.from({ length: 16 }, (_, k) =>
      `slow(p+vec2(${k}.3))`).join("+");
    const heavy = "```glsl\nfloat slow(vec2 q){float s=0.;"
      + "for(int i=0;i<40;i++){s+=fbm(q+float(i));}return s/40.;}\n"
      + `vec3 shade(vec2 p){return ramp((${calls})/16.+.2*sin(u_a));}`
      + "\n```";
    const r = await authorShader(ctlless, recordedModel({
      x: [heavy, heavy] }), { checker: live.check });
    expect(r.ok).toBe(false);
    expect(r.attempts[0]!.refusals.map((x) => x.code))
      .toContain("heavy-measured");
  }, 180_000);
});

d("the whole path", () => {
  it("brief to accepted passes, with the retry on a flat first reply",
    async () => {
      const r = await authorShader(LATTICE, recordedModel(REPLIES),
        { checker: live.check });
      expect(r.ok).toBe(true);
      expect(r.attempts.map((a) => a.refusals.map((x) => x.code)))
        .toEqual([["blank", "static"], []]);
      expect(r.inspect!.motion).toBeGreaterThan(0.003);
    }, 120_000);
});
