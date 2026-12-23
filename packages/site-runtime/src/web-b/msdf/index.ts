// Mount text drawn from a distance atlas into a three scene. The house
// shape: a plan from the device, a `form` of full, phone or still, a
// handle with `dispose`. A still means no mesh: the caller keeps the
// real DOM text, which is also what a reader and a search engine see.
import {
  BufferAttribute, BufferGeometry, Color, InstancedBufferGeometry,
  InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, Vector2,
  NoColorSpace, ShaderMaterial, Texture, LinearFilter,
  type Object3D,
} from "three";
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import { MSDF_FRAG, MSDF_VERT } from "./shader";
import {
  STRIDE, layoutText, writeInstances, type AtlasJson, type Dir,
  type Layout, type Align, type Shaper,
} from "./text";

export * from "./text";
export * from "./shader";

export type MsdfForm = "full" | "phone" | "still";
export interface MsdfPlan { form: MsdfForm; maxGlyphs: number }

/** What a device gets. No GL, a data saver or reduced motion: a still. */
export function planMsdf(env: Env): MsdfPlan {
  if (!env.webgl || env.saveData || env.reducedMotion)
    return { form: "still", maxGlyphs: 0 };
  const phone = tierFor(env) === "phone";
  return { form: phone ? "phone" : "full", maxGlyphs: phone ? 160 : 640 };
}

export interface MsdfOptions {
  atlas: AtlasJson; texture: Texture; shaper: Shaper; env: Env;
  text: string; size: number; maxWidth?: number; dir?: Dir | "auto";
  align?: Align; colour?: string | number; maxGlyphs?: number;
  parent?: Object3D;
}
export interface MsdfSet { count: number; missing: number[];
  truncated: boolean; layout: Layout }
export interface MsdfText {
  form: MsdfForm; mesh: Mesh | null; plan: MsdfPlan;
  setText(text: string): MsdfSet | null; dispose(): void;
  /** Version of the one instance buffer; a text change bumps it. */
  bufferVersion(): number;
}

/** The atlas image must be read raw: no colour transform, no flip. */
export function prepareAtlasTexture(tex: Texture): Texture {
  tex.flipY = false; tex.colorSpace = NoColorSpace;
  tex.generateMipmaps = false; tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter; tex.needsUpdate = true;
  return tex;
}

const CORNERS = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);

function quads(cap: number): { geo: InstancedBufferGeometry;
  buf: InstancedInterleavedBuffer } {
  const geo = new InstancedBufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(12), 3));
  geo.setAttribute("corner", new BufferAttribute(CORNERS, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const buf = new InstancedInterleavedBuffer(
    new Float32Array(cap * STRIDE), STRIDE, 1);
  geo.setAttribute("iRect", new InterleavedBufferAttribute(buf, 4, 0));
  geo.setAttribute("iUv", new InterleavedBufferAttribute(buf, 4, 4));
  geo.instanceCount = 0;
  return { geo, buf };
}

export function mountMsdfText(o: MsdfOptions): MsdfText {
  const plan = planMsdf(o.env);
  if (plan.form === "still") return { form: "still", mesh: null, plan,
    setText: () => null, dispose: () => undefined, bufferVersion: () => 0 };
  const cap = o.maxGlyphs ?? plan.maxGlyphs;
  const { geo, buf } = quads(cap);
  const mat = new ShaderMaterial({
    vertexShader: MSDF_VERT, fragmentShader: MSDF_FRAG, transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: o.texture },
      uAtlas: { value: new Vector2(o.atlas.width, o.atlas.height) },
      uRange: { value: o.atlas.range },
      uColour: { value: new Color(o.colour ?? "#ffffff") },
      uOpacity: { value: 1 } },
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  o.parent?.add(mesh);
  const setText = (text: string): MsdfSet => {
    const layout = layoutText(o.shaper, text, { size: o.size,
      ...(o.maxWidth !== undefined ? { maxWidth: o.maxWidth } : {}),
      ...(o.dir ? { dir: o.dir } : {}), ...(o.align ? { align: o.align } :
        {}) });
    const w = writeInstances(layout, o.atlas, o.size,
      buf.array as Float32Array);
    geo.instanceCount = w.count;
    buf.needsUpdate = true;
    return { ...w, layout };
  };
  setText(o.text);
  return { form: plan.form, mesh, plan, setText,
    bufferVersion: () => buf.version,
    dispose() { o.parent?.remove(mesh); geo.dispose(); mat.dispose(); } };
}
