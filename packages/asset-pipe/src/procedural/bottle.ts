import {
  CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, Vector2,
} from "three";

export interface BottleOptions {
  glass?: number;
  label?: number;
  segments?: number;
}

/** Profile of the glass, bottom to lip, in metres (about 24 cm tall). */
function profile(): Vector2[] {
  const pts: Array<[number, number]> = [
    [0, 0], [0.03, 0], [0.036, 0.004], [0.037, 0.02], [0.037, 0.13],
    [0.034, 0.158], [0.026, 0.178], [0.015, 0.192], [0.013, 0.215],
    [0.0145, 0.222], [0.0145, 0.228],
  ];
  return pts.map(([x, y]) => new Vector2(x, y));
}

export function makeBottle(o: BottleOptions = {}): Group {
  const seg = o.segments ?? 48;
  const g = new Group();
  g.name = "bottle";
  const glass = new MeshPhysicalMaterial({
    name: "glass", color: o.glass ?? 0x2f6b4f, roughness: 0.05,
    transmission: 0.9, thickness: 0.004, ior: 1.5,
  });
  const body = new Mesh(new LatheGeometry(profile(), seg), glass);
  body.name = "glass";
  const label = new Mesh(
    new CylinderGeometry(0.0378, 0.0378, 0.07, seg, 1, true),
    new MeshStandardMaterial({
      name: "label", color: o.label ?? 0xf1ead8, roughness: 0.8,
    }));
  label.name = "label";
  label.position.y = 0.075;
  const cap = new Mesh(
    new CylinderGeometry(0.0155, 0.0155, 0.02, seg),
    new MeshStandardMaterial({
      name: "cap", color: 0xc9a24b, metalness: 1, roughness: 0.28,
    }));
  cap.name = "cap";
  cap.position.y = 0.236;
  g.add(body, label, cap);
  return g;
}
