// Android adaptive-icon layers and iOS icon files from the mark alone.
// Android: a 108 dp canvas whose visible window is a circle of about
// 66 dp, so the mark stays inside radius 33 dp; the foreground, the
// background and a one-colour layer for themed icons are files of
// their own (xxxhdpi: 4 px per dp). iOS: opaque squares, no rounded
// corners (the system rounds them), plus square SVG layers.
import { type Check } from "./checks";
import { markInCircle, rectPath, squareSvg } from "./art";
import { toD } from "./geometry";
import { iconImage } from "./icons";
import type { Made } from "./kit-files";
import { type Image, encodePng, render } from "./raster";
import { groundHex } from "./svg";
import { MAIN, masterFor, pickVector } from "./masters";
import type { Identity } from "./types";
import { palettePng } from "./checks";

export const ANDROID_DP = 108, ANDROID_SAFE_DP = 66, DENSITY = 4;
export const IOS_SIZES = [1024, 180, 167, 152, 120, 87, 80, 60, 58, 40,
  29, 20];
const R = ANDROID_SAFE_DP / 2 / ANDROID_DP * 0.97;   // inside the window

export const androidXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@mipmap/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
  <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
`;

/** Pixels that carry artwork and lie outside a circle: a count. */
export function outsideCircle(im: Image, radius: number): number {
  let n = 0;
  const c = (im.w - 1) / 2;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    if (im.data[(y * im.w + x) * 4 + 3]! > 8 &&
      Math.hypot(x - c, y - c) > radius) n++;
  }
  return n;
}

export function androidChecks(path: string, im: Image,
  kind: "foreground" | "monochrome" | "background"): Check {
  const bad: string[] = [];
  const side = ANDROID_DP * DENSITY;
  if (im.w !== side || im.h !== side) bad.push(`${im.w}x${im.h}`);
  if (kind === "background") {
    for (let i = 0; i < im.w * im.h; i++) {
      if (im.data[i * 4 + 3] !== 255) { bad.push("not opaque"); break; }
    }
  } else {
    const out = outsideCircle(im, (ANDROID_SAFE_DP / 2) * DENSITY + 1.5);
    if (out) bad.push(`${out} pixels outside the 66 dp safe circle`);
    if (im.data[3] !== 0) bad.push("the corner is not transparent");
  }
  return { name: "android-layer", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${path}: ${b}`) :
      [`${path}: 108 dp at xxxhdpi, inside the safe circle`] };
}

function androidFiles(id: Identity): Made[] {
  const s = ANDROID_DP, px = s * DENSITY, out: Made[] = [];
  const fg = markInCircle(id, R, s, "colour", px, true);
  const mono = markInCircle(id, R, s, "black", px, true);
  const vm = pickVector(id, [px]).master;
  const bgHex = groundHex(id, "colour");
  const bg = [{ cmds: rectPath(s), hex: bgHex }];
  const svg = (name: string, ls: typeof fg, t: string,
    master = vm): Made =>
    ({ path: `app/android/${name}.svg`, checks: [], master,
      bytes: Buffer.from(squareSvg(`${id.name} ${t}`, s, ls, toD)) });
  out.push(svg("ic_launcher_foreground", fg, "foreground"),
    svg("ic_launcher_monochrome", mono, "monochrome"),
    svg("ic_launcher_background", bg, "background", MAIN));
  const fgPx = markInCircle(id, R, s, "colour", px);
  const monoPx = markInCircle(id, R, s, "black", px);
  const png = (name: string, ls: typeof fg,
    kind: "foreground" | "monochrome" | "background"): Made => {
    const im = render(ls.map((l) => ({ cmds: l.cmds, hex: l.hex })),
      s, s, px, px);
    const path = `app/android/${name}-432.png`;
    return { path, bytes: encodePng(im), master: masterFor(id, px),
      checks: [androidChecks(path, im, kind)] };
  };
  out.push(png("ic_launcher_foreground", fgPx, "foreground"),
    png("ic_launcher_monochrome", monoPx, "monochrome"),
    png("ic_launcher_background", bg, "background"));
  out.push({ path: "app/android/ic_launcher.xml", checks: [],
    bytes: Buffer.from(androidXml) });
  return out;
}

function iosFiles(id: Identity): Made[] {
  const out: Made[] = [];
  for (const px of IOS_SIZES) {
    const path = `app/ios/AppIcon-${px}.png`;
    const png = encodePng(iconImage(id, px, 0.12));
    out.push({ path, bytes: png, master: masterFor(id, px),
      checks: [palettePng(id, path, png, { w: px, h: px, ground: true })] });
  }
  const s = 1024;
  const layer = (name: string, ls: ReturnType<typeof markInCircle>,
    t: string, master = MAIN): Made => ({
    path: `app/ios/icon-composer/${name}.svg`, checks: [], master,
    bytes: Buffer.from(squareSvg(`${id.name} ${t}`, s, ls, toD)) });
  out.push(layer("background", [{ cmds: rectPath(s),
    hex: groundHex(id, "colour") }], "background"),
  layer("foreground", markInCircle(id, 0.34, s, "colour", s, true),
    "foreground", pickVector(id, [s]).master));
  return out;
}

export function appIconFiles(id: Identity): Made[] {
  return [...androidFiles(id), ...iosFiles(id)];
}

