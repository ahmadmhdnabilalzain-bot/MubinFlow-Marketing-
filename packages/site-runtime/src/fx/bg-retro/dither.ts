// A flowing field cut into a few tones with an ordered Bayer matrix,
// so the tones meet in a fixed dot pattern instead of a smooth blend.
// The matrix is the one the post-processing chain already builds; it
// is written into the shader here. u_x picks two to six tones and
// u_cell sets how big one dither dot is.
import { HEAD } from "./common";
import { bayer } from "../../web-b/post/dither";

export function bayerGlsl(size = 8): string {
  const t = bayer(size), rows: string[] = [];
  for (let y = 0; y < size; y++) {
    rows.push(Array.from(t.data.slice(y * size, (y + 1) * size),
      (v) => v.toFixed(6)).join(","));
  }
  const n = size * size;
  return `const float B[${n}]=float[${n}](\n${rows.join(",\n")});\n`;
}

export const DITHER_FRAGMENT = HEAD + bayerGlsl(8) + `
void main(){
vec2 px=floor(gl_FragCoord.xy/u_cell);
vec2 p=(px*u_cell-.5*u_res)/min(u_res.x,u_res.y);
vec2 m=vec2(.3*cos(u_a),.2*sin(u_a));
float f=.5+.18*sin(p.x*5.+u_a)+.16*sin(p.y*6.-2.*u_a+p.x*2.)
+.16*sin(length(p-m)*14.-3.*u_a)-.25*p.y;
float n=2.+floor(u_x*4.+.5);
int bi=int(mod(px.y,8.))*8+int(mod(px.x,8.));
float v=f*(n-1.)+B[bi]-.5;
float lvl=clamp(floor(v+.5),0.,n-1.)/(n-1.);
o=vec4(ramp(lvl*(.35+.65*u_i)),1.);}
`;
