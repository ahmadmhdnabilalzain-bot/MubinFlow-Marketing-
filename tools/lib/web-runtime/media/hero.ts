// Blocks that grade or light a hero scene: post-grade and atmos-hero.
// The scene is the order's own model on a light rig that turns slowly
// (still under reduced motion); the block's chain draws it.
import { buildGradedPost, identityLut, type Lut3D } from "@rt/web-b/post";
import { mountAtmos } from "@rt/web-b/atmos";
import { mountBlock, type Builder } from "@rt/scenes/mount";
import type { Adapter } from "../core";
import { need, settle } from "./util";
import { stage } from "./stage";
import { withStage } from "./dress";

interface Fx { render: (dt: number) => void; size: (w: number, h: number) =>
  void; dispose: () => void }
type Dress = (c: any, scene: any, camera: any, r: number) =>
  Promise<Fx | null> | Fx | null;
interface Opts { url: string; dress: Dress }

/** A mild grade: a gentle S curve and a slight warmth. */
export function gradeLut(size = 33): Lut3D {
  const l = identityLut(size), d = l.data;
  const s = (v: number) => v + 0.18 * Math.sin((v - 0.5) * Math.PI) * 0.5
    + 0.0;
  for (let i = 0; i < d.length; i += 3) {
    d[i] = Math.min(1, s(d[i]!) * 1.03);
    d[i + 1] = Math.min(1, s(d[i + 1]!));
    d[i + 2] = Math.min(1, s(d[i + 2]!) * 0.97);
  }
  return { ...l, title: "mild grade" };
}

const build: Builder<Opts> = async (ctx, o) => {
  const { renderer } = ctx;
  const { st, fx } = await withStage(() => stage(ctx, o.url),
    (s) => o.dress(ctx, s.scene, s.camera, s.radius));
  const dir = ctx.rtl ? -1 : 1;
  return {
    draw: (f) => {
      st.rig.rotation.y += dir * f.dt * 0.26;
      if (fx) fx.render(f.dt); else renderer.render(st.scene, st.camera);
    },
    resize: (w, h) => { st.fit(w, h); fx?.size(w, h); },
    dispose: () => { fx?.dispose(); st.dispose(); },
  };
};

const hero = (name: string) => (host: HTMLElement, env: any, o: Opts) => {
  const kept = [...host.children];
  return settle(mountBlock(host, env, o, build, name), kept);
};

export const postGrade: Adapter = (host, p, env) => hero("post-grade")(
  host, env, { url: need(p, "model"), dress: async (c, scene, camera, r) => {
    const g = await buildGradedPost(c.renderer, scene, camera, env,
      { lut: p["lut"], dither: p["dither"], reflect: p["reflect"],
        bloom: p["bloom"], dof: p["dof"] }, p["lut"] ? { lut: gradeLut(),
        floor: { size: r * 6, y: -r } } : { floor: { size: r * 6, y: -r } });
    if (!g) return null;
    if (g.mirror) scene.add(g.mirror.mesh);
    g.setFocus(r * 4);
    return { render: (dt) => g.render(dt), size: (w, h) => g.setSize(w, h),
      dispose: g.dispose };
  } });

export const atmosHero: Adapter = (host, p, env) => hero("atmos-hero")(
  host, env, { url: need(p, "model"), dress: (c, scene, camera) => {
    const a = mountAtmos(c.renderer, scene, camera, env, { fog: p["fog"],
      rays: p["rays"], ribbons: p["ribbons"] });
    if (!a) return null;
    scene.add(a.group);
    return { render: (dt) => a.render(dt), size: (w, h) => a.setSize(w, h),
      dispose: a.dispose };
  } });
