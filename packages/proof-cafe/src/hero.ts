// The product hero: the bag, read from a GLB under a studio rig, lit
// by a lamp that follows the pointer. When the page pins the story it
// is turned by scroll: front, back (the origin card), front again.
// It uses the runtime's block mount, so it has four forms: full,
// phone, still (reduced motion) and static (the poster stays).
// Speed: one pass, no shadows, no environment map, cheap materials,
// a 100 KB model read by a 60-line reader, no loader library.
import { mountBlock, type Block, type Built, type Ctx, type Env }
  from "@payroll/marketing-site-runtime";
import { setThree, THREE_KIT }
  from "@payroll/marketing-site-runtime/three-kit";
import { DoubleSide, MeshLambertMaterial, MeshPhongMaterial, PointLight,
  RepeatWrapping, SRGBColorSpace } from "three";
import { readGlb } from "./glb-read";
import { paintKraft, paintLabel, paintOrigin, paintShadow, type LabelText,
  type OriginText } from "./label";
import { adapt, damp, yawFor, type Adapt } from "./math";
import { story } from "./story-state";

export interface HeroOptions {
  glbUrl: string; label: LabelText; origin: OriginText; maxBytes?: number;
}
export const MODEL_BUDGET = 1_500_000;
type T = typeof import("three");
type Obj = import("three").Object3D;

async function load(url: string, max: number): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`model ${r.status}`);
  const buf = await r.arrayBuffer();
  if (buf.byteLength > max) throw new Error(`model over ${max} bytes`);
  return buf;
}

function material(THREE: T, name: string, doc: Document, o: HeroOptions):
  import("three").Material {
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  if (name === "kraft") {
    const k = tex(paintKraft(doc));
    k.wrapS = k.wrapT = THREE.RepeatWrapping;
    k.repeat.set(3, 4);
    return new THREE.MeshLambertMaterial({ map: k, side: THREE.DoubleSide });
  }
  if (name === "label") return phong(THREE, tex(paintLabel(doc, o.label)));
  if (name === "origin") {
    return phong(THREE, tex(paintOrigin(doc, o.origin)));
  }
  return new THREE.MeshPhongMaterial({ color: 0x1a120c,
    specular: 0x333333, shininess: 40 });
}
const phong = (THREE: T, map: import("three").Texture) =>
  new THREE.MeshPhongMaterial({ map, specular: 0x222222, shininess: 24 });

async function build(ctx: Ctx, o: HeroOptions): Promise<Built> {
  const { THREE, renderer, el } = ctx;
  const parts = readGlb(THREE, await load(o.glbUrl, o.maxBytes ??
    MODEL_BUDGET));
  const doc = el.ownerDocument;
  const bag = new THREE.Group();
  parts.forEach((p) => bag.add(new THREE.Mesh(p.geometry,
    material(THREE, p.name, doc, o))));
  bag.position.set(0, -0.8, 0);
  const scene = new THREE.Scene();
  const rig = new THREE.Group();
  rig.add(bag);
  scene.add(rig);
  const lamp = lighting(THREE, scene);
  scene.add(floorShadow(THREE, doc));
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  return {
    draw: pointerDraw(ctx, rig, lamp, camera, scene),
    resize: (w, h) => { camera.aspect = w / h;
      camera.position.set(0, 0.1, w / h < 0.7 ? 5.4 : 4.0);
      camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); },
    dispose: () => disposeAll(scene),
  };
}

function disposeAll(scene: Obj): void {
  scene.traverse((n) => {
    const m = n as import("three").Mesh;
    m.geometry?.dispose();
    const mat = m.material as import("three").MeshStandardMaterial;
    mat?.map?.dispose();
    mat?.dispose();
  });
}

function lighting(THREE: T, scene: import("three").Scene):
  import("three").PointLight {
  scene.add(new THREE.HemisphereLight(0xfff1de, 0x3a2416, 0.9));
  const rim = new THREE.DirectionalLight(0xf06a2c, 2.2);
  rim.position.set(-3, 2, -3);
  const fill = new THREE.DirectionalLight(0xbfd0ff, 0.5);
  fill.position.set(-4, 1, 3);
  const lamp = new THREE.PointLight(0xffe2bd, 22, 12, 1.4);
  lamp.position.set(1.5, 1.2, 3);
  scene.add(rim, fill, lamp);
  return lamp;
}

function floorShadow(THREE: T, doc: Document): import("three").Mesh {
  const tex = new THREE.CanvasTexture(paintShadow(doc));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true,
      depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.79;
  return m;
}

// Pointer to light and tilt. The lamp sits where the pointer is; the
// bag leans a little towards it. The pointer is read on the event.
function trackPointer(el: HTMLElement, aim: { x: number; y: number }):
  void {
  const rest = { ...aim };
  const calm = el.ownerDocument.defaultView
    ?.matchMedia("(prefers-reduced-motion: reduce)");
  // asked for while the page is open: the lamp goes back to rest
  calm?.addEventListener("change", () => {
    if (calm.matches) Object.assign(aim, rest);
  });
  el.addEventListener("pointermove", (e) => {
    if (calm?.matches) return;
    const b = el.getBoundingClientRect();
    aim.x = ((e.clientX - b.left) / b.width) * 2 - 1;
    aim.y = 1 - ((e.clientY - b.top) / b.height) * 2;
    el.dataset.light = `${aim.x.toFixed(2)},${aim.y.toFixed(2)}`;
  }, { passive: true });
}

function pointerDraw(ctx: Ctx, rig: import("three").Group,
  lamp: import("three").PointLight, camera: import("three").Camera,
  scene: import("three").Scene): (f: { t: number; dt: number }) => void {
  const { el, renderer, rtl } = ctx;
  const aim = { x: 0.35, y: 0.3 }, now = { x: 0.35, y: 0.3 };
  const dir = rtl ? -1 : 1;
  let a: Adapt = { ema: 0, ratio: renderer.getPixelRatio(), wait: 20 };
  if (ctx.form !== "still") trackPointer(el, aim);
  const win = el.ownerDocument.defaultView;
  return (f) => {
    if (f.dt > 0) {
      const n = adapt(a, f.dt * 1000);
      if (n.ratio !== a.ratio) {
        renderer.setPixelRatio(n.ratio);
        el.dataset.ratio = n.ratio.toFixed(2);
      }
      a = n;
    }
    const k = 1 - Math.exp(-6 * f.dt);
    now.x = damp(now.x, aim.x, k); now.y = damp(now.y, aim.y, k);
    lamp.position.set(now.x * 3.6, now.y * 2.2 + 0.6, 2.6);
    const idle = Math.sin(f.t * 0.6) * 0.1;
    const turn = story.pinned ? yawFor(story.p) :
      Math.min(1.4, (win?.scrollY ?? 0) * 0.0016);
    rig.rotation.y = dir * (story.pinned ? turn + idle * 0.4 : idle + turn) +
      now.x * 0.32;
    rig.rotation.x = -now.y * 0.1;
    renderer.render(scene, camera);
  };
}

// The bag is this page's own scene: what it draws with beyond the
// shared kit is named here, so no other page's script carries it.
setThree({ ...THREE_KIT, DoubleSide, MeshLambertMaterial,
  MeshPhongMaterial, PointLight, RepeatWrapping, SRGBColorSpace });

export function mountBagHero(el: HTMLElement, env: Env,
  o: HeroOptions): Block {
  return mountBlock(el, env, o, build, "bag-hero");
}
