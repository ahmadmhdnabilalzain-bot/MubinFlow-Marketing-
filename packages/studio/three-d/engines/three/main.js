// Page runtime: window.shot.load(job, tracks), window.shot.frame(n).
import * as THREE from "three";
import { build } from "/engine/scene.js";
import { finish } from "/engine/post.js";
import { sampler, disc } from "/engine/sampling.js";
import { hookAO, makeAO, neutralHook } from "/engine/ao.js";

let S = null;

function rowAt(rows, f) {
  const i = Math.min(Math.max(f, 0), rows.length - 1);
  const a = Math.min(Math.floor(i), rows.length - 2), t = i - a;
  return [rows[a], rows[a + 1], t];
}

function lerp3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t];
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
const m4 = new THREE.Matrix4(), sc = new THREE.Vector3(),
  pv = new THREE.Vector3();

function place(item, tracks, f) {
  item.mine.forEach((ins, k) => {
    const rows = tracks[ins.name];
    const [r0, r1, t] = rowAt(rows, f);
    pv.set(...lerp3(r0, r1, t));
    qa.set(r0[3], r0[4], r0[5], r0[6]);
    qb.set(r1[3], r1[4], r1[5], r1[6]);
    qa.slerp(qb, t);
    sc.setScalar(ins.scale);
    m4.compose(pv, qa, sc);
    item.mesh.setMatrixAt(k, m4);
  });
  item.mesh.instanceMatrix.needsUpdate = true;
}

async function load(job, tracks, texBase, tracksIn) {
  const gl = document.getElementById("gl");
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false,
    alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const { width: W, height: H } = job.shot.canvas;
  const opts = { type: THREE.FloatType, format: THREE.RGBAFormat,
    depthBuffer: true };
  const rt = new THREE.WebGLRenderTarget(W, H, opts);
  const acc = new THREE.WebGLRenderTarget(W, H, { ...opts,
    depthBuffer: false });
  const world = await build(job, renderer, texBase);
  const cs = job.shot.render.contactShadow;
  const ao = cs ? makeAO(W, H, cs) : null;
  const hook = ao ? ao.hook : neutralHook();
  world.scene.traverse((o) => {
    for (const m of [].concat(o.material ?? [])) {
      if (m.isMeshPhysicalMaterial) hookAO(m, hook);
    }
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { map: { value: rt.texture }, w: { value: 1 } },
      vertexShader: "varying vec2 v; void main(){v=uv;"
        + "gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: "uniform sampler2D map; uniform float w;"
        + "varying vec2 v; void main(){gl_FragColor=texture2D(map,v)*w;}",
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false,
    }));
  const cam = new THREE.PerspectiveCamera(job.shot.camera.fov, W / H, 1, 3000);
  S = { job, tracks: { ...tracks, ...job.kinematic }, renderer, rt, acc,
    world, ao, quad, cam, qscene: new THREE.Scene(), W, H,
    ortho: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tracksIn };
  S.qscene.add(quad);
  const gl2 = renderer.getContext();
  return { renderer: gl2.getParameter(gl2.VERSION),
    floatBlend: !!gl2.getExtension("EXT_float_blend") };
}

function lensCamera(f, u, shot, rand, plain) {
  const { cam, job } = S;
  const c = shot.camera;
  const [p0, p1, t] = rowAt(job.cameraPosition, f + 1);
  const p = lerp3(p0, p1, t);
  const [l0, l1] = rowAt(job.cameraLookAt, f + 1);
  const [q0, q1] = rowAt(job.cameraFocus, f + 1);
  cam.position.set(...p);
  cam.up.set(0, 1, 0);
  cam.lookAt(...lerp3(l0, l1, t));
  cam.updateMatrixWorld();
  cam.clearViewOffset();
  const jx = u[1] - 0.5, jy = u[2] - 0.5;
  cam.setViewOffset(S.W, S.H, jx * 1.6, jy * 1.6, S.W, S.H);
  if (c.dof && !plain) {
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const fd = new THREE.Vector3(...lerp3(q0, q1, t)).sub(cam.position).dot(fwd);
    const target = cam.position.clone().addScaledVector(fwd, fd);
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const [dx, dy] = disc(u[3], u[4]);
    cam.position.addScaledVector(right, dx * c.dof.aperture)
      .addScaledVector(up, dy * c.dof.aperture);
    cam.lookAt(target);
    cam.updateMatrixWorld();
  }
}

