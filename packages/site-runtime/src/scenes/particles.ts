// A particle field that forms a shape as the section scrolls. The
// morph runs on the GPU from two point sets, so the CPU cost is one
// uniform per frame. Reduced motion shows the formed shape, still.
import { damp, easeInOut, sectionProgress } from "./math";
import { mountBlock, type Block, type Builder } from "./mount";
import { scatter, shapePoints, type ShapeName } from "./shapes";
import type { Env } from "../capabilities";

export interface ParticleOptions {
  shape?: ShapeName;       // default sphere
  colour?: string;         // default #ffffff
  section?: HTMLElement;   // tall element driving progress; default el
}

const VERT = `attribute vec3 aTo; uniform float uP; uniform float uSize;
uniform float uTime; varying float vA;
void main(){ vec3 p = mix(position, aTo, uP);
 p += (1.0-uP) * 0.05 * vec3(sin(uTime+position.y*3.0),
  cos(uTime+position.x*3.0), 0.0);
 vec4 mv = modelViewMatrix * vec4(p,1.0);
 gl_PointSize = uSize / -mv.z; vA = 0.4 + 0.6*uP;
 gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform vec3 uColour; varying float vA;
void main(){ float d = length(gl_PointCoord-0.5);
 if (d>0.5) discard; gl_FragColor = vec4(uColour, vA*(1.0-d*1.6)); }`;

export const build: Builder<ParticleOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const n = ctx.quality.particles;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position",
    new THREE.BufferAttribute(scatter(n, 6), 3));
  geo.setAttribute("aTo", new THREE.BufferAttribute(
    shapePoints(o.shape ?? "sphere", n, 1.4), 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true,
    depthWrite: false,
    uniforms: { uP: { value: 0 }, uTime: { value: 0 },
      uSize: { value: ctx.quality.dpr * 10 },
      uColour: { value: new THREE.Color(o.colour ?? "#ffffff") } },
  });
  const pts = new THREE.Points(geo, mat);
  const scene = new THREE.Scene();
  scene.add(pts);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 5;
  const sec = o.section ?? ctx.el;
  let p = ctx.form === "still" ? 1 : 0;
  return {
    draw: (f) => {
      if (ctx.form !== "still") {
        const r = sec.getBoundingClientRect();
        const target = sectionProgress(r.top, r.height, innerHeight);
        p = damp(p, target, 6, f.dt);
        pts.rotation.y += (ctx.rtl ? -1 : 1) * 0.1 * f.dt;
      }
      mat.uniforms.uP!.value = easeInOut(p);
      mat.uniforms.uTime!.value = f.t;
      renderer.render(scene, camera);
    },
    resize: (w, h) => { camera.aspect = w / h;
      camera.updateProjectionMatrix(); },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
};

export const mountParticles = (el: HTMLElement, env: Env,
  o: ParticleOptions = {}): Block =>
  mountBlock(el, env, o, build, "particles");
