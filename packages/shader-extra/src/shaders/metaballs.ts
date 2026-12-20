import type { ExtraShaderDef } from "../types";
import { COOL } from "../palette";

// Soft blobs that orbit on whole-number loops and melt into each other
// where their fields add up past a threshold.
export const METABALLS: ExtraShaderDef = {
  id: "melt-metaballs", name: "Melt metaballs", family: "metaballs",
  about: "Soft blobs drifting and melting into one another.",
  colours: COOL, stillAt: 3,
  extra: { key: "blobs", label: "Blobs", min: 3, max: 7, step: 1,
    default: 5 },
  body: `vec3 shade(vec2 p){float f=0.;
for(int i=0;i<7;i++){float k=float(i);
float on=step(k+.5,u_x);
vec2 c=vec2(.8*sin(u_a*(1.+mod(k,3.))+k*1.9),
.5*cos(u_a*(1.+mod(k+1.,2.))+k*2.3));
float r=.2+.05*sin(u_a*2.+k*3.1);
vec2 d=p-c;f+=on*r*r/(dot(d,d)+.003);}
float m=smoothstep(.92,1.12,f);
float rim=smoothstep(.98,1.06,f)*(1.-smoothstep(1.06,1.3,f));
float t=clamp((f-1.)/2.6,0.,1.);
vec3 bg=u_c[0]*(1.-.35*length(p))+u_c[1]*.25*smoothstep(.1,1.,f);
vec3 c=mix(bg,ramp(.22+.6*t*u_i),m);
c+=u_c[4]*rim*.45*u_i;
return c;}`,
};
