// The parts that need no browser: the prompt, the reply parser, the
// static checks, the cost estimate, the judge and the assembler.
import { describe, expect, it } from "vitest";
import { assemble, buildPrompt, checkControls, checkCost, checkPasses,
  estimate, header, judge, logForBody, parseReply } from "../src";
import { DUNES, SHIMMER } from "../recordings/briefs";
import { REPLIES } from "../recordings/replies";

const body = (src: string) => ({ name: "t", body: src });
const GOOD = "vec3 shade(vec2 p){return ramp(.5+.1*sin(p.x))*u_i;}";

describe("prompt", () => {
  it("names the contract, the sliders and the brief", () => {
    const t = buildPrompt(DUNES);
    for (const w of ["GLSL ES 3.00", "u_drift", "u_haze", "shade",
      "12 seconds", "heat haze", "never #version"]) expect(t).toContain(w);
  });
  it("adds what was refused on a second try", () => {
    const t = buildPrompt(DUNES, [{ code: "blank", message: "flat" }]);
    expect(t).toContain("blank: flat");
  });
});

describe("parse", () => {
  it("reads two named passes in order", () => {
    const p = parseReply(REPLIES["gold-souk-shimmer"]![0]!);
    expect(p.refusal).toBeNull();
    expect(p.passes.map((x) => x.name)).toEqual(["field", "glow"]);
  });
  it("takes a bare shader as one pass", () => {
    expect(parseReply(GOOD).passes).toHaveLength(1);
  });
  it("refuses a reply with no shader", () => {
    expect(parseReply("Sure, here you go!").refusal?.code).toBe("no-code");
  });
  it("refuses more than three passes", () => {
    const four = Array(4).fill("```glsl\n" + GOOD + "\n```").join("\n");
    expect(parseReply(four).refusal?.code).toBe("too-many-passes");
  });
  it("refuses a block without vec3 shade(vec2 p)", () => {
    const r = parseReply("```glsl\nfloat f(){return 1.;}\n```");
    expect(r.refusal?.code).toBe("no-code");
  });
});

describe("static checks", () => {
  const ctl = DUNES.controls;
  const keep = "float k=u_drift+u_haze;";
  it("accepts the recorded dunes", () => {
    const p = parseReply(REPLIES["dubai-dunes-haze"]![0]!).passes;
    expect(checkPasses(p, ctl)).toEqual([]);
  });
  it("refuses a dropped control, by name", () => {
    const r = checkPasses([body(GOOD)], ctl);
    expect(r.map((x) => x.code)).toEqual(["control-dropped",
      "control-dropped"]);
    expect(r[0]!.message).toContain("u_drift");
  });
  it("does not count a control that is only in a comment", () => {
    const src = "// u_drift u_haze\n" + GOOD;
    expect(checkPasses([body(src)], ctl)).toHaveLength(2);
  });
  it.each([
    ["version", "#version 300 es\n" + GOOD],
    ["old output", GOOD.replace("return", "gl_FragColor=vec4(1);return")],
    ["own uniform", "uniform float u_z;\n" + GOOD],
    ["own main", GOOD + "\nvoid main(){}"],
    ["discard", GOOD.replace("return", "if(p.x>1.)discard;return")],
    ["sampler", "uniform sampler2D t;\n" + GOOD],
    ["unknown uniform", GOOD.replace("u_i", "u_time")],
  ])("refuses %s", (_n, src) => {
    const r = checkPasses([body(src + keep)], ctl);
    expect(r.some((x) => x.code === "forbidden")).toBe(true);
  });
  it("refuses prev() in the first pass", () => {
    const src = GOOD.replace("ramp(.5", "prev(UV)*ramp(.5");
    const r = checkPasses([body(src + keep)], ctl);
    expect(r[0]!.message).toContain("prev()");
  });
  it("refuses a body over 6000 characters", () => {
    const r = checkPasses([body(GOOD + keep + "//" + "x".repeat(6000))],
      ctl);
    expect(r.map((x) => x.code)).toContain("too-long");
  });
  it("refuses a control key the contract owns", () => {
    expect(checkControls([{ ...ctl[0]!, key: "res" }])).toContain("res");
    expect(checkControls([ctl[0]!, ctl[0]!])).toContain("drift");
    expect(checkControls(ctl)).toBeNull();
  });
});

describe("cost", () => {
  const loop = (n: number, inner: string) =>
    `vec3 shade(vec2 p){float s=0.;for(int i=0;i<${n};i++){${inner}}`
    + "return vec3(s);}";
  it("counts a loop's noise by the loop's steps", () => {
    expect(estimate(loop(8, "s+=fbm(p);"))).toBe(8 + 8 * 5);
  });
  it("multiplies nested loops", () => {
    const nested = loop(8, "for(int j=0;j<8;j++){s+=vn(p);}");
    expect(estimate(nested)).toBeGreaterThanOrEqual(64);
  });
  it("refuses heavy output before it is compiled", () => {
    const heavy = loop(32, "for(int j=0;j<32;j++){s+=fbm(p+float(j));}");
    expect(checkCost(heavy, "t")?.code).toBe("heavy-static");
  });
  it("refuses unbounded loops", () => {
    for (const src of [loop(8, "").replace("for(int i=0;i<8;i++)",
      "while(s<1.)"), loop(8, "").replace("<8", "<n"),
      loop(65, "s+=1.;")])
      expect(checkCost(src, "t")?.code).toBe("unbounded-loop");
  });
  it("lets a light shader through", () => {
    expect(checkCost(loop(4, "s+=vn(p);"), "t")).toBeNull();
  });
});

describe("judge", () => {
  const ok = { spread: 0.15, motion: 0.02, seam: 0.005, step: 0.004,
    ms: 40 };
  it("accepts a picture that moves and loops", () => {
    expect(judge(ok)).toEqual([]);
  });
  it("names each failure", () => {
    expect(judge({ ...ok, spread: 0.001 })[0]!.code).toBe("blank");
    expect(judge({ ...ok, motion: 0 })[0]!.code).toBe("static");
    expect(judge({ ...ok, seam: 0.2 })[0]!.code).toBe("no-loop");
    expect(judge({ ...ok, ms: 900 })[0]!.code).toBe("heavy-measured");
  });
});

describe("assemble", () => {
  it("builds GLSL ES 3.00 with one uniform a control", () => {
    const [d] = assemble([body(GOOD)], DUNES.controls);
    expect(d!.source.startsWith("#version 300 es")).toBe(true);
    expect(d!.source).toContain("uniform float u_drift;");
    expect(d!.source).toContain("out vec4 o;");
    expect(d!.source).not.toContain("u_prev");
  });
  it("gives later passes prev() and no earlier one", () => {
    const [a, b] = assemble([body(GOOD), body(GOOD)], SHIMMER.controls);
    expect(a!.source).not.toContain("u_prev");
    expect(b!.source).toContain("u_prev");
  });
  it("counts the header so a log points at the body", () => {
    const [d] = assemble([body(GOOD)], DUNES.controls);
    const at = d!.headerLines + 3;
    expect(logForBody(`ERROR: 0:${at}: 'x' : undeclared`, d!.headerLines))
      .toBe("ERROR: line 3: 'x' : undeclared");
    expect(header(DUNES.controls, 0).split("\n").length - 1)
      .toBe(d!.headerLines);
  });
});
