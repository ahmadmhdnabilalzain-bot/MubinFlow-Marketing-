// A layer's source as a texture (or a flat colour), ready to sample:
// pictures upload once, video again at each frame, text is drawn once
// on a canvas, a solid needs no texture.
import { parseColour, type Rgba } from "./colour";
import { texture } from "./gl-util";
import type { Size } from "./sizing";
import type { SourceSpec } from "./types";

export type Prepared = { tex: WebGLTexture | null; size: Size;
  colour: Rgba | null; refresh: () => void };

/** Draws text on a canvas just big enough for it. */
export function textCanvas(s: Extract<SourceSpec, { kind: "text" }>):
HTMLCanvasElement {
  const px = s.size ?? 96;
  const font = `${s.weight ?? 700} ${px}px ${s.family ?? "sans-serif"}`;
  const lines = s.text.split("\n");
  const c = document.createElement("canvas");
  const x = c.getContext("2d")!;
  x.font = font;
  const pad = Math.ceil(px * 0.25);
  const wide = Math.max(...lines.map((l) => x.measureText(l).width));
  c.width = Math.ceil(wide) + pad * 2;
  c.height = Math.ceil(lines.length * px * 1.3) + pad * 2;
  x.font = font;
  x.fillStyle = s.colour ?? "#ffffff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.direction = s.dir ?? "ltr";
  lines.forEach((l, i) => x.fillText(l, c.width / 2,
    pad + (i + 0.5) * px * 1.3));
  return c;
}

function upload(gl: WebGL2RenderingContext, t: WebGLTexture,
  img: TexImageSource): void {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
}

const sizeOf = (i: { width: number; height: number;
  naturalWidth?: number; naturalHeight?: number }): Size =>
  ({ w: i.naturalWidth || i.width, h: i.naturalHeight || i.height });

export function prepareSource(gl: WebGL2RenderingContext, s: SourceSpec,
  cv: Size): Prepared {
  if (s.kind === "solid") return { tex: null, size: cv,
    colour: parseColour(s.colour), refresh: () => {} };
  const tex = texture(gl);
  if (s.kind === "video") {
    const v = s.video;
    const p: Prepared = { tex, colour: null, size: { w: v.videoWidth
      || cv.w, h: v.videoHeight || cv.h }, refresh: () => {
      if (v.readyState < 2) return;
      p.size = { w: v.videoWidth, h: v.videoHeight };
      upload(gl, tex, v);
    } };
    return p;
  }
  const img = s.kind === "text" ? textCanvas(s) : s.image;
  upload(gl, tex, img);
  return { tex, size: sizeOf(img), colour: null, refresh: () => {} };
}
