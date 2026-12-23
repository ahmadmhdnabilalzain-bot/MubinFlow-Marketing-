// Metaballs: soft blobs that merge where their fields add past a
// threshold, shaded as liquid metal. The field is summed on the CPU for
// the poster and in GLSL for the live frame; both read the same blobs.
import { clamp } from "../../scenes/math";
import type { Blob } from "./sim";

export const MAX_BLOBS = 8;
export const THRESHOLD = 1;
const EPS = 0.003;

/** The summed field at a point (same sum the shader uses). */
export function fieldAt(blobs: Blob[], x: number, y: number): number {
  let f = 0;
  for (const b of blobs) {
    const dx = x - b.x, dy = y - b.y;
    f += (b.r * b.r) / (dx * dx + dy * dy + EPS);
  }
  return f;
}

/** Surface height 0..1 from the field: 0 outside, a dome inside. */
export const heightOf = (f: number): number =>
  clamp((f - THRESHOLD) / 2.4, 0, 1);

export const metaballFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform int u_n;
uniform vec3 u_b[${MAX_BLOBS}];
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
float fld(vec2 p){float f=0.;
for(int i=0;i<${MAX_BLOBS};i++){if(i>=u_n)break;vec2 d=p-u_b[i].xy;
f+=u_b[i].z*u_b[i].z/(dot(d,d)+${EPS});}return f;}
void main(){float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
float f=fld(p),e=.01;
vec2 g=vec2(fld(p+vec2(e,0.))-fld(p-vec2(e,0.)),
fld(p+vec2(0.,e))-fld(p-vec2(0.,e)))/(2.*e);
float h=clamp((f-${THRESHOLD.toFixed(1)})/2.4,0.,1.);
vec3 n=normalize(vec3(-g*.035,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*r.y;float sp=pow(max(r.x*.55+r.y*.83,0.),10.);
vec3 c=mix(u_mid,u_hi,env*env);c=mix(u_base,c,.35+.65*h);
c+=u_acc*sp*.5+u_hi*pow(env,6.)*.12;
float edge=smoothstep(.98,1.0,f)*(1.-smoothstep(1.0,1.12,f));
c+=u_acc*edge*.25;
float cov=smoothstep(.96,1.04,f);
vec3 bg=u_base*(1.-.25*length(p/2.))+u_mid*.08*smoothstep(.1,1.,f);
o=vec4(mix(bg,c,cov),1.);}`;
