// Liquid-metal paint that fills a supplied logo or word and nothing
// else. The mask is read from the SVG or the word's glyphs; the shader
// paints only where the mask is set, so the page shows through
// everywhere else. A mask that is empty or covers the whole frame is
// refused, so the paint can never come out blank or flood the page.
import { clamp } from "../../scenes/math";
import type { Pointer } from "./sim";

export interface Mask { width: number; height: number;
  alpha: Uint8ClampedArray }
export type MaskSpec =
  | { kind: "svg"; svg: string }
  | { kind: "word"; text: string; font?: string };

export const MIN_COVER = 0.01;
export const MAX_COVER = 0.92;
export const MAX_RIPPLE = 0.06;

export function checkSpec(s: MaskSpec): void {
  if (s.kind === "svg") {
    if (!/<svg[\s>]/i.test(s.svg)) throw new Error("mask: not an SVG");
  } else if (!s.text.trim()) throw new Error("mask: the word is empty");
}

/** Share of pixels that are mostly set (alpha above half). */
export function coverage(m: Mask): number {
  let n = 0;
  for (let i = 0; i < m.alpha.length; i++) if ((m.alpha[i] ?? 0) > 127) n++;
  return m.alpha.length ? n / m.alpha.length : 0;
}

export function assertUsable(m: Mask): Mask {
  const c = coverage(m);
  if (m.alpha.length !== m.width * m.height) throw new Error("mask: size");
  if (c < MIN_COVER) throw new Error("mask: empty, nothing to paint");
  if (c > MAX_COVER) throw new Error("mask: fills the whole frame");
  return m;
}

const draw = (doc: Document, w: number, h: number) => {
  const c = doc.createElement("canvas");
  c.width = w; c.height = h;
  return { c, g: c.getContext("2d", { willReadFrequently: true })! };
};
const read = (g: CanvasRenderingContext2D, w: number, h: number): Mask => {
  const px = g.getImageData(0, 0, w, h).data;
  const alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3] ?? 0;
  return assertUsable({ width: w, height: h, alpha });
};

/** Rasterise a logo SVG, fitted to the frame with a margin. */
export async function maskFromSvg(svg: string, w: number, h: number,
  doc: Document = document): Promise<Mask> {
  checkSpec({ kind: "svg", svg });
  const { g } = draw(doc, w, h), img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const k = Math.min((w * 0.84) / (img.width || w),
    (h * 0.6) / (img.height || h));
  const iw = (img.width || w) * k, ih = (img.height || h) * k;
  g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  return read(g, w, h);
}

/** Set a word in a font and fit it to the frame width. */
export function maskFromWord(text: string, w: number, h: number,
  font = "700 100px 'Inter Display', Inter, sans-serif",
  doc: Document = document): Mask {
  checkSpec({ kind: "word", text });
  const { g } = draw(doc, w, h);
  g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
  const size = 100 * Math.min((w * 0.84) / Math.max(1, g.measureText(text)
    .width), (h * 0.5) / 100);
  g.font = font.replace(/\d+px/, `${size}px`);
  g.fillText(text, w / 2, h / 2);
  return read(g, w, h);
}

/** How far the pointer may bend the paint at a point: at most MAX_RIPPLE. */
export function rippleAt(x: number, y: number, p: Pointer): [number, number] {
  if (!p.active || !Number.isFinite(p.x + p.y)) return [0, 0];
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d < 1e-6 || d > 0.8) return [0, 0];
  const k = clamp(1 - d / 0.8, 0, 1) ** 2 * MAX_RIPPLE;
  return [(dx / d) * k, (dy / d) * k];
}

export const metalFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform vec2 u_m;uniform float u_s;
uniform sampler2D u_mask;
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
float h(vec2 s){return fract(sin(dot(s,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 s){float a=.5,t=0.;
for(int i=0;i<4;i++){t+=a*nz(s);s=s*2.03+7.1;a*=.5;}return t;}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
float ht(vec2 q){vec2 w=vec2(fbm(q+lp(.3)),fbm(q+vec2(5.2,1.3)-lp(.3)));
return fbm(q*1.2+(w-.5)*1.7+lp(.25));}
void main(){vec2 uv=gl_FragCoord.xy/u_res;float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
vec2 d=p-u_m;float dl=length(d);
vec2 rip=vec2(0.);
if(dl>1e-4&&dl<.8)rip=d/dl*pow(1.-dl/.8,2.)*${MAX_RIPPLE.toFixed(2)}*u_s;
float a=texture(u_mask,uv).r;
vec2 q=(p+rip)*1.6;float e=.02,z=ht(q);
float dx=ht(q+vec2(e,0.))-z,dy=ht(q+vec2(0.,e))-z;
vec3 n=normalize(vec3(-dx/e*.09,-dy/e*.09,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);float env=.5+.5*r.y;
float sp=pow(max(r.x*.6+r.y*.8,0.),9.);
vec3 c=mix(u_base,u_mid,env);c=mix(c,u_hi,env*env*.8);
c+=u_acc*sp*.55+u_hi*pow(env,6.)*.2;
o=vec4(c*a,a);}`;
