// A stable-fluids solver on half-float render targets, run through
// three.js. It owns the targets and the passes; the caller owns the
// renderer and decides when to call `step`.
import {
  DataUtils, HalfFloatType, LinearFilter, Mesh, NearestFilter,
  OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial,
  Vector2, Vector3, WebGLRenderTarget, type Texture, type WebGLRenderer,
} from "three";
import {
  ADVECT, DIVERGENCE, DISPLAY, PRESSURE, PROJECT, SPLAT, VERT,
  type StepName,
} from "./glsl";

export interface SolverOptions {
  sim: number;        // velocity grid, cells on the short side
  dye: number;        // ink grid, cells on the short side
  iterations: number; // Jacobi sweeps per frame
  aspect: number;     // width / height of the stage
  fade?: number;      // ink fade per second
  drag?: number;      // velocity fade per second
}
type Pair = { read: WebGLRenderTarget; write: WebGLRenderTarget;
  swap: () => void };
export interface Solver {
  readonly stepsRun: StepName[];
  dyeTexture: () => Texture;
  splat: (x: number, y: number, dx: number, dy: number, ink: number) => void;
  step: (dt: number) => void;
  display: (to: WebGLRenderTarget | null, ink: number[], base: number[],
    gain: number) => void;
  divergence: () => number;   // largest |divergence|, read back
  dyeMass: () => { sum: number; x: number };  // ink total, centre x (0-1)
  dispose: () => void;
}

const size = (n: number, aspect: number) => aspect >= 1 ?
  [Math.round(n * aspect), n] as const : [n, Math.round(n / aspect)] as const;

function target(w: number, h: number, linear: boolean): WebGLRenderTarget {
  const f = linear ? LinearFilter : NearestFilter;
  return new WebGLRenderTarget(w, h, { type: HalfFloatType,
    format: RGBAFormat, minFilter: f, magFilter: f, depthBuffer: false });
}
function pair(w: number, h: number, linear: boolean): Pair {
  const p = { read: target(w, h, linear), write: target(w, h, linear),
    swap() { [p.read, p.write] = [p.write, p.read]; } };
  return p;
}
const mat = (frag: string, uniforms: Record<string, { value: unknown }>) =>
  new ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms,
    depthTest: false, depthWrite: false });
const u = <T>(value: T) => ({ value });

export function createSolver(renderer: WebGLRenderer, o: SolverOptions):
  Solver {
  const [sw, sh] = size(o.sim, o.aspect), [dw, dh] = size(o.dye, o.aspect);
  const vel = pair(sw, sh, true), pre = pair(sw, sh, false);
  const div = target(sw, sh, false), dye = pair(dw, dh, true);
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(new PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const simTexel = new Vector2(1 / sw, 1 / sh);
  const dyeTexel = new Vector2(1 / dw, 1 / dh);
  const m = {
    advect: mat(ADVECT, { uVelocity: u(null), uSource: u(null),
      uTexel: u(simTexel), uDt: u(0), uFade: u(0) }),
    splat: mat(SPLAT, { uBase: u(null), uPoint: u(new Vector2()),
      uValue: u(new Vector3()), uAspect: u(o.aspect), uRadius: u(0.0012) }),
    div: mat(DIVERGENCE, { uVelocity: u(null), uTexel: u(simTexel) }),
    pre: mat(PRESSURE, { uPressure: u(null), uDivergence: u(null),
      uTexel: u(simTexel) }),
    proj: mat(PROJECT, { uPressure: u(null), uVelocity: u(null),
      uTexel: u(simTexel) }),
    show: mat(DISPLAY, { uDye: u(null), uInk: u(new Vector3()),
      uBase: u(new Vector3()), uGain: u(1) }),
  };
  const run = (mt: ShaderMaterial, to: WebGLRenderTarget | null) => {
    quad.material = mt;
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(to);
    renderer.render(quad, cam);
    renderer.setRenderTarget(was);
  };
  const log: StepName[] = [];
  const mark = (s: StepName) => {
    log.push(s);
    if (log.length > 64) log.shift();
  };
  const advect = (p: Pair, texel: Vector2, dt: number, fade: number) => {
    m.advect.uniforms["uVelocity"]!.value = vel.read.texture;
    m.advect.uniforms["uSource"]!.value = p.read.texture;
    m.advect.uniforms["uTexel"]!.value = texel;
    m.advect.uniforms["uDt"]!.value = dt;
    m.advect.uniforms["uFade"]!.value = fade;
    run(m.advect, p.write); p.swap();
  };
  const add = (p: Pair, x: number, y: number, v: Vector3) => {
    m.splat.uniforms["uBase"]!.value = p.read.texture;
    (m.splat.uniforms["uPoint"]!.value as Vector2).set(x, y);
    (m.splat.uniforms["uValue"]!.value as Vector3).copy(v);
    run(m.splat, p.write); p.swap();
  };
  const project = () => {
    mark("divergence");
    m.div.uniforms["uVelocity"]!.value = vel.read.texture;
    run(m.div, div);
    mark("pressure");
    m.pre.uniforms["uDivergence"]!.value = div.texture;
    for (let i = 0; i < o.iterations; i++) {
      m.pre.uniforms["uPressure"]!.value = pre.read.texture;
      run(m.pre, pre.write); pre.swap();
    }
    mark("project");
    m.proj.uniforms["uPressure"]!.value = pre.read.texture;
    m.proj.uniforms["uVelocity"]!.value = vel.read.texture;
    run(m.proj, vel.write); vel.swap();
  };
  const read = (t: WebGLRenderTarget) => {
    const buf = new Uint16Array(t.width * t.height * 4);
    renderer.readRenderTargetPixels(t, 0, 0, t.width, t.height, buf);
    return { buf, w: t.width, h: t.height };
  };
  return {
    stepsRun: log,
    dyeTexture: () => dye.read.texture,
    splat(x, y, dx, dy, ink) {
      mark("splat");
      add(vel, x, y, new Vector3(dx, dy, 0));
      add(dye, x, y, new Vector3(ink, ink, ink));
    },
    step(dt) {
      mark("advect-velocity");
      advect(vel, simTexel, dt, o.drag ?? 0.6);
      project();
      mark("advect-dye");
      advect(dye, dyeTexel, dt, o.fade ?? 0.4);
    },
    display(to, ink, base, gain) {
      m.show.uniforms["uDye"]!.value = dye.read.texture;
      (m.show.uniforms["uInk"]!.value as Vector3).fromArray(ink);
      (m.show.uniforms["uBase"]!.value as Vector3).fromArray(base);
      m.show.uniforms["uGain"]!.value = gain;
      run(m.show, to);
    },
    divergence() {
      m.div.uniforms["uVelocity"]!.value = vel.read.texture;
      run(m.div, div);
      const { buf } = read(div);
      let worst = 0;
      for (let i = 0; i < buf.length; i += 4)
        worst = Math.max(worst, Math.abs(DataUtils.fromHalfFloat(buf[i]!)));
      return worst;
    },
    dyeMass() {
      const { buf, w, h } = read(dye.read);
      let sum = 0, sx = 0;
      for (let i = 0; i < w * h; i++) {
        const v = DataUtils.fromHalfFloat(buf[i * 4]!);
        sum += v; sx += v * ((i % w) + 0.5) / w;
      }
      return { sum, x: sum > 0 ? sx / sum : 0.5 };
    },
    dispose() {
      for (const t of [vel.read, vel.write, pre.read, pre.write, div,
        dye.read, dye.write]) t.dispose();
      Object.values(m).forEach((x) => x.dispose());
      quad.geometry.dispose();
    },
  };
}
