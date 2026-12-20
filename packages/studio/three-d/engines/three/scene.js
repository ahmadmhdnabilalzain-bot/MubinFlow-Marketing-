// Builds the Three.js scene from a compiled shot (src/compile.ts).
import * as THREE from "three";
import { material, noiseTexture, partMaterial } from "/engine/materials.js";
import { makeMirror } from "/engine/mirror.js";
import { GLTFLoader } from "/vendor/three-addons/loaders/GLTFLoader.js";

const col = (hex) => new THREE.Color(hex);

export function geometry(mesh) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(
    mesh.positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(mesh.normals, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(mesh.uvs, 2));
  if (mesh.colors) {
    const c = new THREE.Color(), a = [];
    for (let i = 0; i < mesh.colors.length; i += 3) {
      c.setRGB(mesh.colors[i], mesh.colors[i + 1], mesh.colors[i + 2],
        THREE.SRGBColorSpace);
      a.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(a, 3));
  }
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

function addBackdrop(job, scene, noise) {
  const b = job.backdrop;
  const mat = b.unlit
    ? new THREE.MeshBasicMaterial({ vertexColors: true })
    : material(b.material, { noise, repeat: 30, bumpGain: 0.5 });
  if (!b.unlit) mat.vertexColors = true;
  const mesh = new THREE.Mesh(geometry(b.mesh), mat);
  mesh.receiveShadow = !b.unlit;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

function addLight(l, scene) {
  const d = Math.hypot(...l.position.map((v, i) => v - l.target[i]));
  let L;
  if (l.kind === "directional") {
    L = new THREE.DirectionalLight(col(l.color), l.intensity * Math.PI);
    L.shadow.camera.left = L.shadow.camera.bottom = -40;
    L.shadow.camera.right = L.shadow.camera.top = 40;
  } else {
    L = new THREE.SpotLight(col(l.color), l.intensity * Math.PI * d * d,
      0, 0.9, 0.4, 2);
  }
  L.castShadow = l.castShadow;
  L.shadow.mapSize.set(2048, 2048);
  // A tight depth range keeps the shadow exact where objects touch.
  L.shadow.camera.near = Math.max(2, d * 0.25);
  L.shadow.camera.far = d * 4;
  L.shadow.bias = -0.0004;
  L.shadow.normalBias = 0.03;
  L.target.position.set(...l.target);
  scene.add(L, L.target);
  return L;
}

/** Light bounced up from the floor: a dim panel of the floor's colour. */
function withBounce(job) {
  const s = job.shot.surface, b = job.backdrop;
  const base = b && !b.unlit ? b.mesh.colors.slice(0, 3).map((v) =>
    Math.round(v * 255).toString(16).padStart(2, "0")).join("")
    : s?.material.baseColor.slice(1);
  if (!base || (b && b.unlit)) return job.environment;
  const total = job.shot.lights.reduce((a, l) => a + l.intensity, 0);
  const radiance = 0.3 * total * (1 - (s?.material.metallic ?? 0));
  return { ...job.environment, panels: [...job.environment.panels,
    { position: [0, -150, 0], size: [500, 500], radiance,
      color: "#" + base }] };
}

/** A supplied GLB: its own materials, clip played at the frame's time. */
async function glbItem(job, o, mine) {
  const spec = job.glbs[o.id];
  const bytes = Uint8Array.from(atob(spec.data), (c) => c.charCodeAt(0));
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer, "");
  const root = gltf.scene;
  root.scale.setScalar(spec.scale);
  root.position.set(...spec.offset);
  root.traverse((n) => {
    if (!n.isMesh) return;
    n.castShadow = n.receiveShadow = true;
    n.frustumCulled = false;
  });
  const holder = new THREE.Group();
  holder.matrixAutoUpdate = false;
  holder.add(root);
  const item = { mine, group: holder, bounds: new THREE.Box3()
    .setFromObject(root),
  mesh: { instanceMatrix: { needsUpdate: false },
    setMatrixAt(_k, m) {
      holder.matrix.copy(m);
      holder.matrixWorldNeedsUpdate = true;
    } } };
  const clip = gltf.animations.find((a) => a.name === spec.clip);
  if (clip) {
    const mixer = new THREE.AnimationMixer(root);
    const act = mixer.clipAction(clip);
    if (!spec.loop) {
      act.setLoop(THREE.LoopOnce, 1);
      act.clampWhenFinished = true;
    }
    act.play();
    item.at = (f) => mixer.setTime(Math.max(0, f)
      / job.shot.canvas.fps * spec.rate);
  }
  return item;
}

export async function build(job, renderer, texBase) {
  const shot = job.shot;
  const scene = new THREE.Scene();
  const env = environment(renderer, withBounce(job));
  scene.environment = env.texture;
  scene.background = shot.render.transparent ? null : env.ambient;
  const noise = noiseTexture(shot.seed);
  const loader = new THREE.TextureLoader();
  const ctx = { noise, loader, texBase, seed: shot.seed };
  const items = [];
  const mine = (id) => job.instances.filter((i) => i.object === id);
  for (const o of shot.objects) {
    if (job.glbs?.[o.id]) {
      const it = await glbItem(job, o, mine(o.id));
      scene.add(it.group);
      items.push(it);
      continue;
    }
    const geo = geometry(job.meshes[o.id].mesh);
    const m = o.material;
    const rep = o.model.kind === "bean" ? o.model.length / m.bumpScale : 4;
    const body = material(m, { noise, repeat: rep, white: true });
    let mats = [body];
    if (job.parts[o.id]) {
      mats = await Promise.all(job.parts[o.id].map((p) =>
        partMaterial(p, ctx)));
    } else {
      if (m.texture) {
        body.map = await loader.loadAsync(texBase + m.texture);
        body.map.colorSpace = THREE.SRGBColorSpace;
        body.map.anisotropy = 8;
      }
      if (o.model.kind === "can") {
        mats.push(material({ ...m, baseColor: "#cfd0d4", metallic: 1,
          roughness: 0.28, clearcoat: 0, bumpStrength: 0 }));
      }
    }
    const mesh = new THREE.InstancedMesh(geo, mats.length > 1 ? mats
      : mats[0], mine(o.id).length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const plain = m.texture || job.parts[o.id];
    mine(o.id).forEach((ins, k) => mesh.setColorAt(k,
      plain ? col("#ffffff") : col(ins.color)));
    scene.add(mesh);
    items.push({ mesh, mine: mine(o.id) });
  }
  const s = shot.surface;
  let ground = null, mirror = null;
  const seamless = job.backdrop && !job.backdrop.unlit;
  if (job.backdrop) addBackdrop(job, scene, noise);
  if (s && !seamless) {
    const mat = shot.render.transparent
      ? new THREE.ShadowMaterial({ opacity: 0.55 })
      : material(s.material, { noise, repeat: s.size / 3, bumpGain: 0.5,
        seed: shot.seed, tile: Math.max(1, s.size / (s.material
          .variationScale * 4)) });
    ground = new THREE.Mesh(new THREE.PlaneGeometry(s.size, s.size), mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = s.y;
    ground.receiveShadow = true;
    scene.add(ground);
    if (s.material.mirror > 0 && !shot.render.transparent) {
      mirror = makeMirror(ground, s.material, shot.canvas.width,
        shot.canvas.height);
    }
  }
  const lights = shot.lights.map((l) => addLight(l, scene));
  return { scene, items, lights, ground, mirror };
}
