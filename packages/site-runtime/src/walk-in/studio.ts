// The studio the folio stands in: softboxes for image-based light, a
// dark floor that mirrors a little, and soft contact shadow. No file
// is loaded: the light is built here from the brand's ink.
import {
  BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group,
  Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, PointLight, Scene,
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
    new MeshBasicMaterial({ color: 0x1f1f21, side: BackSide })));
  // even from side to side, so the three leaves read as one metal
  room.add(panel(30, 6, 1.3, "#d5d8df", [0, 7, 11]),
    panel(12, 3, 1.8, "#f1f2f6", [0, 9, 6]),
    panel(20, 0.7, 3, "#ffffff", [0, 8, 1]),
    panel(30, 4, 1.2, "#bbc0c9", [0, 1.5, 11]),
    panel(30, 4, 0.75, "#9da2ac", [0, -2.5, 10]),
    panel(2, 9, 2.4, "#dbe0e8", [11, 3, 3]),
    panel(2, 9, 2.4, "#dbe0e8", [-11, 3, 3]));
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

/** One soft key high on the left: the near leaf is brightest and the
 * light falls away across the folio. */
export function keyLight(): Group {
  const sun = new DirectionalLight(0xf2f3f7, 0.5);
  sun.position.set(-1, 7, 4);
  const near = new PointLight(0xf0f2f8, 11, 0, 2);
  near.position.set(-3.4, 2.7, 1.6);
  return new Group().add(sun, near);
}

/** The ink behind the folio, lifting a little toward the horizon. */
export function backdrop(ink: string): CanvasTexture {
  return fade([[0, ink], [0.4, ink], [0.68, "#151a22"], [0.85, ink],
    [1, ink]], false);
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
  const veil = sheet(fade([[0, a(0.92)], [0.3, a(0.975)], [0.55, a(1)],
    [0.8, a(1)], [1, a(0)]], true), 30, 14, 0.001, 1);
  const shadow = sheet(fade([[0, "rgba(0,0,0,0.92)"],
    [0.55, "rgba(0,0,0,0.65)"], [1, "rgba(0,0,0,0)"]], true),
    7.2, 1.1, 0.002, 2);
  shadow.position.z = -0.15;
  // the soft pool of light on the floor in front of the folio
  const pool = sheet(fade([[0, "rgba(128,140,160,0.2)"],
    [0.6, "rgba(128,140,160,0.09)"], [1, "rgba(120,132,152,0)"]], true),
    9, 2.6, 0.0015, 2);
  pool.position.z = 0.6;
  g.add(mirror, veil, pool, shadow);
  return g;
}
