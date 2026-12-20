// Grade, dither and a mirror floor, composed with the bloom and depth
// of field already in `shaders/post`. One composer, one render of the
// scene: the LUT and dither are full-screen passes after the output
// pass (so they work on the picture the screen will show), and the
// mirror is one extra small draw into its own target, only when a
// floor is asked for.
import type { Camera, Scene, WebGLRenderer } from "three";
import { Vector2 } from "three";
import type { Env } from "../../capabilities";
import { planPost, type PostPlan } from "../../shaders/post";
import { tierFor } from "../../shaders/fallback";
import { pixelRatioCap } from "../../capabilities";
import {
  DITHER_FRAG, bayer, blueNoise, ditherTexture, type DitherTable,
} from "./dither";
import { LUT_FRAG, LUT_VERT, capLut, lutTexture, type Lut3D } from "./lut";
import { createMirror, type Mirror, type MirrorOptions } from "./reflect";

export * from "./lut";
export * from "./dither";
export * from "./reflect";

export type DitherKind = "blue" | "ordered";
export interface GradeWant {
  lut?: boolean;
  dither?: boolean | DitherKind;
  reflect?: boolean;
  bloom?: PostPlan["bloom"] | boolean;
  dof?: PostPlan["dof"] | boolean;
}
export interface GradePlan {
  tier: PostPlan["tier"];
  lutSize: number | null;
  dither: DitherKind | null;
  reflect: { scale: number; blur: number } | null;
  post: PostPlan | null;
  still: boolean;
  pixelRatio: number;
}

// What runs where. A phone gets a 17-node table, the ordered dither
// (one texture read of a tiny matrix), a smaller mirror with a single
// tap, and no depth of field. No WebGL or a data saver gives no plan,
// so the page keeps its still picture.
export function planGrade(env: Env, want: GradeWant): GradePlan | null {
  if (!env.webgl || env.saveData) return null;
  if (!want.lut && !want.dither && !want.reflect && !want.bloom &&
    !want.dof) return null;
  const phone = tierFor(env) === "phone";
  const post = want.bloom || want.dof ?
    planPost(env, { bloom: want.bloom ?? false, dof: want.dof ?? false }) :
    null;
  const kind: DitherKind = want.dither === "ordered" || phone ? "ordered" :
    "blue";
  return {
    tier: phone ? "phone" : "full",
    lutSize: want.lut ? (phone ? 17 : 33) : null,
    dither: want.dither ? kind : null,
    reflect: want.reflect ? (phone ? { scale: 0.35, blur: 0 } :
      { scale: 0.5, blur: 1 }) : null,
    post, still: env.reducedMotion, pixelRatio: pixelRatioCap(env),
  };
}

export interface GradeAssets {
  lut?: Lut3D;
  // The mirror floor's size, height and look. The caller adds
  // `post.mirror.mesh` to the scene.
  floor?: Pick<MirrorOptions, "size" | "y" | "strength" | "base">;
}
export type PassName = "lut" | "dither" | "reflect";
export interface GradedPost {
  plan: GradePlan;
  mirror: Mirror | null;
  render: (dt?: number) => void;
  setSize: (w: number, h: number) => void;
  setFocus: (distance: number) => void;
  enable: (pass: PassName, on: boolean) => void;
  dispose: () => void;
}

type Composer = InstanceType<typeof import(
  "three/addons/postprocessing/EffectComposer.js").EffectComposer>;
type Toggle = { enabled: boolean };
type Leaky = { dispose?: () => void;
  materialHighPassFilter?: { dispose: () => void } };
type Focus = { uniforms: Record<string, { value: number }> };

const table = (kind: DitherKind): DitherTable =>
  kind === "blue" ? blueNoise(64, 1) : bayer(8);

