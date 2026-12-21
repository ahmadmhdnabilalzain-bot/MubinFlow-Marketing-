// The WebGL2 renderer: runs a plan's passes between four buffers
// (two for the layer being built, two for the running composite) and
// presents the last composite on the canvas.
import { blendIndex } from "./blend";
import { parseColour } from "./colour";
import { getEffect, resolveParams, type Uniform } from "./effect";
import { COMPOSITE, LAYER, PRESENT, VERTEX, effectFragment }
  from "./glsl";
import { bindTex, drawFull, program, target, type Prog, type Target }
  from "./gl-util";
import { buildPlan, type Buf, type Step } from "./plan";
import { placeRect, type Rect, type Size } from "./sizing";
import { prepareSource, type Prepared } from "./sources";
import type { Sizing, StackSpec } from "./types";

export type Renderer = {
  /** Draws the stack at `timeS` seconds; returns the passes run. */
  draw: (timeS: number) => number;
  /** Gives back every buffer, program and texture; safe to repeat. */
  dispose: () => void;
};

type Slot = { src: Prepared; mask: Prepared | null };
type Op<K extends Step["op"]> = Extract<Step, { op: K }>;

const rectOf = (p: Prepared, cv: Size, s: Sizing | undefined): Rect =>
  placeRect(p.size, cv, s);

function setPlace(gl: WebGL2RenderingContext, pg: Prog, pre: string,
  p: Prepared, r: Rect, unit: number): void {
  gl.uniform4f(pg.loc(`u_${pre}rect`), r.cx, r.cy, r.w, r.h);
  gl.uniform2f(pg.loc(`u_${pre}rot`), Math.cos(r.rot), Math.sin(r.rot));
  const c = p.colour ?? [0, 0, 0, 0];
  gl.uniform4f(pg.loc(`u_${pre === "" ? "" : "m"}colour`), ...c);
  gl.uniform1i(pg.loc(`u_${pre === "" ? "" : "m"}solid`),
    p.colour ? 1 : 0);
  gl.uniform1i(pg.loc(pre === "" ? "u_src" : "u_mask"), unit);
  bindTex(gl, unit, p.tex);
}

function setUniform(gl: WebGL2RenderingContext, pg: Prog, k: string,
  v: Uniform): void {
  const l = pg.loc(`u_${k}`);
  if (typeof v === "number") gl.uniform1f(l, v);
  else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
  else gl.uniform3f(l, v[0], v[1], v[2]);
}

class StackRenderer implements Renderer {
  private cv: Size;
  private plan;
  private bufs: Partial<Record<Buf, Target>> = {};
  private layerP?: Prog; private compP?: Prog; private presentP?: Prog;
  private fxP = new Map<string, Prog>();
  private slots: Slot[] = [];
  private bg;
  private gone = false;

  /** Everything is built here, so a shader that does not compile
   * throws now (and is cleaned up), not on the first frame. */
  constructor(private gl: WebGL2RenderingContext,
    private spec: StackSpec) {
    this.cv = { w: spec.width, h: spec.height };
    this.plan = buildPlan(spec);
    this.bg = parseColour(spec.background ?? "#000000")!;
    try {
      for (const k of ["L0", "L1", "A0", "A1"] as const)
        this.bufs[k] = target(gl, this.cv.w, this.cv.h);
      this.layerP = program(gl, VERTEX, LAYER);
      this.compP = program(gl, VERTEX, COMPOSITE);
      this.presentP = program(gl, VERTEX, PRESENT);
      spec.layers.forEach((l) => {
        this.slots.push({ src: prepareSource(gl, l.source, this.cv),
          mask: l.mask ? prepareSource(gl, l.mask.source, this.cv)
            : null });
        if (l.visible !== false)
          for (const u of l.effects ?? []) this.effectProg(u.id);
      });
    } catch (e) { this.dispose(); throw e; }
  }

  draw(timeS: number): number {
    if (this.gone) return 0;
    for (const st of this.plan.steps) this.run(st, timeS);
    return this.plan.passes;
  }

  dispose(): void {
    if (this.gone) return;
    this.gone = true;
    const gl = this.gl;
    for (const b of Object.values(this.bufs)) {
      gl.deleteTexture(b.tex);
      gl.deleteFramebuffer(b.fbo);
    }
    for (const p of [this.layerP, this.compP, this.presentP,
      ...this.fxP.values()]) if (p) gl.deleteProgram(p.p);
    for (const s of this.slots) { s.src.free(); s.mask?.free(); }
    this.fxP.clear();
    this.slots = [];
  }

