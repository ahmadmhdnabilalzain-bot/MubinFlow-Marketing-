// The folio loaded from its file: metal and light are already baked into
// it, so it is drawn unlit, and the real screens are laid in its frames,
// undistorted, in their exact colours.
import {
  CanvasTexture, Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Quaternion, SRGBColorSpace, ShapeGeometry, Shape,
  TextureLoader, Vector3, type Object3D, type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { cropOf, FORWARD, type Surface } from "./pose";
import type { Focus } from "./spec";

/** The shape of the picture at the top of a product page. */
export const PAGE_ASPECT = 1.6;

/** How far the glass comes forward on the way in: past the hinges. */
const CLEAR = FORWARD - 0.02;

export interface Leaf {
  group: Object3D;
  /** The leaf's turn at rest. */
  turned: Quaternion;
  home: Vector3;
  /** The screen as the page draws it, where the leaf stands at rest. */
  surface: Surface;
  /** Height of the glass, for placing the name under it. */
  recess: number;
  /** At rest the metal shows its engraving and the screen waits. */
  engraved: boolean;
  /** How far an engraved leaf's screen has come through, 0 to 1. */
  reveal(t: number): void;
  /** 0 shows the close crop in the glass, 1 the page's own picture. */
  open(t: number): void;
  /** `edge` lifts the metal alone, over the screen's own level. */
  light(level: number, edge: number): void;
}

/** The screen's picture. Where a close crop runs past its foot, the
 * foot is carried on in the brand's paper, not in a smeared last row. */
async function texture(url: string, aniso: number, paper: string,
  shape: number, focus: Focus) {
  const img = (await new TextureLoader().loadAsync(url)).image as
    HTMLImageElement;
  const width = img.naturalWidth, height = img.naturalHeight;
  const rest = cropOf(width, height, shape, focus);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.ceil(height * Math.max(1, rest.y + rest.h));
  const g = canvas.getContext("2d");
  if (!g) throw new Error("walk-in: no 2d canvas");
  g.fillStyle = paper;
  g.fillRect(0, 0, width, canvas.height);
  g.drawImage(img, 0, 0);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = aniso;
  map.minFilter = LinearMipmapLinearFilter;
  return { map, width, height };
}

/** A flat screen with the glass's corner radius. */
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

type Shot = Awaited<ReturnType<typeof texture>>;

export interface Screen { url: string; focus: Focus }

/** The glass widens from its own shape to the page picture's, coming
 * clear of the frame, so the hand-over has no jump and no bare foot. */
function opener(screen: Mesh, shot: Shot, w: number, h: number,
  focus: Focus) {
  const { map, width, height } = shot;
  const drawn = height / (map.image as HTMLCanvasElement).height;
  return (t: number): void => {
    const aspect = w / h + (PAGE_ASPECT - w / h) * t;
    screen.scale.x = (h * aspect) / w;
    screen.position.z = 0.02 + CLEAR * Math.min(1, t * 3);
    const a = cropOf(width, height, aspect, focus),
      b = cropOf(width, height, aspect, null);
    const mix = (p: number, q: number) => p + (q - p) * t;
    const cw = mix(a.w, b.w), ch = mix(a.h, b.h);
    map.repeat.set(cw, ch * drawn);
    map.offset.set(mix(a.x, b.x), 1 - (mix(a.y, b.y) + ch) * drawn);
  };
}

function surfaceOf(mark: Object3D, w: number, h: number): Surface {
  mark.updateWorldMatrix(true, false);
  const q = mark.getWorldQuaternion(new Quaternion());
  const axis = (x: number, y: number, z: number) =>
    new Vector3(x, y, z).applyQuaternion(q);
  const centre = mark.getWorldPosition(new Vector3())
    .addScaledVector(axis(0, 0, 1), 0.02 + CLEAR);
  return { centre: centre.toArray(), right: axis(1, 0, 0).toArray(),
    up: axis(0, 1, 0).toArray(), normal: axis(0, 0, 1).toArray(),
    width: h * PAGE_ASPECT, height: h };
}

/** Small text on a turned screen blurs in a full mipmap step: read one
 * a little finer than the graphics card would pick. */
function sharp(m: MeshBasicMaterial): MeshBasicMaterial {
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "diffuseColor *= texture2D(map, vMapUv, -0.9);");
  };
  return m;
}

/** The baked parts of one leaf, drawn as they were rendered. */
function baked(group: Object3D): MeshBasicMaterial[] {
  const made: MeshBasicMaterial[] = [];
  group.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const old = o.material as MeshStandardMaterial;
    const m = new MeshBasicMaterial({ map: old.map, toneMapped: false,
      transparent: old.transparent, depthWrite: !old.transparent });
    old.dispose();
    o.material = m;
    made.push(m);
  });
  return made;
}

async function leafOf(root: Object3D, i: number, from: Screen,
  look: Look): Promise<Leaf> {
  const group = root.getObjectByName(`leaf${i}`);
  const mark = root.getObjectByName(`screen${i}`);
  if (!group || !mark) throw new Error(`walk-in: the model has no leaf ${i}`);
  const metal = baked(group);
  const w = mark.userData.w as number, h = mark.userData.h as number;
  const shot = await texture(from.url, look.aniso, look.paper, w / h,
    from.focus);
  const map = shot.map;
  const engraved = Boolean(mark.userData.engraved);
  const glass = sharp(new MeshBasicMaterial({ map, toneMapped: false,
    transparent: engraved }));
  const screen = new Mesh(rounded(w, h, 0.1), glass);
  mark.add(screen);
  const open = opener(screen, shot, w, h, from.focus);
  open(0);
  const reveal = (t: number): void => {
    glass.opacity = t;
    screen.visible = t > 0.002;
  };
  reveal(engraved ? 0 : 1);
  return { group, open, engraved, reveal, recess: h,
    home: group.position.clone(),
    turned: group.quaternion.clone(), surface: surfaceOf(mark, w, h),
    light: (level, edge) => {
      glass.color.setScalar(level);
      metal.forEach((m) => m.color.setScalar(level * edge));
    } };
}

/** Where the model was pictured from, and the folio's frame. */
export interface View {
  fov: number;
  box: [x: number, y: number, w: number, h: number];
}

type Folio = { root: Group; leaves: Leaf[]; view: View };

export interface Look { aniso: number; paper: string }

export async function loadFolio(glb: ArrayBuffer, screens: Screen[],
  look: Look): Promise<Folio> {
  const root = (await new GLTFLoader().parseAsync(glb, "")).scene;
  const view = root.getObjectByName("view")?.userData as View | undefined;
  if (!view?.box) throw new Error("walk-in: the model has no view");
  const shadow = root.getObjectByName("shadow");
  if (shadow) baked(shadow);
  root.updateMatrixWorld(true);
  const leaves: Leaf[] = [];
  for (const [i, from] of screens.entries()) {
    leaves.push(await leafOf(root, i, from, look));
  }
  return { root, leaves, view };
}

/** Frees every geometry, material and picture under a node. */
export function freeAll(node: Object3D): void {
  node.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as MeshBasicMaterial[]) {
      m.map?.dispose();
      m.dispose();
    }
  });
}
