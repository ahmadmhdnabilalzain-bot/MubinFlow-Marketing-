import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const LIGHT_SHADERS: MarketingShaderDef[] = [
  { id: "searchlight-sweep", name: "Searchlight sweep", family: "light",
    about: "A lamp low in the corner sweeping a cone across hazy air.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "spread", label: "Beam width", min: 0.05, max: 0.4,
      step: 0.01, default: 0.3 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.04+.06*(p.y*.5+.5));
vec2 s=p-vec2(-1.3,-.9);float a=atan(s.y,s.x);float r=length(s);
float aim=.55+.45*sin(u_a);
float cone=(1.-smoothstep(0.,u_x,abs(a-aim)))*exp(-r*.45);
float haze=fbm(p*2.+lp(.5));
c+=ramp(.55+.4*cone)*cone*(.4+.9*haze)*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(a-aim)))*exp(-r*.8)*.5*u_i;
c+=u_c[3]*exp(-r*6.)*.9*u_i;
return c;}` },
  { id: "louver-laser", name: "Louver laser", family: "light",
    about: "A laser sweeping across rows of slatted louvers.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "slats", label: "Slats", min: 6, max: 20, step: 1,
      default: 11 },
    body: `vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float slat=smoothstep(.0,.15,f)*(1.-smoothstep(.85,1.,f));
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
float core=(1.-smoothstep(.3,.34+.02*sin(u_a),r));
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