  private res(pg: Prog): void {
    this.gl.uniform2f(pg.loc("u_res"), this.cv.w, this.cv.h);
  }

  private out(buf: Buf | null): void {
    drawFull(this.gl, buf ? this.bufs[buf]!.fbo : null, this.cv.w,
      this.cv.h);
  }

  private run(st: Step, t: number): void {
    const gl = this.gl;
    if (st.op === "clear") {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bufs[st.write]!.fbo);
      gl.clearColor(...this.bg);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else if (st.op === "layer") this.layerPass(st, t);
    else if (st.op === "effect") this.effectPass(st, t);
    else if (st.op === "composite") this.compositePass(st);
    else this.present(st);
  }

  private layerPass(st: Op<"layer">, t: number): void {
    const gl = this.gl, pg = this.layerP!;
    const l = this.spec.layers[st.layer]!, sl = this.slots[st.layer]!;
    sl.src.refresh(t); sl.mask?.refresh(t);
    gl.useProgram(pg.p);
    this.res(pg);
    setPlace(gl, pg, "", sl.src, rectOf(sl.src, this.cv, l.sizing), 0);
    gl.uniform1i(pg.loc("u_hasMask"), l.mask ? 1 : 0);
    if (l.mask && sl.mask) {
      setPlace(gl, pg, "m", sl.mask,
        rectOf(sl.mask, this.cv, l.mask.sizing), 1);
      gl.uniform1i(pg.loc("u_luma"), l.mask.mode === "luma" ? 1 : 0);
      gl.uniform1i(pg.loc("u_invert"), l.mask.invert ? 1 : 0);
    } else {
      // unit 1 may still hold a buffer this pass writes to (a feedback
      // loop WebGL refuses even for an unused sampler)
      bindTex(gl, 1, null);
    }
    this.out(st.write);
  }

  private effectProg(id: string): Prog {
    if (!this.fxP.has(id)) this.fxP.set(id, program(this.gl, VERTEX,
      effectFragment(getEffect(id)!)));
    return this.fxP.get(id)!;
  }

  private effectPass(st: Op<"effect">, t: number): void {
    const gl = this.gl;
    const use = this.spec.layers[st.layer]!.effects![st.effect]!;
    const r = resolveParams(getEffect(use.id)!, use.params);
    if (!r.ok) throw new Error(r.reason);
    const pg = this.effectProg(use.id);
    gl.useProgram(pg.p);
    this.res(pg);
    gl.uniform1f(pg.loc("u_time"), t);
    gl.uniform1i(pg.loc("u_pass"), st.pass);
    for (const [k, v] of Object.entries(r.values))
      setUniform(gl, pg, k, v);
    gl.uniform1i(pg.loc("u_tex"), 0);
    bindTex(gl, 0, this.bufs[st.read]!.tex);
    this.out(st.write);
  }

  private compositePass(st: Op<"composite">): void {
    const gl = this.gl, pg = this.compP!;
    const l = this.spec.layers[st.layer]!;
    gl.useProgram(pg.p);
    this.res(pg);
    gl.uniform1i(pg.loc("u_mode"), blendIndex(l.blend ?? "normal"));
    gl.uniform1f(pg.loc("u_opacity"), l.opacity ?? 1);
    gl.uniform1i(pg.loc("u_base"), 0);
    gl.uniform1i(pg.loc("u_top"), 1);
    bindTex(gl, 0, this.bufs[st.read]!.tex);
    bindTex(gl, 1, this.bufs[st.top]!.tex);
    this.out(st.write);
  }

  private present(st: Op<"present">): void {
    const gl = this.gl, pg = this.presentP!;
    gl.useProgram(pg.p);
    this.res(pg);
    gl.uniform1i(pg.loc("u_tex"), 0);
    bindTex(gl, 0, this.bufs[st.read]!.tex);
    this.out(null);
  }
}

/** Builds the buffers and programs for a checked stack on `gl`. */
export function createRenderer(gl: WebGL2RenderingContext,
  spec: StackSpec): Renderer {
  return new StackRenderer(gl, spec);
}
