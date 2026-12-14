// The fixed palette, read from the CSS tokens so there is one source.
// A 1x1 canvas turns whatever colour syntax the build left in the CSS
// (oklch, lab or hex) into sRGB bytes.
import { Color } from "three";

let ctx = null;

export function token(name) {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name).trim();
  if (!raw) throw new Error(`token ${name} is empty`);
  ctx = ctx || document.createElement("canvas").getContext("2d",
    { willReadFrequently: true });
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, "srgb");
}

export const palette = () => ({
  ink: token("--ink"), ink2: token("--ink-2"), paper: token("--paper"),
  mark: token("--mark"), soft: token("--on-ink-2"),
});
