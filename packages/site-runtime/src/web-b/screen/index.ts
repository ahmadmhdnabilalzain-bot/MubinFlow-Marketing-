// A video or a canvas on the screen of a 3D model. The model is a GLB
// with a mesh named for its screen; that mesh's material is swapped
// for a flat, untoned one that carries the picture. The video is
// muted, loops, plays only while the block is seen, and any failure
// puts the poster on the glass. The poster is always the floor.
import type { Mesh, Texture } from "three";
import type { Env } from "../../capabilities";
import { fitDistance, withinBudget } from "../../scenes/math";
import { mountBlock, type Block, type Builder } from "../../scenes/mount";
import { BUDGET, disposeTree, sizeOf } from "../../scenes/turntable";
import {
  SOURCE_SPACE, configureVideo, createPlayback, findScreen, planScreen,
  visibleNow, type Playback, type SourceKind, type Tree,
} from "./texture";

export * from "./texture";

export interface ScreenOptions {
  glbUrl: string; screen: string;
  video?: string; videoPhone?: string; poster?: string;
  canvas?: HTMLCanvasElement;
  sway?: number; // radians the phone turns either way, default 0
  maxBytes?: number; dracoPath?: string;
}
export interface ScreenState {
  source: SourceKind; why: string; playback: Playback | null;
  texture: Texture | null;
}
export interface ScreenBlock extends Block {
  source: () => SourceKind; why: () => string;
  playing: () => boolean; texture: () => Texture | null;
}
type Opts = ScreenOptions & { state: ScreenState };

const HIDE = "position:absolute;inline-size:1px;block-size:1px;" +
  "opacity:0;pointer-events:none";

async function loadModel(ctx: Ctx, o: Opts) {
  const max = o.maxBytes ?? (ctx.form === "phone" ? BUDGET.phone :
    BUDGET.full);
  if (!withinBudget(await sizeOf(o.glbUrl), max)) {
    throw new Error(`model over ${max} bytes`);
  }
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const loader = new GLTFLoader();
  if (o.dracoPath) {
    const { DRACOLoader } = await import(
      "three/examples/jsm/loaders/DRACOLoader.js");
    loader.setDRACOLoader(new DRACOLoader().setDecoderPath(o.dracoPath));
  }
  return loader.loadAsync(o.glbUrl);
}

export const build: Builder<Opts> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const gltf = await loadModel(ctx, o);
  const mesh = findScreen(gltf.scene as unknown as Tree, o.screen) as
    unknown as Mesh | null;
  if (!mesh) throw new Error(`no mesh named "${o.screen}"`);
  const plan = planScreen(ctx.env, { screen: o.screen,
    ...(o.video ? { video: o.video } : {}),
    ...(o.videoPhone ? { videoPhone: o.videoPhone } : {}),
    ...(o.canvas ? { canvas: true } : {}),
    ...(o.poster ? { poster: o.poster } : {}) });
  if (!plan.ok) throw new Error(plan.reason);
  const glass = await paint(ctx, o, mesh, plan.source, plan.video);
  const scene = new THREE.Scene();
  scene.add(gltf.scene, new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(2, 3, 5);
  scene.add(key);
  const sphere = new THREE.Box3().setFromObject(gltf.scene)
    .getBoundingSphere(new THREE.Sphere());
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, 0, fitDistance(sphere.radius, 35,
      camera.aspect) * 1.1);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  return {
    draw: (f) => {
      if (o.state.source === "canvas" && ctx.form !== "still") {
        o.state.texture!.needsUpdate = true;
      }
      if (o.sway) gltf.scene.rotation.y = Math.sin(f.t) * o.sway;
      renderer.render(scene, camera);
    },
    resize: fit,
    dispose: () => { glass(); disposeTree(scene); },
  };
};

type Ctx = Parameters<Builder<Opts>>[0];

// Put the first picture on the glass; return the undo.
async function paint(ctx: Ctx, o: Opts, mesh: Mesh, source: SourceKind,
  url?: string): Promise<() => void> {
  const { THREE } = ctx, st = o.state;
  const old = mesh.material;
  const show = (tex: Texture | null, kind: SourceKind) => {
    st.texture?.dispose();
    st.texture = tex; st.source = kind;
    if (tex) {
      tex.colorSpace = SOURCE_SPACE;
      tex.flipY = false; // glTF UVs start at the top left
    }
    mesh.material = new THREE.MeshBasicMaterial(tex ?
      { map: tex, toneMapped: false } : { color: 0x0b0d12 });
  };
  const poster = async (why: string) => {
    st.why = why;
    const tex = o.poster ? await new THREE.TextureLoader().loadAsync(o.poster)
      .catch(() => null) : null;
    show(tex, tex ? "poster" : "none");
  };
  let stopSee = () => undefined as void;
  let video: HTMLVideoElement | null = null;
  if (source === "video" && url) {
    video = ctx.el.ownerDocument.createElement("video");
    configureVideo(video);
    video.style.cssText = HIDE;
    video.src = url;
    ctx.el.append(video);
    show(new THREE.VideoTexture(video), "video");
    st.playback = createPlayback(video, (why) => { void poster(why); });
    stopSee = watch(ctx.el, st.playback);
  } else if (source === "canvas" && o.canvas) {
    show(new THREE.CanvasTexture(o.canvas), "canvas");
  } else await poster(source === "poster" ? "poster by choice" : "no source");
  return () => {
    stopSee(); st.playback?.dispose(); video?.remove();
    st.texture?.dispose(); (old as { dispose?: () => void }).dispose?.();
  };
}

// Play while the block is on screen and the tab is in front.
function watch(el: HTMLElement, pb: Playback): () => void {
  const doc = el.ownerDocument;
  let inView = false;
  const sync = () => pb.show(visibleNow(inView, doc.hidden));
  const io = new IntersectionObserver((es) => {
    inView = es.some((e) => e.isIntersecting);
    sync();
  });
  io.observe(el);
  doc.addEventListener("visibilitychange", sync);
  return () => { io.disconnect();
    doc.removeEventListener("visibilitychange", sync); };
}

export function mountScreen(el: HTMLElement, env: Env,
  o: ScreenOptions): ScreenBlock {
  const state: ScreenState = { source: "none", why: "", playback: null,
    texture: null };
  const block = mountBlock(el, env, { ...o, state } as Opts, build,
    "screen");
  return { ...block, source: () => state.source, why: () => state.why,
    playing: () => state.playback?.state() === "playing",
    texture: () => state.texture };
}

