// The studio the folio stands in: softboxes for image-based light, a
// dark floor that mirrors a little, and soft contact shadow. No file
// is loaded: the light is built here from the brand's ink.
import {
  BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group,
  Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene,
  SRGBColorSpace, WebGLRenderer, type Object3D, type Texture,
} from "three";

function panel(w: number, h: number, power: number, tint: string,
  at: [number, number, number]): Mesh {
  const m = new MeshBasicMaterial({ color: new Color(tint)
    .multiplyScalar(power) });
  const p = new Mesh(new PlaneGeometry(w, h), m);
  p.position.set(...at);
  p.lookAt(0, 1, 0);
  return p;
}

/** Image-based light: one soft key high on the side, a long strip
 * above and a cool rim behind. */
export function studioLight(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  room.add(new Mesh(new BoxGeometry(30, 30, 30),
    new MeshBasicMaterial({ color: 0x1d2027, side: BackSide })));
  // even from side to side, so the three leaves read as one metal
  room.add(panel(30, 6, 1.3, "#d2d6de", [0, 7, 11]),
    panel(12, 3, 2.6, "#fff8ee", [0, 9, 6]),
    panel(20, 0.7, 3, "#ffffff", [0, 8, 1]),
    panel(30, 4, 1.2, "#b4bac4", [0, 1.5, 11]),
    panel(30, 4, 0.55, "#979da8", [0, -2.5, 10]),
    panel(2, 9, 1.4, "#dfe5f0", [11, 3, 3]),
    panel(2, 9, 1.4, "#dfe5f0", [-11, 3, 3]));
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.035).texture;
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return env;
}

export function keyLight(): DirectionalLight {
  const key = new DirectionalLight(0xfff2df, 1.1);
  key.position.set(-1, 7, 4);
  return key;
}

function fade(stops: [number, string][], radial: boolean): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) throw new Error("walk-in: no 2d canvas");
  const grad = radial ? g.createRadialGradient(128, 128, 0, 128, 128, 128) :
    g.createLinearGradient(0, 0, 0, 256);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const sheet = (map: CanvasTexture, w: number, d: number, y: number,
  order: number): Mesh => {
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.renderOrder = order;
  return m;
};

/** The mirrored folio under a veil of ink, and its contact shadow. */
export function floor(model: Object3D, ink: string): Group {
  const g = new Group();
  const mirror = model.clone(true);
  mirror.scale.y = -1;
  // the floor mirrors the metal only: close up, a mirrored screen reads
  // as a second, upside-down page
  mirror.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshBasicMaterial) {
      o.visible = false;
    }
  });
  const rgb = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16));
  const a = (v: number) => `rgba(${rgb.join(",")},${v})`;
  const veil = sheet(fade([[0, a(0.955)], [0.3, a(0.975)], [0.55, a(1)],
    [0.8, a(1)], [1, a(0)]], true), 30, 14, 0.001, 1);
  const shadow = sheet(fade([[0, "rgba(0,0,0,0.75)"],
    [0.55, "rgba(0,0,0,0.45)"], [1, "rgba(0,0,0,0)"]], true),
    7.6, 1.5, 0.002, 2);
  shadow.position.z = -0.15;
  // the soft pool of light on the floor in front of the folio
  const pool = sheet(fade([[0, "rgba(128,140,160,0.3)"],
    [0.6, "rgba(128,140,160,0.13)"], [1, "rgba(120,132,152,0)"]], true),
    9, 2.6, 0.0015, 2);
  pool.position.z = 0.6;
  g.add(mirror, veil, pool, shadow);
  return g;
}
