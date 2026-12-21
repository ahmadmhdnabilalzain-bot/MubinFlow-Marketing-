import type { MarketingShaderDef } from "../types";
import { DUNE, NIGHT, ROSE } from "./palette";

// Particles. Every drift is a whole number of cells per loop and every
// cell row wraps at that number of cells, so frame 0 and
// frame 12 s match; twinkles are sines of whole multiples of u_a.
export const PARTICLE_SHADERS: MarketingShaderDef[] = [
  { id: "ember-rise", name: "Ember rise", family: "particles",
    about: "Warm embers lifting in three depths of soft sparks.",
    colours: DUNE, stillAt: 3,
    extra: { key: "density", label: "Density", min: 0.3, max: 1,
      step: 0.05, default: 0.6 },
    body: `float layer(vec2 p,float n,float sz){
vec2 g=p*n+vec2(0.,u_a/TAU*n*2.);vec2 id=floor(g);id.y=mod(id.y,n*2.);
float r=hs(id+n);vec2 o=vec2(hs(id+3.1),hs(id+7.7))*.6+.2;
float d=length(fract(g)-o);
float tw=.65+.35*sin(u_a*2.+r*TAU);
return step(1.-u_x*.5,r)*(1.-smoothstep(0.,sz,d))*tw;}
vec3 shade(vec2 p){vec3 c=ramp(.05+.12*(1.-(p.y*.5+.5)));
c+=ramp(.62)*layer(p,8.,.16)*u_i;
c+=ramp(.8)*layer(p+.3,14.,.12)*.8*u_i;
c+=ramp(.95)*layer(p+.7,22.,.09)*.6*u_i;
return c;}` },
  { id: "star-drift", name: "Star drift", family: "particles",
    about: "A sideways field of stars in three depths, twinkling.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "stars", label: "Stars", min: 0.4, max: 1,
      step: 0.05, default: 0.75 },
    body: `float layer(vec2 p,float n,float sz){
vec2 g=p*n+vec2(u_a/TAU*n*4.,0.);vec2 id=floor(g);id.x=mod(id.x,n*4.);
float r=hs(id+n*1.3);vec2 o=vec2(hs(id+1.7),hs(id+4.3))*.7+.15;
float d=length(fract(g)-o);
float tw=.55+.45*sin(u_a*3.+r*TAU*3.);
return step(1.-u_x*.35,r)*(1.-smoothstep(0.,sz,d))*tw;}
vec3 shade(vec2 p){vec3 c=ramp(.03+.1*smoothstep(-1.,1.,p.y));
c+=ramp(.9)*layer(p,10.,.07)*u_i;
c+=ramp(.7)*layer(p+.5,18.,.06)*.8*u_i;
c+=ramp(.55)*layer(p+.9,30.,.05)*.6*u_i;
return c;}` },
  { id: "dust-motes", name: "Dust motes", family: "particles",
    about: "Large soft motes swaying in a shaft of low light.",
    colours: ROSE, stillAt: 4,
    extra: { key: "size", label: "Size", min: 0.1, max: 0.4,
      step: 0.02, default: 0.22 },
    body: `float mote(vec2 p,float i){
vec2 c=vec2(hs(vec2(i,1.))*2.-1.,hs(vec2(i,2.))*1.6-.8)*vec2(1.5,1.);
c+=.12*vec2(sin(u_a+i*2.1),cos(u_a*2.+i*1.3));
float s=u_x*(.5+hs(vec2(i,3.)));float d=length(p-c);
return (1.-smoothstep(s*.2,s,d))*(.3+.7*hs(vec2(i,4.)));}
vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.06+.2*y);
float sh=smoothstep(.6,1.,1.-abs(p.x+p.y*.5));
c+=ramp(.55)*sh*.35*u_i;float m=0.;
for(int i=0;i<14;i++)m+=mote(p,float(i));
c+=ramp(.85)*m*.28*u_i;
return c;}` },
];
