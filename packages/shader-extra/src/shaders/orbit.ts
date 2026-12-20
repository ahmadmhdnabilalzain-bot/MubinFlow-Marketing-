import type { ExtraShaderDef } from "../types";
import { WARM } from "../palette";

// A grid of dots; each circles its own cell, a wave of brightness and
// size crossing the grid once per loop.
export const DOT_ORBIT: ExtraShaderDef = {
  id: "grid-dot-orbit", name: "Grid dot orbit", family: "dot-orbit",
  about: "A field of dots, each circling its own cell in a wave.",
  colours: WARM, stillAt: 1,
  extra: { key: "density", label: "Density", min: 8, max: 40, step: 1,
    default: 18 },
  body: `vec3 shade(vec2 p){vec2 g=p*u_x*.5;
vec2 id=floor(g);vec2 f=fract(g)-.5;
float aa=u_x/u_res.y/u_scale;
float ph=hs(id)*TAU;
float wv=.5+.5*sin(length(id)*.32-u_a);
vec2 o=(.12+.18*wv)*vec2(cos(u_a+ph),sin(u_a+ph));
float r=.08+.14*wv;
float d=length(f-o);
float dot1=1.-smoothstep(r-aa,r+aa,d);
vec2 o2=(.12+.18*wv)*vec2(cos(u_a+ph-.7),sin(u_a+ph-.7));
float dot2=(1.-smoothstep(r*.7-aa,r*.7+aa,length(f-o2)))*.35;
vec3 c=u_c[0]*(1.-.3*length(p));
c=mix(c,ramp(.25+.7*wv*u_i),max(dot1,dot2));
return c;}`,
};
