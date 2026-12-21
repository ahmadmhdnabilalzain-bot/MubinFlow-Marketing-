import type { MarketingShaderDef } from "../types";
import { COOL, DUNE, ROSE } from "./palette";

// Waves. Every phase moves by a whole multiple of u_a, so frame 0 and
// frame 12 s match; layers are drawn back to front, in the ramp order.
export const WAVE_SHADERS: MarketingShaderDef[] = [
  { id: "swell-layers", name: "Swell layers", family: "waves",
    about: "Five layered swells, back to front, rolling at different pace.",
    colours: ROSE, stillAt: 3,
    extra: { key: "height", label: "Swell", min: 0.1, max: 0.5,
      step: 0.02, default: 0.26 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.04+.08*(p.y*.5+.5));
for(int i=0;i<5;i++){float f=float(i);
float y=.45-f*.28+u_x*(sin(p.x*(1.3+f*.5)+u_a*(1.+mod(f,2.))+f*2.)
+.4*sin(p.x*3.1-u_a*2.+f));
float m=smoothstep(0.,.012,y-p.y);
c=mix(c,ramp(.2+f*.16),m*u_i*.9+m*.1);}
return c;}` },
  { id: "dune-bands", name: "Dune bands", family: "waves",
    about: "Soft horizontal dune bands warped by a slow wind.",
    colours: DUNE, stillAt: 4,
    extra: { key: "warp", label: "Wind", min: 0.2, max: 1.2,
      step: 0.05, default: 0.65 },
    body: `vec3 shade(vec2 p){
float w=fbm(p*1.2+lp(.4))-.5;
float y=p.y+w*u_x*.8+.1*sin(p.x*1.5+u_a);
float b=.5+.5*sin(y*7.);
float t=.15+.5*smoothstep(-.9,.9,y)+.22*pow(b,3.)*u_i;
vec3 c=ramp(t);
c+=ramp(.95)*pow(b,14.)*.14*u_i;
return c;}` },
  { id: "cymatic-plate", name: "Cymatic plate", family: "waves",
    about: "Standing-wave figures on a plate, blending as it hums.",
    colours: COOL, stillAt: 2,
    extra: { key: "order", label: "Order", min: 2, max: 7,
      step: 1, default: 4 },
    body: `vec3 shade(vec2 p){
float a=cos(u_a),b=sin(u_a);float k=u_x;
float v=cos(k*p.x*2.)*cos((k+1.)*p.y*2.)*a
+cos((k+1.)*p.x*2.)*cos(k*p.y*2.)*b;
float l=1.-smoothstep(0.,.07+fwidth(v),abs(v));
vec3 c=ramp(.06+.2*(.5+.5*v));
c+=ramp(.88)*l*.85*u_i;
return c*(1.-.3*smoothstep(.8,1.8,length(p)));}` },
];
