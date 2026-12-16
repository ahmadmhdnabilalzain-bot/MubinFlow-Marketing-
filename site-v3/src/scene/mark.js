// The MubinFlow M, extruded from the brand's own path (favicon.svg).
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

export async function loadMark() {
  const text = await (await fetch("/brand/favicon.svg")).text();
  const data = new SVGLoader().parse(text);
  const shapes = data.paths.filter((p) => p.color.getHex() !== 0x10151c)
    .flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 7, bevelEnabled: true,
    bevelThickness: 1.2, bevelSize: 0.9, bevelSegments: 3 });
  geo.scale(1, -1, 1);
  geo.center();
  return geo;
}

export function markMesh(geo, live) {
  const mat = new THREE.MeshStandardMaterial(live
    ? { color: 0xf5d442, emissive: 0xf5d442, emissiveIntensity: 0.7,
      roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide }
    : { color: 0x1b2330, emissive: 0x3a4a60, emissiveIntensity: 0.25,
      roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.scale.setScalar(0.05);
  return m;
}
