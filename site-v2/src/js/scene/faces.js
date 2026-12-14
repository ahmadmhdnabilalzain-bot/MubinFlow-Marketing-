// Textures for the panels: the real product screens, and the name
// plates of the products that are not live yet.
import { CanvasTexture, SRGBColorSpace, TextureLoader } from "three";

export function loadScreen(src, renderer) {
  return new Promise((resolve, reject) => {
    new TextureLoader().load(src, (tex) => {
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      resolve(tex);
    }, undefined, reject);
  });
}

/** A dark plate with the product name and a "Coming soon" mark. */
export function namePlate({ name, mark, rtl, pal, size = 1024 }) {
  const w = size;
  const h = Math.round(size * 0.68);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d");
  const css = (col) => `#${col.getHexString()}`;
  x.fillStyle = css(pal.ink2);
  x.fillRect(0, 0, w, h);
  x.strokeStyle = css(pal.soft);
  x.globalAlpha = 0.35;
  x.lineWidth = 3;
  x.strokeRect(36, 36, w - 72, h - 72);
  x.globalAlpha = 1;
  x.direction = rtl ? "rtl" : "ltr";
  x.textAlign = rtl ? "right" : "left";
  const pad = rtl ? w - 90 : 90;
  const font = rtl ? '"IBM Plex Sans Arabic"' : '"Montserrat Variable"';
  x.fillStyle = css(pal.paper);
  const px = fitSize(x, name, w - 180, font, rtl);
  x.font = `${rtl ? 600 : 800} ${px}px ${font}`;
  x.textBaseline = "alphabetic";
  x.fillText(name, pad, h * 0.58);
  x.fillStyle = css(pal.soft);
  x.font = `600 40px ${font}`;
  x.fillText(mark, pad, h * 0.58 + 90);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function fitSize(x, text, maxW, font, rtl) {
  let s = 150;
  for (; s > 40; s -= 6) {
    x.font = `${rtl ? 600 : 800} ${s}px ${font}`;
    if (x.measureText(text).width <= maxW) break;
  }
  return s;
}
