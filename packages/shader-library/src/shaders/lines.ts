import type { MarketingShaderDef } from "../types";
import { COOL, DUNE, LAGOON } from "./palette";

// Lines. Fields move on a circle in noise space (lp) or by sines of
// whole multiples of u_a, so frame 0 and frame 12 s match. Lines are
// hairlines: a few pixels wide at most, never a thick stroke.
export const LINE_SHADERS: MarketingShaderDef[] = [
  { id: "contour-flow", name: "Contour flow", family: "lines",
    about: "Topographic contour lines flowing over a slow terrain.",
    colours: LAGOON, stillAt: 3,
    extra: { key: "levels", label: "Levels", min: 6, max: 28,
      step: 1, default: 14 },
    body: `vec3 shade(vec2 p){
float h=fbm(p*1.3+lp(.5))*.7+fbm(p*2.6-lp(.3))*.3;
float f=h*u_x;float w=fwidth(f)*1.2;
float k=smoothstep(.0,1.,h);
vec3 c=ramp(.08+.3*k);
c+=ramp(.85)*(1.-smoothstep(0.,.07+w,abs(fract(f)-.5)))*.8*u_i;
return c;}` },
  { id: "thread-field", name: "Thread field", family: "lines",
    about: "Fine threads swaying as one cloth of parallel lines.",
    colours: COOL, stillAt: 2,
    extra: { key: "threads", label: "Threads", min: 20, max: 90,
      step: 2, default: 48 },
    body: `vec3 shade(vec2 p){
float y=p.y+.22*sin(p.x*2.+u_a)+.12*sin(p.x*4.-u_a*2.+p.y);
float g=y*u_x*.5;float d=abs(fract(g)-.5);
float w=fwidth(g)*1.4+.02;
float m=1.-smoothstep(.0,w,d);
vec3 c=ramp(.06+.1*(p.y*.5+.5));
c+=ramp(.3+.6*(.5+.5*sin(p.x*1.5+u_a)))*m*.9*u_i;
return c;}` },
  { id: "hatch-drift", name: "Hatch drift", family: "lines",
    about: "Engraved diagonal hatching that thickens in slow clouds.",
    colours: DUNE, stillAt: 5,
    extra: { key: "pitch", label: "Pitch", min: 20, max: 80,
      step: 2, default: 44 },
    body: `vec3 shade(vec2 p){
float n=fbm(p*1.1+lp(.45));
vec2 q=rot(.62)*p;float g=q.x*u_x*.5;
float d=abs(fract(g)-.5);float th=.06+.34*n;
float w=fwidth(g)+.01;
float m=1.-smoothstep(th-w,th+w,d);
vec3 c=ramp(.9-.15*n);
c=mix(c,ramp(.12),m*u_i);
return c;}` },
];
