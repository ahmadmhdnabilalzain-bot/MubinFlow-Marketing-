import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const SKY_SHADERS: MarketingShaderDef[] = [
  { id: "dawn-sky", name: "Dawn sky", family: "sky",
    about: "Soft clouds drifting over a sunrise gradient.",
    colours: WARM, stillAt: 3,
    extra: { key: "cloud", label: "Cloud cover", min: 0, max: 1,
      step: 0.05, default: 0.6 },
    body: `vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(pow(1.-clamp(y,0.,1.),1.5)*.9);
float cl=fl(vec2(p.x*1.3,p.y*3.),vec2(1.3,0.));
cl=smoothstep(.62-u_x*.25,.85,cl)*(1.-y*.6);
c=mix(c,u_c[4],cl*.55*u_i);
float g=exp(-length(p-vec2(.45,-.55))*2.2);
return c+u_c[3]*g*.5*u_i;}` },
  { id: "stellar-sky", name: "Stellar sky", family: "sky",
    about: "Twinkling stars across a night band of gas.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "density", label: "Star density", min: 0, max: 1,
      step: 0.05, default: 0.5 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.12*(p.y*.5+.5));
vec2 g=p*(10.+u_x*10.);vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);vec2 o2=(vec2(hs(id+3.1),hs(id+7.7))-.5)*.6;
float tw=.5+.5*sin(u_a*floor(1.+r*3.)+r*TAU);
float s=(1.-smoothstep(.0,.1,length(f-o2)))*step(.8,r)*(.35+.65*tw);
vec2 q=rot(.5)*p;
float band=exp(-q.y*q.y*2.5)*fbm(q*3.+lp(.4));
c+=ramp(.7)*band*.6*u_i;
return c+u_c[4]*s*u_i;}` },
  { id: "mist-horizon", name: "Mist horizon", family: "sky",
    about: "Layered ridges fading into morning mist.",
    colours: COOL, stillAt: 4,
    extra: { key: "mist", label: "Mist", min: 0, max: 1, step: 0.05,
      default: 0.5 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.82-.2*(p.y*.5+.5));
c=mix(c,u_c[3],exp(-length(p-vec2(.3,.1))*2.)*.5*u_i);
for(int i=0;i<5;i++){float f=float(i);
float h=.3-f*.2+.2*(vn(vec2(p.x*(1.2+f*.5)+f*9.,f*3.7)+lp(.5))-.5);
vec3 lc=mix(ramp(.55),u_c[0],f/4.);
float m=(1.-smoothstep(h-.012,h+.012,p.y));
c=mix(c,lc,m);
c=mix(c,u_c[4],exp(-abs(p.y-h)*5.)*.3*u_x*u_i*(1.-m*.6));}
return c;}` },
  { id: "arc-horizon", name: "Arc horizon", family: "sky",
    about: "A glowing planetary arc over a gridded plain.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "grid", label: "Grid lines", min: 2, max: 8,
      step: 1, default: 4 },
    body: `vec3 shade(vec2 p){vec3 c=u_c[0];
float d=length(p-vec2(0.,-1.6));
float R=1.55+.03*sin(u_a);
c+=u_c[2]*exp(-abs(d-R)*9.)*.9*u_i;
c+=u_c[3]*(1.-smoothstep(.0,.015,abs(d-R)))*.8;
c=mix(c,u_c[0],(1.-smoothstep(R-.02,R,d))*.92);
float hz=-.3;
if(p.y<hz){float z=1./(hz-p.y);
float gz=abs(fract(z*.9+u_a/TAU)-.5);
float gx=abs(fract(p.x*z*.5*u_x*.5+.5)-.5);
float ln=(1.-smoothstep(.0,.06,min(gz*.5,gx*(.55/z+.15))));
c=mix(u_c[0],u_c[1],.4)+u_c[2]*ln*exp(-z*.25)*u_i;}
return c;}` },
];
