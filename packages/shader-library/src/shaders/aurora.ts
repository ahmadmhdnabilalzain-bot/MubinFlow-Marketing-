import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const AURORA_SHADERS: MarketingShaderDef[] = [
  { id: "curtain-aurora", name: "Curtain aurora", family: "aurora",
    about: "Three rippling curtains of light over a dark sky.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "ripple", label: "Ripple", min: 0.2, max: 2,
      step: 0.1, default: 1 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.05+.06*(p.y*.5+.5));
for(int i=0;i<3;i++){float f=float(i);
float w=(vn(vec2(p.x*1.1+f*4.,f)+lp(.55))-.5)*.9*u_x;
float yb=-.25+f*.18+w;
float a=smoothstep(yb-.03,yb,p.y)*exp(-(p.y-yb)*2.6);
float ray=.5+.5*vn(vec2(p.x*22.+f*9.,lp(.8).x*.5));
c+=ramp(.45+.2*f+.15*p.y)*a*ray*.75*u_i;}
return c;}` },
  { id: "veil-aurora", name: "Veil aurora", family: "aurora",
    about: "Six layers of thin glowing veil, deep and volumetric.",
    colours: COOL, stillAt: 5,
    extra: { key: "depth", label: "Depth", min: 0.5, max: 1.5,
      step: 0.05, default: 1 },
    body: `vec3 shade(vec2 p){vec3 acc=vec3(0.);
for(int k=0;k<6;k++){float z=float(k);
vec2 q=p*(1.+.12*z*u_x)+vec2(z*.17,0.);
float ph=q.x*1.3+z*1.1+1.6*vn(vec2(q.x*.9,z)+lp(.5));
float yy=q.y-.28*sin(ph)-.12*(z-2.5);
float ray=.4+.6*vn(vec2(q.x*14.+z*5.,lp(.9).y*.5+yy*1.5));
float b=(smoothstep(-.04,0.,yy)*exp(-max(yy,0.)*2.4)
+.3*exp(-abs(yy)*8.))*ray;
acc+=ramp(.3+z*.11)*b/(1.+z*.3);}
return u_c[0]+acc*.5*u_i;}` },
  { id: "dome-aurora", name: "Dome aurora", family: "aurora",
    about: "Rays and rings arching over the pole like a dome.",
    colours: NIGHT, stillAt: 4,
    extra: { key: "rays", label: "Ray count", min: 4, max: 20,
      step: 1, default: 10 },
    body: `vec3 shade(vec2 p){vec2 q=p-vec2(0.,-.9);
float r=length(q);float a=atan(q.x,q.y);
float P=floor(u_x+.5)*4.;
float rays=smoothstep(.3,.9,vp(vec2(a/TAU*P,r*2.)+lp(.6)*vec2(0.,1.),P));
float ring=.5+.5*sin(r*9.-u_a*2.+rays*3.);
float m=smoothstep(.15,.5,r)*(1.-smoothstep(1.1,1.8,r));
vec3 c=ramp(.06+.08*r);
c+=ramp(.4+.5*rays)*m*(.25+.75*ring)*(.25+rays)*1.2*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(r-1.1-.04*sin(u_a))))*.5*u_i;
return c;}` },
  { id: "barcode-curtain", name: "Barcode curtain", family: "aurora",
    about: "Vertical bars of light rising and falling in waves.",
    colours: COOL, stillAt: 2,
    extra: { key: "bars", label: "Bar count", min: 8, max: 40,
      step: 1, default: 20 },
    body: `vec3 shade(vec2 p){vec3 c=u_c[0];
float g=p.x*u_x*.5;float id=floor(g);float f=fract(g);
float ph=hs(vec2(id,1.))*TAU;
float h=.55+.4*sin(u_a+ph)*sin(u_a*2.+id*.7);
float bar=(1.-smoothstep(.4,.5,abs(f-.5)));
float top=(1.-smoothstep(h-.02,h,p.y+.9-.9));
float y=p.y*.5+.5;
float body2=(1.-smoothstep(h-.4,h+.02,y));
c+=ramp(.2+.7*y+hs(vec2(id,2.))*.2)*bar*body2*u_i;
c+=u_c[4]*bar*(1.-smoothstep(.0,.03,abs(y-h)))*.8*u_i;
return c*(1.-.25*top*0.);}` },
];
