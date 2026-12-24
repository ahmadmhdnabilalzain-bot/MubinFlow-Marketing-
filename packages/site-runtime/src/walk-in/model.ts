// The folio loaded from its file, with the real screens laid in its
// recesses, undistorted, in their exact colours.
import {
  Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, MeshPhysicalMaterial, Quaternion, SRGBColorSpace,
  ShapeGeometry, Shape, type Material,
  TextureLoader, Vector3, type Object3D, type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { cropOf, mixCrop, type Surface } from "./pose";
import type { Focus } from "./spec";

export interface Leaf {
  group: Object3D;
  screen: Mesh<ShapeGeometry, MeshBasicMaterial>;
  /** The screen where the leaf stands at rest. */
  surface: Surface;
  /** Height of the recess, for placing the name under it. */
  recess: number;
  home: Vector3;
  yaw: number;
  /** 0 shows the close crop, 1 the whole screen. */
  open(t: number): void;
}

async function texture(url: string, aniso: number): Promise<Texture> {
  const t = await new TextureLoader().loadAsync(url);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

function surfaceOf(screen: Mesh, w: number, h: number): Surface {
  screen.updateWorldMatrix(true, false);
  const q = screen.getWorldQuaternion(new Quaternion());
  const axis = (x: number, y: number, z: number) =>
    new Vector3(x, y, z).applyQuaternion(q).toArray();
  return { centre: screen.getWorldPosition(new Vector3()).toArray(),
    right: axis(1, 0, 0), up: axis(0, 1, 0), normal: axis(0, 0, 1),
    width: w, height: h };
}

function opener(map: Texture, aspect: number, focus: Focus) {
  const img = map.image as HTMLImageElement;
  const close = cropOf(img.naturalWidth, img.naturalHeight, aspect, focus);
  const whole = cropOf(img.naturalWidth, img.naturalHeight, aspect, null);
  return (t: number): void => {
    const c = mixCrop(close, whole, t);
    map.repeat.set(c.w, c.h);
    map.offset.set(c.x, 1 - c.y - c.h);
  };
}

/** A flat screen with the glass's small corner radius. */
function rounded(w: number, h: number, r: number): ShapeGeometry {
  const x = w / 2, y = h / 2;
  const s = new Shape().moveTo(-x + r, -y)
    .lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new ShapeGeometry(s);
  const at = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < at.count; i++) {
    uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  }
  return g;
}

export interface Screen { url: string; focus: Focus }

async function leafOf(root: Object3D, i: number, from: Screen,
  aniso: number): Promise<Leaf> {
  const group = root.getObjectByName(`leaf${i}`);
  const mark = root.getObjectByName(`screen${i}`);
  if (!group || !mark) throw new Error(`walk-in: the model has no leaf ${i}`);
  const map = await texture(from.url, aniso);
  const w = mark.userData.w as number, h = mark.userData.h as number;
  const open = opener(map, w / h, from.focus);
  open(0);
  const screen = new Mesh(rounded(w, h, 0.03),
    new MeshBasicMaterial({ map, toneMapped: false }));
  screen.position.z = 0.002;
  mark.add(screen);
  return { group, screen, recess: h, open, home: group.position.clone(),
    yaw: group.rotation.y, surface: surfaceOf(screen, w, h) };
}

/** The brushed leaves catch the light along the grain. */
function brushedMetal(root: Object3D): void {
  const made = new Map<Material, MeshPhysicalMaterial>();
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const old = o.material as MeshStandardMaterial;
    if (old.name !== "metal") return;
    let m = made.get(old);
    if (!m) {
      m = new MeshPhysicalMaterial();
      MeshStandardMaterial.prototype.copy.call(m, old);
      m.defines = { STANDARD: "", PHYSICAL: "" };
      m.anisotropy = 0.55;
      made.set(old, m);
    }
    o.material = m;
  });
}

type Folio = { root: Group; leaves: Leaf[] };

export async function loadFolio(glb: ArrayBuffer, screens: Screen[],
  aniso: number): Promise<Folio> {
  const gltf = await new GLTFLoader().parseAsync(glb, "");
  const root = gltf.scene;
  brushedMetal(root);
  root.updateMatrixWorld(true);
  const leaves: Leaf[] = [];
  for (const [i, from] of screens.entries()) {
    leaves.push(await leafOf(root, i, from, aniso));
  }
  return { root, leaves };
}

/** Frees every geometry, material and picture under a node. */
export function freeAll(node: Object3D): void {
  node.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as MeshStandardMaterial[]) {
      for (const v of Object.values(m)) {
        if ((v as Texture | null)?.isTexture) (v as Texture).dispose();
      }
      m.dispose();
    }
  });
}
