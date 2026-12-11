// Depth of field and bloom for a Three.js scene, built from the
// post-processing passes that ship with Three.js itself (MIT). The
// pmndrs `postprocessing` package was checked and is not used: its
// licence is Zlib, outside the MIT, ISC, BSD and Apache-2.0 list.
import type { Camera, Scene, WebGLRenderer } from "three";
import { pixelRatioCap, type Env } from "../capabilities";
import { tierFor } from "./fallback";
import type { ShaderTier } from "./types";

export interface Bloom { strength: number; radius: number; threshold: number }
export interface Dof { focus: number; aperture: number; maxblur: number }
export interface PostWant { bloom?: Partial<Bloom> | boolean;
  dof?: Partial<Dof> | boolean }
export interface PostPlan {
  tier: ShaderTier;
  bloom: Bloom | null;
  dof: Dof | null;
  // Fraction of the canvas the bloom works at.
  bloomScale: number;
  // True when nothing should animate: render on demand only.
  still: boolean;
  pixelRatio: number;
}

const BLOOM: Bloom = { strength: 0.8, radius: 0.5, threshold: 0.85 };
const DOF: Dof = { focus: 6, aperture: 0.00025, maxblur: 0.01 };

const merge = <T extends object>(base: T, w: Partial<T> | boolean | undefined):
  T | null => w ? { ...base, ...(w === true ? {} : w) } : null;

// What to run. A phone keeps the bloom at half size and drops depth of
// field, the dearest pass. No WebGL or data saver gives no plan at all,
// so the caller keeps its still picture.
export function planPost(env: Env, want: PostWant): PostPlan | null {
  if (!env.webgl || env.saveData) return null;
  const tier = tierFor(env);
  const bloom = merge(BLOOM, want.bloom);
  const dof = tier === "phone" ? null : merge(DOF, want.dof);
  return {
    tier, dof, still: env.reducedMotion,
    bloom: bloom && tier === "phone" ?
      { ...bloom, strength: bloom.strength * 0.7 } : bloom,
    bloomScale: tier === "phone" ? 0.5 : 1,
    pixelRatio: pixelRatioCap(env),
  };
}

export interface Post {
  plan: PostPlan;
  render: (dt?: number) => void;
  setSize: (w: number, h: number) => void;
  setFocus: (distance: number) => void;
  dispose: () => void;
}

export async function buildPost(renderer: WebGLRenderer, scene: Scene,
  camera: Camera, env: Env, want: PostWant): Promise<Post | null> {
  const plan = planPost(env, want);
  if (!plan || (!plan.bloom && !plan.dof)) return null;
  const [{ EffectComposer }, { RenderPass }, { OutputPass }, three] =
    await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
      import("three"),
    ]);
  renderer.setPixelRatio(plan.pixelRatio);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const dofPass = plan.dof ? await addDof(composer, scene, camera, plan.dof)
    : null;
  if (plan.bloom) {
    const { UnrealBloomPass } =
      await import("three/addons/postprocessing/UnrealBloomPass.js");
    const size = renderer.getSize(new three.Vector2());
    composer.addPass(new UnrealBloomPass(size.multiplyScalar(plan.bloomScale),
      plan.bloom.strength, plan.bloom.radius, plan.bloom.threshold));
  }
  composer.addPass(new OutputPass());
  return {
    plan,
    render: (dt) => composer.render(dt),
    setSize: (w, h) => composer.setSize(w, h),
    setFocus: (d) => { if (dofPass) dofPass.uniforms["focus"]!.value = d; },
    dispose: () => composer.dispose(),
  };
}

type Composer = InstanceType<typeof import(
  "three/addons/postprocessing/EffectComposer.js").EffectComposer>;

async function addDof(composer: Composer, scene: Scene, camera: Camera,
  dof: Dof) {
  const { BokehPass } =
    await import("three/addons/postprocessing/BokehPass.js");
  const pass = new BokehPass(scene, camera, dof);
  composer.addPass(pass);
  return pass as unknown as { uniforms: Record<string, { value: number }> };
}