function lightsAt(f, u) {
  const { job, world } = S;
  job.shot.lights.forEach((l, i) => {
    const [a, b, t] = rowAt(job.lightPosition[i], f + 1);
    const p = new THREE.Vector3(...lerp3(a, b, t));
    const L = world.lights[i];
    if (l.kind === "area") {
      const dir = new THREE.Vector3(...l.target).sub(p).normalize();
      const r = new THREE.Vector3().crossVectors(dir,
        new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3().crossVectors(r, dir);
      p.addScaledVector(r, (u[5] - 0.5) * l.size)
        .addScaledVector(up, (u[6] - 0.5) * (l.sizeY ?? l.size));
    }
    L.position.copy(p);
  });
}

/** Longest on-screen path (px) of any object during the shutter. */
function motionPixels(n) {
  const { job, tracks: T, world, cam, W, H } = S;
  const sh = job.shot.render.shutter;
  if (sh === 0) return 0;
  lensCamera(n, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], job.shot, null, true);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  let mx = 0;
  for (const it of world.items) for (const ins of it.mine) {
    const rows = T[ins.name];
    for (const [v, f] of [[a, n - sh / 2], [b, n + sh / 2]]) {
      const [r0, r1, t] = rowAt(rows, f);
      v.set(...lerp3(r0, r1, t)).project(cam);
    }
    if (Math.abs(a.x) > 2 && Math.abs(b.x) > 2) continue;
    mx = Math.max(mx, Math.hypot((a.x - b.x) * W / 2, (a.y - b.y) * H / 2));
  }
  return mx;
}

function frame(n, minPasses) {
  const passes = Math.min(minPasses * 4, Math.max(minPasses,
    Math.ceil(motionPixels(n) / 1.2)));
  const { job, renderer, rt, acc, world, quad, qscene, ortho, W, H } = S;
  const shot = job.shot, fps = shot.canvas.fps;
  let seed = (shot.seed * 7919 + n * 104729) >>> 0;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) /
    4294967296);
  const next = sampler(Array.from({ length: 7 }, rnd));
  renderer.setRenderTarget(acc);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  quad.material.uniforms.w.value = 1 / passes;
  for (let s = 0; s < passes; s++) {
    const u = next(s);
    const f = n + shot.render.shutter * (u[0] - 0.5);
    for (const it of world.items) {
      place(it, S.tracks, f);
      it.at?.(f);
    }
    lensCamera(f, u, shot);
    lightsAt(f, u);
    if (S.ao) S.ao.hook.k.value = 0;
    world.mirror?.update(renderer, world.scene, S.cam, u[1]);
    if (S.ao) {
      S.ao.hook.k.value = 1;
      S.ao.run(renderer, world.scene, S.cam, u[0] + s);
    }
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(world.scene, S.cam);
    renderer.setRenderTarget(acc);
    renderer.autoClear = false;
    renderer.render(qscene, ortho);
    renderer.autoClear = true;
  }
  const buf = new Float32Array(W * H * 4);
  renderer.readRenderTargetPixels(acc, 0, 0, W, H, buf);
  const img = finish(buf, W, H, shot.render.exposure, seed,
    shot.render.transparent);
  const out = document.getElementById("out");
  out.width = W;
  out.height = H;
  out.getContext("2d").putImageData(img, 0, 0);
  return { url: out.toDataURL("image/png"), passes };
}

window.shot = { load, frame };
window.shotReady = true;
