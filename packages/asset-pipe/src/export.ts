import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import type { Object3D } from "three";
import { installShim } from "./shim";

/** Export a Three.js scene graph to a binary glTF (.glb). */
export async function exportGlb(root: Object3D): Promise<Uint8Array> {
  installShim();
  const out = await new GLTFExporter().parseAsync(root, { binary: true });
  if (!(out instanceof ArrayBuffer)) throw new Error("expected a .glb");
  return new Uint8Array(out);
}
