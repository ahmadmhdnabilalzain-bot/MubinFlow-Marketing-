// The hall: two lit product screens, six dim panels in the dark behind
// them, on one satin floor. The scene has a job: it is the tour that
// shows which products are live and which are coming.
import {
  AmbientLight, BufferGeometry, CanvasTexture, Color, DirectionalLight,
  ExtrudeGeometry, FogExp2, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PlaneGeometry, PointLight, Points, PointsMaterial, Scene, Shape,
  ShapeGeometry,
} from "three";

const PLINTH = 0.4;

function roundRect(w, h, r) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function faceGeometry(w, h, r) {
  const g = new ShapeGeometry(roundRect(w, h, r), 8);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / w + 0.5;
    uv[i * 2 + 1] = p.getY(i) / h + 0.5;
  }
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return g;
}

function body(w, h, pal) {
  const geo = new ExtrudeGeometry(roundRect(w, h, 0.22), {
    depth: 0.16, bevelEnabled: true, bevelSize: 0.04,
    bevelThickness: 0.04, bevelSegments: 2, curveSegments: 8,
  });
  geo.translate(0, 0, -0.08);
  const mat = new MeshPhysicalMaterial({
    color: pal.ink2, metalness: 0.7, roughness: 0.28,
    clearcoat: 1, clearcoatRoughness: 0.2,
  });
  return new Mesh(geo, mat);
}

/** One panel: body, lit face, and for live products a light edge. */
export function panel({ w, h, tex, live, pal }) {
  const g = new Group();
  g.add(body(w, h, pal));
  const faceMat = new MeshStandardMaterial({
    color: pal.ink, emissive: pal.paper, emissiveMap: tex,
    emissiveIntensity: live ? 1.3 : 0.95, roughness: 0.2, metalness: 0,
    fog: false,
  });
  const face = new Mesh(faceGeometry(w - 0.3, h - 0.3, 0.12), faceMat);
  face.position.z = 0.125;
  g.add(face);
  if (live) {
    const edge = new Mesh(new PlaneGeometry(w - 0.5, 0.05),
      new MeshBasicMaterial({ color: pal.mark, toneMapped: false }));
    edge.position.set(0, h / 2 - 0.1, 0.13);
    g.add(edge);
    const lamp = new PointLight(pal.mark, 4, 12, 2);
    lamp.position.set(0, -h / 2 + 0.3, 3.2);
    g.add(lamp);
  }
  g.position.y = PLINTH + h / 2;
  return g;
}

function decal(size, inner, outer, opacity) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const grad = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, inner); grad.addColorStop(1, outer);
  x.fillStyle = grad; x.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(size, size),
    new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true,
      opacity, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.01;
  return m;
}

export function shadow(w) {
  return decal(w * 1.5, "rgba(20,24,32,0.9)", "rgba(20,24,32,0)", 0.85);
}
export function pool(w, color) {
  const { r, g, b } = color;
  const c = (a) => `rgba(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0},${a})`;
  return decal(w * 2.2, c(0.4), c(0), 0.3);
}

export function dust(pal, count) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 24;
    pos[i * 3 + 1] = Math.random() * 9;
    pos[i * 3 + 2] = 14 - Math.random() * 80;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  return new Points(g, new PointsMaterial({
    color: pal.soft, size: 0.045, transparent: true, opacity: 0.55,
    depthWrite: false,
  }));
}

export function stage(pal) {
  const scene = new Scene();
  scene.background = pal.ink.clone();
  scene.fog = new FogExp2(pal.ink.clone(), 0.026);
  const floor = new Mesh(new PlaneGeometry(90, 140),
    new MeshStandardMaterial({ color: pal.ink.clone().lerp(pal.ink2, 0.35),
      roughness: 0.6, metalness: 0.25 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -30;
  scene.add(floor, new AmbientLight(pal.soft, 0.18));
  const key = new DirectionalLight(pal.paper, 2.1);
  key.position.set(-5, 9, 7);
  const rim = new DirectionalLight(new Color(pal.soft), 1.5);
  rim.position.set(6, 4, -8);
  scene.add(key, rim);
  return scene;
}
