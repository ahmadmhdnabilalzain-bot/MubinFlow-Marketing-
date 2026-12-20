// Page script for the web-b post browser test. Three small stages, each
// built with the real `buildGradedPost`: a flat card (LUT maths), a
// ramp (banding) and an object over a mirror floor (reflection and
// pass composition). Numbers come back as plain objects.
import {
  Mesh, BoxGeometry, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry,
  Scene, ShaderMaterial, WebGLRenderer, Color,
} from "three";
import {
  bandingReport, buildGradedPost, parseCube, sampleLut,
  type GradeWant, type GradedPost, type PassName,
} from "../src/web-b/post";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1024, dpr: 1 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390 };

// A warm grade written the way a colourist's file reads.
function warmCube(n: number): string {
  const rows: string[] = ['TITLE "Warm test"', `LUT_3D_SIZE ${n}`];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++)
    for (let r = 0; r < n; r++) {
      const x = r / (n - 1), y = g / (n - 1), z = b / (n - 1);
      rows.push([Math.min(1, x * 1.12 + 0.02), y * 0.97, z * 0.8].join(" "));
    }
  return rows.join("\n");
}
const LUT = parseCube(warmCube(17));

interface Stage {
  post: GradedPost; renderer: WebGLRenderer; scene: Scene;
  camera: PerspectiveCamera; w: number; h: number;
  count: () => number; read: () => Uint8Array;
}

async function stage(w: number, h: number, env: Env, want: GradeWant,
  fill: (s: Scene, cam: PerspectiveCamera) => void, size = true):