async function addDofAndBloom(composer: Composer, renderer: WebGLRenderer,
  scene: Scene, camera: Camera, post: PostPlan | null): Promise<Focus | null> {
  let focus: Focus | null = null;
  if (post?.dof) {
    const { BokehPass } =
      await import("three/addons/postprocessing/BokehPass.js");
    const p = new BokehPass(scene, camera, post.dof);
    composer.addPass(p);
    focus = p as unknown as Focus;
  }
  if (post?.bloom) {
    const { UnrealBloomPass } =
      await import("three/addons/postprocessing/UnrealBloomPass.js");
    const size = renderer.getSize(new Vector2())
      .multiplyScalar(post.bloomScale);
    composer.addPass(new UnrealBloomPass(size, post.bloom.strength,
      post.bloom.radius, post.bloom.threshold));
  }
  return focus;
}

async function addGrade(composer: Composer, plan: GradePlan, lut?: Lut3D) {
  const { ShaderPass } =
    await import("three/addons/postprocessing/ShaderPass.js");
  const passes: Partial<Record<PassName, Toggle>> = {};
  // A pass clones the textures it is given, so free both the original
  // and the copy the pass uploads.
  const owned: Array<{ dispose: () => void }> = [];
  if (plan.lutSize && lut) {
    const l = capLut(lut, plan.lutSize), tex = lutTexture(l);
    const pass = new ShaderPass({ uniforms: { tDiffuse: { value: null },
      tLut: { value: tex }, uSize: { value: l.size }, uAmount: { value: 1 },
      uMin: { value: l.min }, uMax: { value: l.max } },
    vertexShader: LUT_VERT, fragmentShader: LUT_FRAG });
    composer.addPass(pass); passes.lut = pass;
    owned.push(tex, pass.uniforms["tLut"]!.value);
  }
  if (plan.dither) {
    const t = table(plan.dither), tex = ditherTexture(t);
    const pass = new ShaderPass({ uniforms: { tDiffuse: { value: null },
      tDither: { value: tex }, uTable: { value: t.size },
      uLevels: { value: 255 }, uAmount: { value: 1 } },
    vertexShader: LUT_VERT, fragmentShader: DITHER_FRAG });
    composer.addPass(pass); passes.dither = pass;
    owned.push(tex, pass.uniforms["tDither"]!.value);
  }
  return { passes, owned };
}

export async function buildGradedPost(renderer: WebGLRenderer, scene: Scene,
  camera: Camera, env: Env, want: GradeWant, assets: GradeAssets = {}):
  Promise<GradedPost | null> {
  const plan = planGrade(env, want);
  if (!plan) return null;
  const [{ EffectComposer }, { RenderPass }, { OutputPass }] =
    await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ]);
  renderer.setPixelRatio(plan.pixelRatio);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const focus = await addDofAndBloom(composer, renderer, scene, camera,
    plan.post);
  composer.addPass(new OutputPass());
  const { passes, owned } = await addGrade(composer, plan, assets.lut);
  const mirror = plan.reflect ? createMirror({ ...plan.reflect,
    ...assets.floor }) : null;
  const px = renderer.getSize(new Vector2());
  mirror?.setSize(px.x, px.y);
  let mirrorOn = true, gone = false;
  const strength = assets.floor?.strength ?? 0.7;
  return {
    plan, mirror,
    render(dt) {
      if (mirror && mirrorOn) mirror.update(renderer, scene, camera);
      composer.render(dt);
    },
    setSize(w, h) { composer.setSize(w, h); mirror?.setSize(w, h); },
    setFocus(d) { if (focus) focus.uniforms["focus"]!.value = d; },
    enable(pass, on) {
      if (pass === "reflect") {
        mirrorOn = on; mirror?.setStrength(on ? strength : 0);
      } else if (passes[pass]) passes[pass]!.enabled = on;
    },
    dispose() {
      if (gone) return;
      gone = true;
      // the composer frees its own targets, not the passes added to it
      for (const p of composer.passes as Leaky[]) {
        p.dispose?.();
        p.materialHighPassFilter?.dispose(); // bloom forgets this one
      }
      composer.dispose(); mirror?.dispose();
      owned.forEach((t) => t.dispose());
    },
  };
}
