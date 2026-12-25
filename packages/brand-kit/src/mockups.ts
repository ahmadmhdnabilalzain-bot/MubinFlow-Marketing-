// Mock-up scenes for the kit: the logo on a card, a bag, a shirt and
// a box, drawn flat in the kit's own palette and written as PNG under
// `mockups/`. The scene list follows the recipes of packages/
// mockup-studio (card, bag, garment, box); these are the flat
// versions that the kit can build without a browser. The count is held
// at the job's image cap. The Arabic lockup is set right to left and
// is never mirrored: the mark stays on the right of the Arabic.
import { type Check, palettePng } from "./checks";
import { hexToRgb } from "./colour";
import { mixHex } from "./device";
import { type Box, bbox, union } from "./geometry";
import type { Made } from "./kit-files";
import { type Placed, fitLockup, poly, rrect, turn } from "./mockup-shapes";
import { type Image, type Layer, decodePng, encodePng, render }
  from "./raster";
import { BLACK, WHITE, groundHex, hexOf } from "./svg";
import type { Identity, LockupName } from "./types";

/** Why the kit writes none of these scenes (5ad, 4sf, 4tn). */
export const MOCKUP_REFUSED = {
  reason: "these scenes are objects drawn in code, which no client gets",
  next: "ask the picture seat for the mark on a real photograph of " +
    "each object, or print it on a supplied 3D model",
};

/** Scenes a kit may carry: the job's image cap for mock-ups. */
export const MOCKUP_CAP = 4;
export const MOCKUP_W = 1600, MOCKUP_H = 1000;

export type Scene = { name: string; layers: Layer[]; logos: Placed[];
  ground: string };
type Maker = (id: Identity, ground: string) => Scene;

const rect = (x: number, y: number, w: number, h: number): Box =>
  ({ x0: x, y0: y, x1: x + w, y1: y + h });
const shade = (ground: string, ink: string, t: number) =>
  ({ hex: mixHex(ground, ink, t) });
const hasArabic = (id: Identity) => id.wordmark.arabic !== undefined;

function cardScene(id: Identity, ground: string): Scene {
  const ink = hexOf(id, id.ink), ar: LockupName = hasArabic(id) ?
    "arabic" : "stacked";
  const a = fitLockup(id, "horizontal", "reversed", rect(120, 330, 640,
    380), 0.62, ink, -8);
  const b = fitLockup(id, ar, "colour", rect(840, 300, 640, 380), 0.62,
    WHITE, 6);
  const card = (r: Box, fill: string, deg: number): Layer[] => [
    ...(fill === WHITE ? [{ hex: mixHex(WHITE, ground, 0.5),
      cmds: turn(rrect(r.x0 - 4, r.y0 - 4, 648, 388, 16), deg, r.x0 + 320,
        r.y0 + 190) }] : [{ ...shade(ground, ink, 0.22),
      cmds: turn(rrect(r.x0 + 14, r.y0 + 20, 640, 380, 14), deg,
        r.x0 + 334, r.y0 + 210) }]),
    { hex: fill, cmds: turn(rrect(r.x0, r.y0, 640, 380, 14), deg,
      r.x0 + 320, r.y0 + 190) }];
  return { name: "card", ground, logos: [a, b], layers: [
    ...card(rect(120, 330, 640, 380), ink, -8), ...a.layers,
    ...card(rect(840, 300, 640, 380), WHITE, 6), ...b.layers] };
}

function bagScene(id: Identity, ground: string): Scene {
  const ink = hexOf(id, id.ink), x = 480, y = 250, w = 640, h = 640;
  const handle = (dx: number): Layer => ({ hex: BLACK,
    cmds: poly([[x + w * dx - 70, y + 20], [x + w * dx - 40, y - 150],
      [x + w * dx + 40, y - 150], [x + w * dx + 70, y + 20],
      [x + w * dx + 46, y + 20], [x + w * dx + 22, y - 110],
      [x + w * dx - 22, y - 110], [x + w * dx - 46, y + 20]]) });
  const logo = fitLockup(id, "stacked", "reversed", rect(x, y + 120, w,
    h - 240), 0.6, ink);
  return { name: "bag", ground, logos: [logo], layers: [
    { ...shade(ground, ink, 0.2), cmds: rrect(x - 60, y + h - 20, w + 180,
      60, 30) }, handle(0.3), handle(0.7),
    { hex: ink, cmds: rrect(x, y, w, h, 10) },
    { hex: mixHex(ink, WHITE, 0.14), cmds: rrect(x, y, w, 56, 10) },
    { hex: BLACK, cmds: poly([[x + w, y + 20],
      [x + w + 90, y + 70], [x + w + 90, y + h - 20], [x + w, y + h]]) },
    ...logo.layers] };
}

function shirtScene(id: Identity, ground: string): Scene {
  const ink = hexOf(id, id.ink), cx = 800;
  const body = poly([[cx - 190, 180], [cx - 60, 150], [cx + 60, 150],
    [cx + 190, 180], [cx + 430, 330], [cx + 340, 470], [cx + 250, 420],
    [cx + 250, 880], [cx - 250, 880], [cx - 250, 420], [cx - 340, 470],
    [cx - 430, 330]]);
  const logo = fitLockup(id, "mark", "reversed", rect(cx - 90, 330, 180,
    180), 1, ink);
  return { name: "shirt", ground, logos: [logo], layers: [
    { ...shade(ground, ink, 0.18), cmds: rrect(cx - 280, 872, 560, 36, 18) },
    { hex: ink, cmds: body },
    { hex: WHITE, cmds: rrect(cx - 78, 140, 156, 52, 26) },
    { hex: ground, cmds: rrect(cx - 62, 128, 124, 52, 26) }, ...logo.layers] };
}

