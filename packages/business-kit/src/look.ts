// Visual helpers shared by the profile, the deck and the card print:
// the brand device as a picture, and a photograph as a data address.
import { type DeviceKind, type Identity, deviceShapes, encodePng,
  place, renderLayers } from "@payroll/marketing-brand-kit";
import type { Item } from "./typeset";

/** The brand device as a PNG, tone on tone against `ground`. */
export function devicePng(id: Identity, kind: DeviceKind, w: number,
  h: number, ground: string, strength = 0.16): Buffer {
  const im = renderLayers(deviceShapes(id, kind, w, h, ground, strength),
    w, h, w, h, ground);
  return encodePng(im);
}

export const dataUri = (mime: string, b: Buffer | Uint8Array): string =>
  `data:${mime};base64,${Buffer.from(b).toString("base64")}`;

import { type Lang } from "./types";
import { lockupFor } from "./design";

/** The lockup in one colour as a PNG with a clear ground, `h` px high. */
export function lockupPng(id: Identity, lang: Lang, h: number,
  hex: string): { bytes: Buffer; w: number; h: number } {
  const lk = lockupFor(id, lang), k = h / lk.height;
  const w = Math.ceil(lk.width * k);
  const layers = lk.items.map((i) => ({ cmds: place(i.cmds, k, 0, 0), hex }));
  return { bytes: encodePng(renderLayers(layers, w, h, w, h)), w, h };
}

/** The device as filled outlines on a page, from (x, y), in points. */
export function deviceItems(id: Identity, kind: DeviceKind, x: number,
  y: number, w: number, h: number, ground: string, strength = 0.16): Item[] {
  return deviceShapes(id, kind, w, h, ground, strength).map((s) => ({
    cmds: place(s.cmds, 1, x, y), hex: s.hex }));
}
