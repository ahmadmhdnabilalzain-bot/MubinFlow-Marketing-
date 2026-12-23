// Runs inside the page: mounts a device, keeps one canvas texture on
// its screen, redraws that canvas with the recording frame it is
// handed, and paints the studio. The pure fit sum is the package's own.
import * as THREE from "three";
import { marketingNormalise } from "../../mockup-studio/src/controls";
import { marketingModel } from "../../mockup-studio/src/models/index";
import { marketingDispose, marketingPaint, marketingStudio, type Studio }
  from "../../mockup-studio/src/stage";
import { screenFitRect, type ScreenFit } from "../src/fit";

const EDGE = 1280;
let studio: Studio | null = null;
let current = "";
let screen: HTMLCanvasElement;
let tex: THREE.CanvasTexture;

function open(id: string) {
  if (studio) marketingDispose(studio);
  const model = marketingModel(id);
  const a = model.aspect;
  screen = document.createElement("canvas");
  screen.width = Math.round(a >= 1 ? EDGE : EDGE * a);
  screen.height = Math.round(a >= 1 ? EDGE / a : EDGE);
  tex = new THREE.CanvasTexture(screen);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  studio = marketingStudio(document.createElement("canvas"), model, tex);
  current = id;
  return studio;
}

const decode = (bytes: string) => new Promise<HTMLImageElement>(
  (ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => bad(new Error("a recording frame is unreadable"));
    i.src = bytes;
  });

/** One picture: device, settings, size, and the frame on the screen
 * (a data URL of a JPEG). Returns a data URL. */
async function shoot(id: string, raw: Record<string, unknown>, width: number,
  height: number, type: string, frame: string, fit: ScreenFit,
  bars = "#000000"): Promise<string> {
  const st = studio && current === id ? studio : open(id);
  const img = await decode(frame);
  const r = screenFitRect(img.naturalWidth, img.naturalHeight,
    screen.width, screen.height, fit);
  const x = screen.getContext("2d")!;
  x.fillStyle = bars; x.fillRect(0, 0, screen.width, screen.height);
  x.drawImage(img, r.sx, r.sy, r.sw, r.sh, r.dx, r.dy, r.dw, r.dh);
  tex.needsUpdate = true;
  marketingPaint(st, { width, height,
    settings: marketingNormalise(raw) });
  return st.renderer.domElement.toDataURL(type, 0.92);
}

/** The colour of one pixel of a picture (data URL), as r, g, b, a. */
async function pixel(url: string, px: number, py: number) {
  const i = await decode(url);
  const c = document.createElement("canvas");
  c.width = i.naturalWidth; c.height = i.naturalHeight;
  const x = c.getContext("2d")!;
  x.drawImage(i, 0, 0);
  return Array.from(x.getImageData(px, py, 1, 1).data);
}

(globalThis as unknown as { LIVE: object }).LIVE = { shoot, pixel };