function boxScene(id: Identity, ground: string): Scene {
  const ink = hexOf(id, id.ink), x = 360, y = 330, w = 720, h = 460;
  const dx = 190, dy = 120;
  const name: LockupName = hasArabic(id) ? "bilingual" : "horizontal";
  const logo = fitLockup(id, name, "colour", rect(x, y, w, h), 0.58, WHITE);
  return { name: "box", ground, logos: [logo], layers: [
    { ...shade(ground, ink, 0.2), cmds: poly([[x - 20, y + h + 12],
      [x + w + dx + 60, y + h - dy + 12], [x + w + dx + 60, y + h - dy + 52],
      [x - 20, y + h + 52]]) },
    { hex: ink, cmds: poly([[x, y], [x + dx, y - dy], [x + w + dx, y - dy],
      [x + w + dx, y + h - dy], [x + w, y + h], [x, y + h]]) },
    { hex: WHITE, cmds: rrect(x + 7, y + 8, w - 14, h - 15, 0) },
    { hex: WHITE, cmds: poly([[x + 15, y - 6], [x + w - 8, y - 6],
      [x + w + dx - 10, y - dy + 7], [x + dx + 8, y - dy + 7]]) },
    ...logo.layers] };
}

export const SCENES: { name: string; make: Maker }[] = [
  { name: "card", make: cardScene }, { name: "bag", make: bagScene },
  { name: "shirt", make: shirtScene }, { name: "box", make: boxScene }];

/** Every scene of a brand, drawn on the paper ground. */
export function mockupScenes(id: Identity): Scene[] {
  if (SCENES.length > MOCKUP_CAP) {
    throw new Error(`mock-ups: ${SCENES.length} scenes, cap ${MOCKUP_CAP}`);
  }
  return SCENES.map((s) => s.make(id, groundHex(id, "colour")));
}

export const scenePng = (s: Scene): Image =>
  render(s.layers, MOCKUP_W, MOCKUP_H, MOCKUP_W, MOCKUP_H, s.ground);

/** Pixels in the logo's box that differ from the surface it sits on. */
export function logoInk(im: Image, p: Placed): number {
  const f = hexToRgb(p.fill);
  let n = 0;
  for (let y = Math.max(0, Math.floor(p.box.y0));
    y < Math.min(im.h, Math.ceil(p.box.y1)); y++) {
    for (let x = Math.max(0, Math.floor(p.box.x0));
      x < Math.min(im.w, Math.ceil(p.box.x1)); x++) {
      const o = (y * im.w + x) * 4;
      const d = Math.abs(im.data[o]! - f[0]) + Math.abs(im.data[o + 1]! -
        f[1]) + Math.abs(im.data[o + 2]! - f[2]);
      if (d > 90) n++;
    }
  }
  return n;
}

/** The part's box with the scene's turn undone. */
function flat(ls: Layer[] | undefined, p: Placed): Box | null {
  if (!ls?.length) return null;
  const cx = (p.box.x0 + p.box.x1) / 2, cy = (p.box.y0 + p.box.y1) / 2;
  return union(ls.map((l) => bbox(turn(l.cmds, -p.deg, cx, cy))));
}

/** Arabic is right to left when, with the turn undone, the mark of the
 * Arabic lockup is on the right, and in the bilingual lockup the Arabic
 * line ends at the right edge, level with or past the Latin line. */
export function arabicRtl(p: Placed): boolean {
  const a = flat(p.parts.arabic, p), m = flat(p.parts.mark, p);
  const l = flat(p.parts.latin, p);
  if (!a) return true;
  if (p.name === "arabic") return !m || (m.x0 + m.x1) > (a.x0 + a.x1);
  return !l || a.x1 >= l.x1 - 1;
}

function sceneChecks(id: Identity, path: string, png: Buffer,
  s: Scene): Check[] {
  const im = decodePng(png), bad: string[] = [];
  for (const p of s.logos) {
    const area = (p.box.x1 - p.box.x0) * (p.box.y1 - p.box.y0);
    if (logoInk(im, p) < area * 0.02) {
      bad.push(`${path}: the ${p.name} lockup is not visible`);
    }
    if (!arabicRtl(p)) bad.push(`${path}: Arabic is not right to left`);
  }
  return [palettePng(id, path, png, { w: MOCKUP_W, h: MOCKUP_H,
    ground: true }), { name: "mockup-logo", ok: bad.length === 0,
    detail: bad.length ? bad : [`${path}: logo shown, Arabic right to left`] }];
}

export function mockupFiles(id: Identity): Made[] {
  return mockupScenes(id).map((s) => {
    const path = `mockups/${id.slug}-${s.name}.png`;
    const png = encodePng(scenePng(s));
    return { path, bytes: png, checks: sceneChecks(id, path, png, s) };
  });
}

export const mockupPaths = (slug: string): string[] =>
  SCENES.map((s) => `mockups/${slug}-${s.name}.png`);
