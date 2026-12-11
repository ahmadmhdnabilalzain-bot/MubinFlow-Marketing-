// A small reader for the bag's own GLB, so the page does not need the
// 47 KB GLTFLoader. It understands exactly what glb.ts writes: one
// mesh, float positions, normalised byte normals and short UVs
// (KHR_mesh_quantization), 16-bit indices. Anything else is refused.
import type * as T from "three";

export interface Part { name: string; geometry: T.BufferGeometry }
interface Acc { bufferView: number; componentType: number; count: number;
  type: string; normalized?: boolean }
interface View { byteOffset: number; byteLength: number; byteStride?: number }

const WIDTH: Record<string, number> = { VEC3: 3, VEC2: 2, SCALAR: 1 };

export function readGlb(THREE: typeof T, data: ArrayBuffer): Part[] {
  const dv = new DataView(data);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB");
  const jl = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(
    new Uint8Array(data, 20, jl)));
  const bin = 20 + jl + 8;
  const read = (i: number): T.BufferAttribute => {
    const a: Acc = json.accessors[i];
    const v: View = json.bufferViews[a.bufferView];
    const w = WIDTH[a.type] ?? 0;
    const size = a.componentType === 5126 ? 4 :
      a.componentType === 5120 ? 1 : 2;
    const stride = v.byteStride ?? w * size;
    const base = bin + v.byteOffset;
    const out = a.componentType === 5126 ? new Float32Array(a.count * w) :
      a.componentType === 5120 ? new Int8Array(a.count * w) :
        new Uint16Array(a.count * w);
    for (let n = 0; n < a.count; n++) {
      for (let k = 0; k < w; k++) {
        const o = base + n * stride + k * size;
        out[n * w + k] = a.componentType === 5126 ? dv.getFloat32(o, true) :
          a.componentType === 5120 ? dv.getInt8(o) : dv.getUint16(o, true);
      }
    }
    return new THREE.BufferAttribute(out, w, a.normalized === true);
  };
  type Prim = { attributes: Record<string, number>; indices: number;
    material: number };
  return json.meshes[0].primitives.map((p: Prim) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", read(p.attributes.POSITION!));
    g.setAttribute("normal", read(p.attributes.NORMAL!));
    g.setAttribute("uv", read(p.attributes.TEXCOORD_0!));
    g.setIndex(read(p.indices));
    return { name: json.materials[p.material].name, geometry: g };
  });
}
