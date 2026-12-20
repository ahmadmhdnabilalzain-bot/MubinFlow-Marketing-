import type { ExtraShaderDef } from "../types";
import { NIGHT } from "../palette";

// Warped smoke cut into flat facets, each facet a step of the ramp,
// with bright seams and a soft sheen across every face.
export const GEM_SMOKE: ExtraShaderDef = {
  id: "facet-gem-smoke", name: "Facet gem smoke", family: "gem-smoke",
  about: "Drifting smoke cut into glassy, colour-stepped facets.",
  colours: NIGHT, stillAt: 4,
  extra: { key: "facets", label: "Facets", min: 4, max: 14, step: 1,
    default: 8 },
  body: `vec3 shade(vec2 p){
vec2 w=vec2(fl(p*1.3,vec2(1.1,.7)),fl(p*1.3+4.2,vec2(-.8,1.3)));
float v=fl(p*1.1+(w-.5)*1.8,vec2(.9,-.6));
float s=v*u_x;float id=floor(s);float f=fract(s);
float q=id/u_x;
vec3 flat1=ramp(.05+.9*q*u_i);
vec3 soft=ramp(.05+.9*v*u_i);
vec3 c=mix(soft,flat1,.8);
c+=u_c[3]*pow(f,4.)*.22*u_i;
float seam=1.-smoothstep(0.,.06,f)+smoothstep(.94,1.,f);
c+=u_c[4]*seam*.2;
return c*(1.-.4*smoothstep(.6,1.8,length(p)));}`,
};
