/**
 * The objects of the scene. One tower per product on a shared slab: a
 * live product is an ink tower trimmed in the highlighter, lit, with its
 * real screen in front of it; a product still to come is a dashed outline
 * in silhouette. The palette is the site's own (LEDGER 4if): ink, paper,
 * the highlighter, and tints of ink for the slab and the silhouettes.
 */
import {
  AmbientLight,
  Fog,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  DirectionalLight,
  EdgesGeometry,
  GridHelper,
  Group,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SRGBColorSpace,
  TextureLoader,
  type Material,
  type Scene,
} from "three";

export interface Item {
  id: string;
  live: boolean;
  screen: string | null;
}

export interface Built {
  /** Where each tower stands (x), in item order. */
  towers: Group[];
  lights: PointLight[];
  /** Dashed outlines and fills of the products still to come. */
  soon: Material[];
}

const INK = 0x10151c;
const MARK = 0xf7c948;
const SLAB = 0xe9edf1;
const SILHOUETTE = 0xdde2e8;

/** Block widths and height shares of a tower, varied a little per seed. */
function layers(seed: number): { w: number; h: number }[] {
  const wide = 1 - (seed % 3) * 0.06;
  return [
    { w: wide, h: 0.4 },
    { w: wide * 0.78, h: 0.28 },
    { w: wide * 0.58, h: 0.2 },
    { w: wide * 0.34, h: 0.12 },
  ];
}

function tower(item: Item, seed: number, size: number, edge: Material): Group {
  const g = new Group();
  let y = 0;
  for (const l of layers(seed)) {
    const h = size * 2.1 * l.h;
    const geo = new BoxGeometry(size * l.w, h, size * l.w);
    const mat = item.live
      ? new MeshStandardMaterial({
          color: INK,
          roughness: 0.55,
          metalness: 0.1,
        })
      : new MeshBasicMaterial({
          color: SILHOUETTE,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        });
    const block = new Mesh(geo, mat);
    block.position.y = y + h / 2;
    const lines = new LineSegments(new EdgesGeometry(geo), edge);
    lines.position.copy(block.position);
    if (!item.live) lines.computeLineDistances();
    g.add(block, lines);
    y += h;
  }
  return g;
}

/** A soft round shadow under a tower, drawn once on a tiny canvas. */
function shade(size: number): Mesh {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  if (x !== null) {
    const r = x.createRadialGradient(32, 32, 4, 32, 32, 32);
    r.addColorStop(0, "rgba(16,21,28,0.35)");
    r.addColorStop(1, "rgba(16,21,28,0)");
    x.fillStyle = r;
    x.fillRect(0, 0, 64, 64);
  }
  const m = new Mesh(
    new CircleGeometry(size * 1.15, 24),
    new MeshBasicMaterial({
      map: new CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.01;
  return m;
}

/** The product's real screen, framed, standing in front of its tower. */
function screenPlane(url: string, onLoad: () => void): Group {
  const g = new Group();
  const tex = new TextureLoader().load(url, (t) => {
    const img = t.image as { width: number; height: number };
    fitScreen(g, img.width / img.height);
    onLoad();
  });
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  const w = 3.7;
  const plane = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: tex }),
  );
  const frame = new Mesh(
    new BoxGeometry(1, 1, 0.06),
    new MeshStandardMaterial({ color: INK, roughness: 0.5 }),
  );
  frame.position.z = -0.04;
  g.userData = { plane, frame, w };
  g.add(frame, plane);
  return g;
}

/** Sets the screen's size from the picture's own proportions. */
function fitScreen(g: Group, aspect: number): void {
  const { plane, frame, w } = g.userData as {
    plane: Mesh;
    frame: Mesh;
    w: number;
  };
  plane.scale.set(w, w / aspect, 1);
  frame.scale.set(w + 0.12, w / aspect + 0.12, 1);
}

export function build(scene: Scene, items: Item[], redraw: () => void): Built {
  scene.add(new AmbientLight(0xffffff, 1.15));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 9, 7);
  scene.add(sun);

  const slab = new Mesh(
    new BoxGeometry(60, 0.3, 40),
    new MeshStandardMaterial({ color: SLAB, roughness: 0.9 }),
  );
  slab.position.y = -0.15;
  const grid = new GridHelper(60, 60, 0xc3cad3, 0xd5dbe2);
  scene.fog = new Fog(0xf4f6f8, 16, 42);
  scene.add(slab, grid);

  const live = items.filter((i) => i.live);
  const rest = items.filter((i) => !i.live);
  const built: Built = { towers: [], lights: [], soon: [] };
  items.forEach((item, seed) => {
    const row = item.live ? live : rest;
    const n = row.indexOf(item);
    const step = item.live ? 4.9 : 3.4;
    const x = (n - (row.length - 1) / 2) * step;
    const size = item.live ? 1.5 : 1.1;
    const edge = item.live
      ? new LineBasicMaterial({ color: MARK })
      : new LineDashedMaterial({
          color: INK,
          dashSize: 0.14,
          gapSize: 0.1,
          transparent: true,
          opacity: 0.6,
        });
    const t = tower(item, seed, size, edge);
    t.position.set(x, 0, item.live ? 0 : -6.5);
    t.add(shade(size));
    if (!item.live) addSoon(t, edge, built);
    if (item.live) addLive(t, item, size, built, redraw);
    scene.add(t);
    built.towers.push(t);
  });
  return built;
}

function addLive(
  t: Group,
  item: Item,
  size: number,
  built: Built,
  redraw: () => void,
): void {
  const light = new PointLight(MARK, 10, 9);
  light.position.set(0, size * 2.6, size * 0.6);
  t.add(light);
  built.lights.push(light);
  if (item.screen === null) return;
  const shot = screenPlane(item.screen, redraw);
  shot.position.set(0, 1.55, size * 0.95 + 0.6);
  shot.rotation.x = -0.1;
  t.add(shot);
}

/** Remembers each silhouette material's own opacity, so the scene can
 * bring the products still to come up from faint to full. */
function addSoon(t: Group, edge: Material, built: Built): void {
  const mats = [edge];
  for (const c of t.children) {
    const m = (c as Mesh).material as Material | undefined;
    if (m !== undefined) mats.push(m);
  }
  for (const m of mats) {
    m.userData.base = m.opacity;
    built.soon.push(m);
  }
}
