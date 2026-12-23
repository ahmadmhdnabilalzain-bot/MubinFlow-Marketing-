// Painting many frames with one studio keeps one backdrop texture.
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingNormalise } from "../src/controls";
import { marketingDispose, marketingPaint, type Studio }
  from "../src/stage";

afterEach(() => vi.unstubAllGlobals());

function studio(): Studio {
  const context = { fillRect: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }) };
  vi.stubGlobal("document", { createElement: () =>
    ({ getContext: () => context }) });
  const object = new THREE.Group();
  const root = new THREE.Group();
  root.add(object);
  return { scene: new THREE.Scene(),
    renderer: { setPixelRatio: () => {}, setSize: () => {},
      setClearColor: () => {}, render: () => {} },
    built: { root, object, radius: 5 },
    camera: new THREE.PerspectiveCamera(),
    key: new THREE.DirectionalLight(), rim: new THREE.DirectionalLight(),
    floor: new THREE.Mesh(new THREE.PlaneGeometry(),
      new THREE.ShadowMaterial()),
  } as never;
}
const paint = (st: Studio, raw: Record<string, unknown> = {}) =>
  marketingPaint(st, { width: 8, height: 8,
    settings: marketingNormalise(raw) });

function watch(st: Studio): () => number {
  let freed = 0;
  (st.scene.background as THREE.Texture)
    .addEventListener("dispose", () => { freed++; });
  return () => freed;
}

describe("the backdrop texture", () => {
  it("is kept while the colours are the same", () => {
    const st = studio();
    paint(st);
    const first = st.scene.background;
    paint(st, { turn: 30 });
    expect(st.scene.background).toBe(first);
  });
  it("is freed when the colours change or it is not wanted", () => {
    const st = studio();
    paint(st);
    const one = watch(st);
    paint(st, { backdrop: "#112233" });
    expect(one()).toBe(1);
    const two = watch(st);
    paint(st, { transparent: true });
    expect(two()).toBe(1);
    expect(st.scene.background).toBeNull();
  });
});

describe("a studio that is put away", () => {
  it("frees its backdrop, surroundings, meshes and context", () => {
    const st = studio();
    paint(st);
    const freed: string[] = [];
    const env = new THREE.Texture();
    env.addEventListener("dispose", () => freed.push("env"));
    st.floor.geometry.addEventListener("dispose",
      () => freed.push("geometry"));
    (st.scene.background as THREE.Texture)
      .addEventListener("dispose", () => freed.push("backdrop"));
    st.scene.add(st.floor);
    st.env = env;
    st.composer = null;
    st.renderer.dispose = () => { freed.push("renderer"); };
    st.renderer.forceContextLoss = () => { freed.push("context"); };
    marketingDispose(st);
    expect(freed.sort()).toEqual(
      ["backdrop", "context", "env", "geometry", "renderer"]);
  });
});
