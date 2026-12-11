// The shader demo page: one section per shader, plus a Three.js scene
// with bloom and depth of field. Query: ?progress=0.6 sets the masks.
import {
  SHADERS, buildPost, detectEnv, mountPass, type PassHandle,
} from "../src/index";
import {
  AmbientLight, Color, IcosahedronGeometry, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PointLight, Scene, WebGLRenderer,
} from "three";

declare global {
  interface Window { __shaders: Record<string, unknown> }
}

const env = detectEnv();
const q = new URLSearchParams(location.search);
const handles: Record<string, PassHandle | null> = {};
for (const spec of SHADERS) {
  const host = document.querySelector<HTMLElement>(
    `[data-demo="${spec.id}"]`);
  if (!host) continue;
  handles[spec.id] = mountPass(host, spec, env);
  const p = q.get("progress");
  if (p && handles[spec.id] && "progress" in spec.uniforms) {
    handles[spec.id]!.set("progress", Number(p));
  }
}
const state: Window["__shaders"] = { env, handles, post: null };
window.__shaders = state;

const host = document.querySelector<HTMLElement>('[data-demo="post"]');
if (host && env.webgl && !env.saveData) {
  const renderer = new WebGLRenderer({ antialias: false });
  host.append(renderer.domElement);
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h);
  const scene = new Scene();
  scene.background = new Color("#05060d");
  const cam = new PerspectiveCamera(40, w / h, 0.1, 50);
  cam.position.set(0, 0, 7);
  scene.add(new AmbientLight("#ffffff", 0.3));
  const light = new PointLight("#ffd9a0", 60, 20);
  light.position.set(2, 3, 4);
  scene.add(light);
  const orb = new Mesh(new IcosahedronGeometry(1.2, 3),
    new MeshStandardMaterial({ color: "#ffb36b", emissive: "#ff7a1a",
      emissiveIntensity: 1.6 }));
  scene.add(orb);
  const post = await buildPost(renderer, scene, cam, env,
    { bloom: true, dof: { focus: 7, maxblur: 0.012 } });
  state["post"] = post ? { plan: post.plan } : null;
  let frames = 0;
  const draw = () => {
    orb.rotation.y += env.reducedMotion ? 0 : 0.01;
    if (post) post.render(); else renderer.render(scene, cam);
    frames++;
    state["postFrames"] = frames;
    if (!env.reducedMotion) requestAnimationFrame(draw);
  };
  draw();
}
