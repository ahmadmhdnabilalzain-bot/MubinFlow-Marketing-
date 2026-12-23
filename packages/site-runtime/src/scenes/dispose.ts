// Frees what a three.js tree holds on the graphics card: shapes,
// materials (one or several to a mesh) and the pictures on them.
import type { Material, Mesh, Object3D, Texture } from "three";

function disposeMaterial(m: Material): void {
  for (const v of Object.values(m)) {
    const t = v as Texture | null;
    if (t?.isTexture) t.dispose();
  }
  m.dispose();
}

export function disposeTree(root: Object3D): void {
  root.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    const mat = m.material as Material | Material[] | undefined;
    for (const one of Array.isArray(mat) ? mat : mat ? [mat] : []) {
      disposeMaterial(one);
    }
  });
}
