import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

// Liquid looks. Every motion is a whole multiple of the loop angle u_a,
// or a circle in noise space (lp), so frame 0 and frame 12 s match.
export const LIQUID_SHADERS: MarketingShaderDef[] = [
  { id: "mercury-pool", name: "Mercury pool", family: "water",
    about: "A slow pool of liquid metal, lit from above.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "ripple", label: "Ripple", min: 0.5, max: 2.5,
      step: 0.1, default: 1.4 },
    body: `float mh(vec2 q,vec2 w){return fbm(q*u_x+w);}
vec3 shade(vec2 p){vec2 w=vec2(fbm(p+lp(.3)),fbm(p+vec2(5.2,1.3)-lp(.3)));
vec2 q=p*1.3+(w-.5)*1.6;
float e=.02;float h=mh(q,lp(.25));
float dx=mh(q+vec2(e,0.),lp(.25))-h;
float dy=mh(q+vec2(0.,e),lp(.25))-h;
vec3 n=normalize(vec3(-dx,-dy,.09));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*r.y;float hi=pow(max(r.x*.6+r.y*.8,0.),9.);
vec3 c=ramp(.08+.7*env*env*u_i);
c+=u_c[4]*hi*.55*u_i+u_c[3]*pow(env,6.)*.25;
return c*(1.-.35*smoothstep(.9,2.,length(p)));}` },
  { id: "oil-film", name: "Oil film", family: "water",
    about: "A thin film of oil, its colours sliding as it thins.",
    colours: COOL, stillAt: 4,
    extra: { key: "bands", label: "Bands", min: 1, max: 5, step: 0.25,
      default: 2.5 },
    body: `vec3 shade(vec2 p){vec2 w=vec2(fbm(p*1.5+lp(.35)),
fbm(p*1.5+vec2(3.1,7.7)-lp(.35)));
float th=fbm(p*1.1+(w-.5)*2.+lp(.2))*u_x;
float t=u_a*2.;
float a=.5+.5*sin(TAU*th+t),b=.5+.5*sin(TAU*th+t+2.1);
float d=.5+.5*sin(TAU*th+t+4.2);
vec3 c=vec3(ramp(a).r,ramp(b).g,ramp(d).b);
c=mix(ramp(.1+.3*th/u_x),c,.35+.65*u_i*.66);
float rim=(1.-smoothstep(.0,.1,abs(fract(th)-.5)-.44));
return c+u_c[4]*rim*.18*u_i;}` },
  { id: "lava-lamp", name: "Lava lamp", family: "water",
    about: "Soft blobs that merge, part and rise in a lit column.",
    colours: WARM, stillAt: 5,
    extra: { key: "size", label: "Blob size", min: 0.5, max: 1.6,
      step: 0.05, default: 1 },
    body: `vec3 shade(vec2 p){float f=0.;
for(int i=0;i<6;i++){float k=float(i);
vec2 b=vec2(sin(u_a*(1.+mod(k,2.))+k*1.9)*.55,
sin(u_a*(1.+mod(k+1.,3.))+k*2.7)*.85);
float d=dot(p-b,p-b);float s=u_x*(.09+.035*mod(k,3.));
f+=s/(d+.012);}
float m=smoothstep(.9,1.25,f);
float glow=smoothstep(.2,.9,f);
vec3 c=ramp(.06+.18*(.5+.5*p.y)+.2*glow);
c=mix(c,ramp(.55+.35*smoothstep(1.2,3.,f)),m*u_i);
c+=u_c[4]*(1.-smoothstep(1.0,1.3,f))*m*.25;
return c*(1.-.4*smoothstep(1.,1.8,abs(p.x)));}` },
  { id: "ink-marble", name: "Ink marble", family: "water",
    about: "Ink folded through water into veined marbling.",
    colours: COOL, stillAt: 6,
    extra: { key: "fold", label: "Fold", min: 0.2, max: 1.2,
      step: 0.05, default: 0.6 },
    body: `vec3 shade(vec2 p){vec2 q=p*2.1;
for(int i=0;i<4;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.7+u_a*f+f),cos(q.x*1.5-u_a*f+f*2.));}
float v=.5+.5*sin(q.x*2.6+q.y*1.7+fbm(q*.6)*2.);
vec3 c=ramp(.1+.75*smoothstep(.15,.85,v)*u_i);
float vein=(1.-smoothstep(.0,.07,abs(v-.5)));
c+=u_c[4]*vein*.4*u_i+u_c[3]*vein*.1;
return c*(1.-.35*smoothstep(.8,2.,length(p)));}` },
];
