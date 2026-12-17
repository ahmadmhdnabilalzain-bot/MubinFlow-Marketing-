import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const LIGHT_SHADERS: MarketingShaderDef[] = [
  { id: "prism-beam", name: "Prism beam", family: "light",
    about: "A white beam splitting into a fan of colour.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "spread", label: "Spread", min: 0.05, max: 0.4,
      step: 0.01, default: 0.18 },
    body: `vec3 shade(vec2 p){vec3 c=u_c[0];
vec2 o2=vec2(-.15,0.);vec2 s=p-o2;
float inc=exp(-abs(p.y-.0)*34.)*smoothstep(-.1,-.9,p.x)*step(p.x,o2.x);
c+=u_c[4]*inc*.9*u_i;
for(int i=0;i<4;i++){float f=float(i);
float ang=(f-1.5)*u_x*.9+.08*sin(u_a);
vec2 dir=vec2(cos(ang),sin(ang));
float along=dot(s,dir);
float d=abs(s.x*dir.y-s.y*dir.x);
float m=exp(-d*(16.+f*2.))*step(0.,along)*exp(-along*.5);
c+=u_c[1+i]*m*.95*u_i;}
float tri=max(abs(s.x)*.866+s.y*.5,-s.y)-.32;
c=mix(c,u_c[1]*.5+u_c[4]*.12,smoothstep(.01,.0,tri)*.7);
c+=u_c[4]*smoothstep(.015,.0,abs(tri))*.7;
return c;}` },
  { id: "louver-laser", name: "Louver laser", family: "light",
    about: "A laser sweeping across rows of slatted louvers.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "slats", label: "Slats", min: 6, max: 20, step: 1,
      default: 11 },
    body: `vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float slat=smoothstep(.0,.15,f)*smoothstep(1.,.85,f);
float ph=hs(vec2(id,4.))*TAU;
float beam=pow(.5+.5*sin(p.x*3.-u_a+ph),8.);
vec3 c=mix(u_c[0],u_c[1],.3)*(.4+.6*slat);
c+=ramp(.4+.5*beam)*beam*slat*1.3*u_i;
c+=u_c[4]*pow(beam,3.)*slat*.5*u_i;
return c;}` },
  { id: "solar-flare", name: "Solar flare", family: "light",
    about: "A corona with rays that breathe in and out.",
    colours: WARM, stillAt: 2,
    extra: { key: "rays", label: "Rays", min: 3, max: 14, step: 1,
      default: 7 },
    body: `vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float P=floor(u_x+.5)*4.;
float rays=pow(vp(vec2(a/TAU*P,0.)+lp(1.4)*vec2(0.,1.)+vec2(0.,5.),P),2.5);
float cor=exp(-r*(2.4-rays*.8))*(1.+.15*sin(u_a*2.));
vec3 c=ramp(.05+.9*cor*u_i);
c+=u_c[3]*rays*exp(-r*1.4)*.5*u_i;
float core=smoothstep(.34+.02*sin(u_a),.3,r);
return mix(c,u_c[4],core*.95);}` },
  { id: "ember-plume", name: "Ember plume", family: "light",
    about: "A plume of heat rising and curling into the dark.",
    colours: WARM, stillAt: 3,
    extra: { key: "height", label: "Plume height", min: 0.5, max: 2,
      step: 0.05, default: 1.2 },
    body: `vec3 shade(vec2 p){vec2 q=vec2(p.x*1.5,(p.y+1.)*.9/u_x);
float n=fl(q*1.8,vec2(0.,1.8));
float w=exp(-p.x*p.x*(2.+(p.y+1.)*2.5));
float f=n*w*smoothstep(-1.1,-.6,p.y)*(1.3-(p.y+1.)*.35/u_x);
vec3 c=ramp(f*1.5*u_i);
c+=u_c[3]*exp(-length(p-vec2(0.,-1.))*2.)*.3*u_i;
return c;}` },
];
