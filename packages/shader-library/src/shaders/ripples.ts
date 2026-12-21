import type { MarketingShaderDef } from "../types";
import { LAGOON, NIGHT, DUNE } from "./palette";

// Ripples. Each ring is born, travels and fades out inside one loop
// (its phase is fract(u_a/TAU + offset)), so frame 0 and frame 12 s
// match with no seam: a ring is invisible when it wraps.
export const RIPPLE_SHADERS: MarketingShaderDef[] = [
  { id: "pond-rings", name: "Pond rings", family: "ripples",
    about: "Rings spreading from three unseen drops on dark water.",
    colours: LAGOON, stillAt: 3,
    extra: { key: "reach", label: "Reach", min: 0.6, max: 2.2,
      step: 0.1, default: 1.4 },
    body: `float ring(vec2 p,vec2 c,float off){
float t=fract(u_a/TAU+off);float d=length(p-c);
float r=t*u_x;float k=exp(-pow((d-r)*9.,2.));
return k*(1.-t)*(1.-t)+.25*exp(-pow((d-r*.72)*6.,2.))*(1.-t);}
vec3 shade(vec2 p){vec3 c=ramp(.06+.12*(p.y*.5+.5));
float m=ring(p,vec2(-.6,.15),0.)+ring(p,vec2(.55,-.25),.34)
+ring(p,vec2(.1,.5),.67);
c+=ramp(.8)*m*.9*u_i;
c+=ramp(.45)*smoothstep(.1,1.,m)*.3;
return c;}` },
  { id: "rain-glass", name: "Rain glass", family: "ripples",
    about: "A grid of small drop rings, each on its own beat.",
    colours: NIGHT, stillAt: 4,
    extra: { key: "cells", label: "Cells", min: 3, max: 9,
      step: 1, default: 6 },
    body: `vec3 shade(vec2 p){
vec2 g=p*u_x;vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);float t=fract(u_a/TAU+r);
vec2 o=(vec2(hs(id+2.),hs(id+5.))-.5)*.4;
float d=length(f-o);float rr=t*.5;
float m=exp(-pow((d-rr)*14.,2.))*(1.-t)*(1.-t);
m+=.4*exp(-pow((d-rr*.6)*10.,2.))*(1.-t);
vec3 c=ramp(.05+.16*fbm(p*2.+lp(.3)));
c+=ramp(.85)*m*u_i;
return c;}` },
  { id: "heat-shimmer", name: "Heat shimmer", family: "ripples",
    about: "Rising heat bending bands of warm light.",
    colours: DUNE, stillAt: 2,
    extra: { key: "bend", label: "Bend", min: 0.02, max: 0.2,
      step: 0.01, default: 0.09 },
    body: `vec3 shade(vec2 p){
float w=sin(p.y*9.-u_a*3.)+.6*sin(p.y*17.+u_a*5.+p.x);
vec2 q=p+vec2(u_x*w*(.4+.6*(1.-(p.y*.5+.5))),0.);
float band=.5+.5*sin(q.x*4.+q.y*2.);
float t=.18+.55*smoothstep(-1.,1.,q.y*.8+.15*band);
vec3 c=ramp(t);
c+=ramp(.9)*pow(band,6.)*.18*u_i;
return c;}` },
];