Promise<Stage> {
  const canvas = document.createElement("canvas");
  document.body.appendChild(canvas);
  const renderer = new WebGLRenderer({ canvas, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  const scene = new Scene(), camera = new PerspectiveCamera(45, w / h, 0.1, 80);
  fill(scene, camera);
  camera.updateProjectionMatrix();
  const post = (await buildGradedPost(renderer, scene, camera, env, want,
    { lut: LUT, floor: { size: 40, y: 0, strength: 0.85 } }))!;
  if (post.mirror) scene.add(post.mirror.mesh);
  if (size) post.setSize(w, h);
  let n = 0;
  const draw = renderer.render.bind(renderer);
  renderer.render = (s: Scene, c: PerspectiveCamera) => {
    if (s === scene) n++;
    draw(s, c);
  };
  const read = () => {
    const gl = renderer.getContext(), buf = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    return buf;
  };
  return { post, renderer, scene, camera, w, h, count: () => n, read };
}

const px = (b: Uint8Array, w: number, h: number, x: number, y: number) => {
  const i = ((h - 1 - y) * w + x) * 4;
  return [b[i]!, b[i + 1]!, b[i + 2]!];
};

const flat = (c: string) => (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 0, 3);
  const m = new MeshBasicMaterial({ color: new Color(c), toneMapped: false });
  s.add(new Mesh(new PlaneGeometry(40, 40), m));
};

const RAMP = new ShaderMaterial({
  vertexShader: `varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `varying vec2 vUv;
void main(){float s=mix(.30,.34,vUv.x);
vec3 l=vec3(pow((s+.055)/1.055,2.4));gl_FragColor=vec4(l,1.);}` });
const ramp = (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 0, 3);
  const m = new Mesh(new PlaneGeometry(2, 2), RAMP);
  m.frustumCulled = false;
  s.add(m);
};

const COLS = { top: "#ff7a1a", bottom: "#22d3ee" };
const objects = (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 2.6, 9); cam.lookAt(0, 1.3, 0);
  s.background = new Color("#0b1020");
  const box = (c: string, y: number) => {
    const m = new Mesh(new BoxGeometry(1.4, 1.1, 1.4),
      new MeshBasicMaterial({ color: new Color(c), toneMapped: false }));
    m.position.set(0, y, 0); s.add(m);
  };
  box(COLS.bottom, 0.9); box(COLS.top, 2.2);
};

const near = (p: number[], t: number[], d = 60) =>
  [0, 1, 2].reduce((a, k) => a + Math.abs(p[k]! - t[k]!), 0) < d;

function centroid(s: Stage, target: number[], y0: number, y1: number) {
  const b = s.read();
  let n = 0, sx = 0, sy = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < s.w; x++) {
    if (near(px(b, s.w, s.h, x, y), target)) { n++; sx += x; sy += y; }
  }
  return { n, x: n ? sx / n : -1, y: n ? sy / n : -1 };
}

const toggles = (p: GradedPost, on: Partial<Record<PassName, boolean>>) =>
  (["lut", "dither", "reflect"] as const).forEach((k) =>
    p.enable(k, on[k] ?? false));

const API = {
  async lutFlat(on: boolean) {
    const s = await stage(64, 64, DESK, { lut: true }, flat("#808080"));
    toggles(s.post, { lut: on }); s.post.render();
    const out = px(s.read(), 64, 64, 32, 32);
    const cpu = sampleLut(LUT, 128 / 255, 128 / 255, 128 / 255)
      .map((v) => Math.round(v * 255));
    s.renderer.dispose();
    return { out, cpu };
  },
  async ramp(phone: boolean, dither: boolean) {
    const W = 1024, H = 64;
    const s = await stage(W, H, phone ? PHONE : DESK, { dither: true }, ramp);
    toggles(s.post, { dither }); s.post.render();
    const b = s.read(), g = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      g[y * W + x] = b[((H - 1 - y) * W + x) * 4]!;
    s.renderer.dispose();
    return { kind: s.post.plan.dither,
      report: bandingReport(g, 0.3, 0.34, W, H) };
  },
  async mirror(on: boolean) {
    const s = await stage(640, 400, DESK, { reflect: true }, objects);
    toggles(s.post, { reflect: on }); s.post.render();
    const floorY = (() => {
      const v = (s.camera.position.clone().set(0, 0, 0)).project(s.camera);
      return Math.round((1 - v.y) / 2 * s.h);
    })();
    const top = [255, 122, 26], bot = [34, 211, 238];
    const real = { top: centroid(s, top, 0, floorY),
      bot: centroid(s, bot, 0, floorY) };
    const refl = { top: centroid(s, top, floorY, s.h),
      bot: centroid(s, bot, floorY, s.h) };
    const renders = s.count();
    s.renderer.dispose();
    return { floorY, real, refl, renders };
  },
  // Scene renders in one frame, by which passes are on.
  async renders(want: GradeWant, on: Partial<Record<PassName, boolean>>) {
    const s = await stage(320, 200, DESK, want, objects);
    toggles(s.post, on); s.post.render();
    const n = s.count();
    s.renderer.dispose();
    return n;
  },
  // What a page that never calls setSize gets: the mirror's target.
  async mirrorSize(size: boolean) {
    const s = await stage(640, 400, DESK, { reflect: true }, objects, size);
    const mat = s.post.mirror!.mesh.material as ShaderMaterial;
    const img = mat.uniforms["tMirror"]!.value.image as { width: number };
    const out = { width: img.width, want: Math.round(640 * 0.5) };
    s.renderer.dispose();
    return out;
  },
  // GPU objects left after dispose (textures and shader programs).
  async leak(want: GradeWant = { lut: true, dither: true,
    reflect: true, bloom: true, dof: true }) {
    const s = await stage(320, 200, DESK, want, objects);
    s.post.render(); s.post.render();
    const during = s.renderer.info.memory.textures;
    s.post.dispose(); s.post.dispose();
    s.scene.traverse((o) => {
      const m = (o as Mesh).material as MeshBasicMaterial | undefined;
      if (m && o !== s.post.mirror?.mesh) m.dispose();
    });
    const left = s.renderer.info.memory.textures;
    const progs = (s.renderer.info.programs ?? []).map((p) => p.name);
    s.renderer.dispose();
    return { during, left, progs };
  },
  async png(want: GradeWant, on: Partial<Record<PassName, boolean>>) {
    const s = await stage(640, 400, DESK, want, objects);
    toggles(s.post, on); s.post.render();
    const url = s.renderer.domElement.toDataURL("image/png");
    s.renderer.dispose();
    return url;
  },
};
(window as unknown as { __wb: typeof API }).__wb = API;
