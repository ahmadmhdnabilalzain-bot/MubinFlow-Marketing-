// Interior room: a majlis-style room with a pointed arch window onto
// the sky, a rug, a low sofa, a plant and a pendant lamp in the brand
// colour. Day light comes through the window; at night the lamp lights.
import type * as ThreeNs from "three";
import { finish, makeBase } from "./base";
import type { EnvOptions, EnvScene, Three } from "./types";

const W = 9, H = 3.4, D = 7;

function slab(T: Three, w: number, h: number, d: number, colour: string,
  at: [number, number, number], rough = 0.9): ThreeNs.Mesh {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color: colour, roughness: rough }));
  m.position.set(...at);
  return m;
}

function archWindow(T: Three, sky: string): ThreeNs.Mesh {
  const s = new T.Shape();
  s.moveTo(-1.1, 0); s.lineTo(-1.1, 1.6);
  s.quadraticCurveTo(-1.1, 2.5, 0, 3);
  s.quadraticCurveTo(1.1, 2.5, 1.1, 1.6);
  s.lineTo(1.1, 0); s.closePath();
  const glass = new T.Mesh(new T.ShapeGeometry(s, 12),
    new T.MeshBasicMaterial({ color: sky, fog: false }));
  glass.position.set(0, 0.35, -D / 2 + 0.02);
  return glass;
}

export function buildInterior(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 8, 30);
  const l = b.lighting, accent = o.accent ?? "#ff9d2e";
  b.scene.background = new T.Color("#16131a");
  b.scene.remove(b.sun);
  const day = Math.max(0, l.sunElevation);
  const parts: ThreeNs.Object3D[] = [
    slab(T, W, 0.1, D, "#8b6a4a", [0, 0, 0]),
    slab(T, W, 0.1, D, "#efe7da", [0, H, 0]),
    slab(T, W, H, 0.1, "#e9dfcf", [0, H / 2, -D / 2]),
    slab(T, 0.1, H, D, "#e4d8c6", [-W / 2, H / 2, 0]),
    slab(T, 0.1, H, D, "#e4d8c6", [W / 2, H / 2, 0]),
    slab(T, 6.4, 0.9, 1.4, "#34506b", [0, 0.5, -D / 2 + 1.0], 0.8),
    slab(T, 6.4, 1.1, 0.25, "#34506b", [0, 0.95, -D / 2 + 0.4], 0.8),
    archWindow(T, l.horizon)];
  parts.forEach((p) => b.scene.add(p));
  const rug = new T.Mesh(new T.CircleGeometry(1.9, 40),
    new T.MeshStandardMaterial({ color: "#7a2e2e", roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.07, 0.3);
  const lamp = new T.Mesh(new T.SphereGeometry(0.28, 20, 12),
    new T.MeshStandardMaterial({ color: accent, emissive: accent,
      emissiveIntensity: 0.6 + (1 - day) * 1.6 }));
  lamp.position.set(0, H - 0.9, 0.4);
  const cord = slab(T, 0.02, 0.9, 0.02, "#222", [0, H - 0.45, 0.4]);
  const bulb = new T.PointLight(accent, 8 + (1 - day) * 22, 12, 1.6);
  bulb.position.copy(lamp.position);
  const win = new T.PointLight(l.horizon, day * 14, 14, 1.4);
  win.position.set(0, 1.8, -D / 2 + 0.6);
  b.scene.add(rug, lamp, cord, bulb, win, plant(T));
  const path = { points: [[0, 1.5, 3.3], [-0.8, 1.55, 1.6],
    [0.6, 1.5, -0.2], [0, 1.45, -2.2]] as [number, number, number][],
  look: [[0, 1.3, -3], [0.2, 1.4, -3], [0, 1.5, -3.2], [0, 1.6, -3.3]] as
    [number, number, number][] };
  return finish(b, { family: "interior", path, update: (s) => {
    lamp.position.y = H - 0.9 + Math.sin(s * 0.9) * 0.02;
  } });
}

function plant(T: Three): ThreeNs.Group {
  const g = new T.Group();
  const pot = new T.Mesh(new T.CylinderGeometry(0.28, 0.2, 0.5, 16),
    new T.MeshStandardMaterial({ color: "#b4673c", roughness: 0.9 }));
  pot.position.y = 0.3; g.add(pot);
  const leaf = new T.MeshStandardMaterial({ color: "#3e7a45",
    roughness: 0.8 });
  for (let i = 0; i < 5; i++) {
    const m = new T.Mesh(new T.SphereGeometry(0.28, 12, 8), leaf);
    m.scale.set(1, 1.6, 0.6);
    m.position.set(Math.cos(i * 1.26) * 0.18, 0.95 + i * 0.05,
      Math.sin(i * 1.26) * 0.18);
    m.rotation.set(Math.sin(i) * 0.4, i * 1.26, Math.cos(i) * 0.4);
    g.add(m);
  }
  g.position.set(3.4, 0, -2.4);
  return g;
}
