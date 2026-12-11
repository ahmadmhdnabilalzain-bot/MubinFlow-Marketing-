// The product hero: the bag, loaded from a GLB under a studio rig,
// lit by a lamp that follows the pointer. It uses the runtime's block
// mount, so it has the four forms: full, phone, still (reduced
// motion) and static (the poster stays). Speed: one pass, no
// shadows, no environment map, cheap materials, model loads once.
import { mountBlock, type Block, type Built, type Ctx, type Env }
  from "@payroll/marketing-site-runtime";
import { adapt, damp, type Adapt } from "./math";
import { paintKraft, paintLabel, paintShadow, type LabelText } from
  "./label";

export interface HeroOptions {
  glbUrl: string; label: LabelText; maxBytes?: number;
}
export const MODEL_BUDGET = 1_500_000;

async function load(url: string, max: number): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`model ${r.status}`);
  const buf = await r.arrayBuffer();
  if (buf.byteLength > max) throw new Error(`model over ${max} bytes`);
  return buf;
}

async function build(ctx: Ctx, o: HeroOptions): Promise<Built> {
  const { THREE, renderer, el } = ctx;
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const data = await load(o.glbUrl, o.maxBytes ?? MODEL_BUDGET);
  const gltf = await new GLTFLoader().parseAsync(data, "");
  const scene = new THREE.Scene();
  const rig = new THREE.Group();
  rig.add(gltf.scene);
  scene.add(rig);
  const doc = el.ownerDocument;
  dress(THREE, gltf.scene, doc, o.label);
  const lamp = lighting(THREE, scene);
  const shadow = floorShadow(THREE, doc);
  scene.add(shadow);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  gltf.scene.position.y = -0.8;
  return {
    draw: pointerDraw(ctx, rig, lamp, camera, scene),
    resize: (w, h) => { camera.aspect = w / h;
      camera.position.set(0, 0.1, w / h < 0.7 ? 5.4 : 4.0);
      camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); },
    dispose: () => { scene.traverse((n) => {
      const m = n as import("three").Mesh;
      m.geometry?.dispose();
      const mat = m.material as import("three").MeshStandardMaterial;
      mat?.map?.dispose(); mat?.dispose(); }); },
  };
}

type T = typeof import("three");
function dress(THREE: T, root: import("three").Object3D, doc: Document,
  label: LabelText): void {
  const kraft = new THREE.CanvasTexture(paintKraft(doc));
  kraft.wrapS = kraft.wrapT = THREE.RepeatWrapping;
  kraft.repeat.set(3, 4);
  kraft.colorSpace = THREE.SRGBColorSpace;
  const tex = new THREE.CanvasTexture(paintLabel(doc, label));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const swap = (m: import("three").Mesh, mat: import("three").Material) => {
    (m.material as import("three").Material).dispose();
    m.material = mat;
  };
  root.traverse((n) => {
    const m = n as import("three").Mesh;
    const name = (m.material as import("three").Material | undefined)?.name;
    if (name === "kraft") swap(m, new THREE.MeshLambertMaterial(
      { map: kraft, side: THREE.DoubleSide }));
    if (name === "label") swap(m, new THREE.MeshPhongMaterial(
      { map: tex, specular: 0x222222, shininess: 24 }));
    if (name === "valve") swap(m, new THREE.MeshPhongMaterial(
      { color: 0x1a120c, specular: 0x333333, shininess: 40 }));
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
// bag leans a little towards it. Scroll turns the bag as the page
// moves on. The pointer is read on the event, not on every frame.
function pointerDraw(ctx: Ctx, rig: import("three").Group,
  lamp: import("three").PointLight, camera: import("three").Camera,
  scene: import("three").Scene): (f: { t: number; dt: number }) => void {
  const { el, renderer, rtl } = ctx;
  const aim = { x: 0.35, y: 0.3 }, now = { x: 0.35, y: 0.3 };
  const dir = rtl ? -1 : 1;
  let a: Adapt = { ema: 0, ratio: renderer.getPixelRatio(), wait: 20 };
  if (ctx.form !== "still") {
    el.addEventListener("pointermove", (e) => {
      const b = el.getBoundingClientRect();
      aim.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      aim.y = 1 - ((e.clientY - b.top) / b.height) * 2;
      el.dataset.light = `${aim.x.toFixed(2)},${aim.y.toFixed(2)}`;
    }, { passive: true });
  }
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
    const turn = Math.min(1.4, (el.ownerDocument.defaultView?.scrollY ?? 0)
      * 0.0016);
    rig.rotation.y = dir * (idle + turn) + now.x * 0.32;
    rig.rotation.x = -now.y * 0.1;
    renderer.render(scene, camera);
  };
}

export function mountBagHero(el: HTMLElement, env: Env,
  o: HeroOptions): Block {
  return mountBlock(el, env, o, build, "bag-hero");
}
