// The folio loaded from its file, with the real screens laid in its
// recesses, undistorted, in their exact colours.
import {
  Color, Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace,
  TextureLoader, Vector3, type Object3D, type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { screenCrop, type Surface } from "./pose";

export interface Leaf {
  group: Object3D;
  screen: Mesh<PlaneGeometry, MeshBasicMaterial>;
  /** The screen where the leaf stands at rest. */
  surface: Surface;
  /** Height of the recess, for placing the name under it. */
  recess: number;
  home: Vector3;
  yaw: number;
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

async function leafOf(root: Object3D, i: number, url: string,
  aniso: number): Promise<Leaf> {
  const group = root.getObjectByName(`leaf${i}`);
  const mark = root.getObjectByName(`screen${i}`);
  if (!group || !mark) throw new Error(`walk-in: the model has no leaf ${i}`);
  const map = await texture(url, aniso);
  const img = map.image as HTMLImageElement;
  const size = screenCrop(img.naturalWidth, img.naturalHeight,
    mark.userData.w as number, mark.userData.h as number);
  map.repeat.set(1, size.shown);
  map.offset.set(0, 1 - size.shown);
  const screen = new Mesh(new PlaneGeometry(size.width, size.height),
    new MeshBasicMaterial({ map, toneMapped: false }));
  screen.position.z = 0.002;
  mark.add(screen);
  return { group, screen, recess: mark.userData.h as number,
    home: group.position.clone(),
    yaw: group.rotation.y,
    surface: surfaceOf(screen, size.width, size.height) };
}

type Folio = { root: Group; leaves: Leaf[] };

export async function loadFolio(glb: ArrayBuffer, screens: string[],
  accent: string, aniso: number): Promise<Folio> {
  const gltf = await new GLTFLoader().parseAsync(glb, "");
  const root = gltf.scene;
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const m = o.material as MeshStandardMaterial;
    if (m.name === "accent") m.color = new Color(accent);
  });
  root.updateMatrixWorld(true);
  const leaves: Leaf[] = [];
  for (const [i, url] of screens.entries()) {
    leaves.push(await leafOf(root, i, url, aniso));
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
