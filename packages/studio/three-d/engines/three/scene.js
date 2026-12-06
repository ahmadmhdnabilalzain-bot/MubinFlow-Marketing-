// Builds the Three.js scene from a compiled shot (src/compile.ts).
import * as THREE from "three";

const col = (hex) => new THREE.Color(hex);

function noiseTexture(seed) {
  const n = 128, d = new Uint8Array(n * n * 4);
  let a = seed;
  const rnd = () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) /
    4294967296);
  const grid = Array.from({ length: 16 * 16 }, rnd);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = (x / n) * 16, fy = (y / n) * 16;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    const g = (i, j) => grid[(j % 16) * 16 + (i % 16)];
    const s = (t) => t * t * (3 - 2 * t);
    const v = g(x0, y0) * (1 - s(tx)) * (1 - s(ty)) + g(x0 + 1, y0) * s(tx) *
      (1 - s(ty)) + g(x0, y0 + 1) * (1 - s(tx)) * s(ty) +
      g(x0 + 1, y0 + 1) * s(tx) * s(ty);
    const fine = rnd();
    const c = Math.round(255 * (0.75 * v + 0.25 * fine));
    d.set([c, c, c, 255], (y * n + x) * 4);
  }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function material(m, opts = {}) {
  const p = new THREE.MeshPhysicalMaterial({
    color: opts.white ? 0xffffff : col(m.baseColor),
    roughness: m.roughness, metalness: m.metallic,
    clearcoat: m.clearcoat, clearcoatRoughness: m.clearcoatRoughness,
  });
  if (m.bumpStrength > 0) {
    const t = opts.noise;
    t.repeat.set(opts.repeat ?? 4, opts.repeat ?? 4);
    p.bumpMap = t;
    p.bumpScale = m.bumpStrength * (opts.bumpGain ?? 1);
  }
  return p;
}

export function geometry(mesh) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(
    mesh.positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(mesh.normals, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(mesh.uvs, 2));
  g.setIndex(mesh.indices);
  for (const gr of mesh.groups) g.addGroup(gr.start, gr.count, gr.part);
  return g;
}

export function environment(renderer, env) {
  const s = new THREE.Scene();
  s.background = col(env.ambient).multiplyScalar(env.ambientStrength);
  for (const p of env.panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({ color: col(p.color)
        .multiplyScalar(p.radiance), side: THREE.DoubleSide }));
    m.position.set(...p.position);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0, 1, 1000).texture;
  pm.dispose();
  return { texture: tex, ambient: s.background };
}

export async function build(job, renderer, texBase) {
  const shot = job.shot;
  const scene = new THREE.Scene();
  const env = environment(renderer, job.environment);
  scene.environment = env.texture;
  scene.background = shot.render.transparent ? null : env.ambient;
  const noise = noiseTexture(shot.seed);
  const loader = new THREE.TextureLoader();
  const items = [];
  for (const o of shot.objects) {
    const geo = geometry(job.meshes[o.id].mesh);
    const mats = [];
    const m = o.material;
    const rep = o.model.kind === "bean" ? o.model.length / m.bumpScale : 4;
    const body = material(m, { noise, repeat: rep, white: true });
    if (m.texture) {
      body.map = await loader.loadAsync(texBase + m.texture);
      body.map.colorSpace = THREE.SRGBColorSpace;
      body.map.anisotropy = 8;
    }
    mats.push(body);
    if (o.model.kind === "can") {
      mats.push(material({ ...m, baseColor: "#cfd0d4", metallic: 1,
        roughness: 0.28, clearcoat: 0, bumpStrength: 0 }));
    }
    const mine = job.instances.filter((i) => i.object === o.id);
    const mesh = new THREE.InstancedMesh(geo, mats.length > 1 ? mats : body,
      mine.length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mine.forEach((ins, k) => mesh.setColorAt(k,
      m.texture ? col("#ffffff") : col(ins.color)));
    scene.add(mesh);
    items.push({ mesh, mine });
  }
  const s = shot.surface;
  let ground = null;
  if (s) {
    const mat = shot.render.transparent
      ? new THREE.ShadowMaterial({ opacity: 0.55 })
      : material(s.material, { noise, repeat: s.size / 3, bumpGain: 0.5 });
    ground = new THREE.Mesh(new THREE.PlaneGeometry(s.size, s.size), mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = s.y;
    ground.receiveShadow = true;
    scene.add(ground);
  }
  const lights = shot.lights.map((l) => {
    const d = Math.hypot(...l.position.map((v, i) => v - l.target[i]));
    let L;
    if (l.kind === "directional") {
      L = new THREE.DirectionalLight(col(l.color), l.intensity * Math.PI);
      L.shadow.camera.left = L.shadow.camera.bottom = -40;
      L.shadow.camera.right = L.shadow.camera.top = 40;
    } else {
      L = new THREE.SpotLight(col(l.color), l.intensity * Math.PI * d * d,
        0, 0.9, 1, 2);
    }
    L.castShadow = l.castShadow;
    L.shadow.mapSize.set(2048, 2048);
    L.shadow.camera.near = 5;
    L.shadow.camera.far = 400;
    L.shadow.bias = -0.0004;
    L.shadow.normalBias = 0.03;
    L.target.position.set(...l.target);
    scene.add(L, L.target);
    return L;
  });
  return { scene, items, lights, ground };
}
