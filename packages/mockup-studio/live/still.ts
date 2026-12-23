// Runs inside the page: the client's own picture printed on a recipe,
// posed and lit, painted at the size asked. One studio per recipe.
import * as THREE from "three";
import { marketingModel } from "../src/models/index";
import { marketingDispose, marketingPaint, marketingStudio, type Studio }
  from "../src/stage";
import { screenFitRect } from "../../mockup-screen/src/fit";

const EDGE = 1280;
let studio: Studio | null = null;
let current = "";
let face: HTMLCanvasElement;
let tex: THREE.CanvasTexture;

function open(id: string) {
  if (studio) marketingDispose(studio);
  const a = marketingModel(id).aspect;
  face = document.createElement("canvas");
  face.width = Math.round(a >= 1 ? EDGE : EDGE * a);
  face.height = Math.round(a >= 1 ? EDGE / a : EDGE);
  tex = new THREE.CanvasTexture(face);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  studio = marketingStudio(document.createElement("canvas"),
    marketingModel(id), tex);
  current = id;
  return studio;
}

const decode = (url: string) => new Promise<HTMLImageElement>((ok, bad) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => bad(new Error("the design picture is unreadable"));
  i.src = url;
});

/** One picture: recipe, settings, size and the design (a data URL).
 * The design fills the printed face (cover) and is never stretched.
 * Returns a data URL. */
async function shoot(id: string, raw: Record<string, unknown>,
  width: number, height: number, design: string): Promise<string> {
  const st = studio && current === id ? studio : open(id);
  const img = await decode(design);
  const r = screenFitRect(img.naturalWidth, img.naturalHeight,
    face.width, face.height, "cover");
  const x = face.getContext("2d")!;
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, face.width, face.height);
  x.drawImage(img, r.sx, r.sy, r.sw, r.sh, r.dx, r.dy, r.dw, r.dh);
  tex.needsUpdate = true;
  marketingPaint(st, { width, height, settings: raw as never });
  return st.renderer.domElement.toDataURL("image/png");
}

(globalThis as unknown as { LIVE: object }).LIVE = { shoot };
