import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const VORTEX_SHADERS: MarketingShaderDef[] = [
  { id: "spiral-vortex", name: "Spiral vortex", family: "vortex",
    about: "Spiral arms winding into a bright centre.",
    colours: COOL, stillAt: 2,
    extra: { key: "arms", label: "Arms", min: 2, max: 8, step: 1,
      default: 4 },
    body: `vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float sw=a*u_x+log(r+.04)*3.5-u_a*2.;
sw+=(fbm(p*2.+lp(.3))-.5)*1.4;
float v=.5+.5*sin(sw);
vec3 c=ramp(.12+.6*v*(1.-smoothstep(.1,1.8,r)));
c+=u_c[3]*exp(-r*5.)*.9*u_i;
return c*(1.-.4*smoothstep(.8,2.,r));}` },
  { id: "bloom-vortex", name: "Bloom vortex", family: "vortex",
    about: "Petals that twist open and closed around the centre.",
    colours: WARM, stillAt: 3,
    extra: { key: "petals", label: "Petals", min: 3, max: 9, step: 1,
      default: 5 },
    body: `vec3 shade(vec2 p){float r=length(p);
vec2 q=rot(2.4*exp(-r*1.4)*sin(u_a)+u_a)*p;
float a=atan(q.y,q.x);
float pet=pow(abs(cos(a*u_x*.5)),2.)*(.6+.4*sin(r*7.-u_a*2.));
float m=(1.-smoothstep(.1,1.3,r));
vec3 c=ramp(.1+.8*pet*m*u_i);
c+=u_c[3]*exp(-r*7.)*.8*u_i;
return c;}` },
  { id: "kelvin-shear", name: "Kelvin shear", family: "vortex",
    about: "Two fluid streams sliding past, rolling into billows.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "billow", label: "Billow", min: 0.5, max: 3,
      step: 0.1, default: 1.5 },
    body: `vec3 shade(vec2 p){float per=1.5;
float cx=(fract(p.x/per+.5+u_a/TAU)-.5)*per;
vec2 d=vec2(cx,p.y);
float ang=2.8*exp(-dot(d,d)*10.);
vec2 e=rot(ang)*d;
float bands=.5+.5*sin(e.y*u_x*9.+fbm(p*2.+lp(.3))*1.5);
float side=smoothstep(-.3,.3,p.y);
vec3 c=ramp(.08+.8*bands*u_i*(.75+.25*side));
c+=u_c[4]*(1.-smoothstep(.0,.05,abs(e.y-.0)))*.35;
return c*(1.-.5*smoothstep(.6,1.4,abs(p.y)));}` },
  { id: "hyperdrive-tunnel", name: "Hyperdrive tunnel", family: "vortex",
    about: "Streaks rushing down a tunnel towards the viewer.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "streaks", label: "Streaks", min: 6, max: 30,
      step: 1, default: 14 },
    body: `vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float z=1./(r+.08);float w=u_a/TAU;float P=floor(u_x+.5);
vec2 q=vec2(a/TAU*P,z*.7);
float st=mix(vp(q-vec2(0.,2.1)*w,P),vp(q-vec2(0.,2.1)*(w-1.),P),w);
st=pow(st,3.);
float ring=(1.-smoothstep(.0,.1,abs(fract(z*.9+w)-.5)-.4));
vec3 c=ramp(.05+.8*st*exp(-r*.6)*u_i);
c+=u_c[2]*ring*.3*exp(-r);
c+=u_c[4]*exp(-r*6.)*.8;
return c;}` },
];
