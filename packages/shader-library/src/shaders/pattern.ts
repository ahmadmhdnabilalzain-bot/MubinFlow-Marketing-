import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const PATTERN_SHADERS: MarketingShaderDef[] = [
  { id: "topo-contours", name: "Topo contours", family: "pattern",
    about: "Map contour lines on a slowly breathing landscape.",
    colours: COOL, stillAt: 3,
    extra: { key: "lines", label: "Line count", min: 5, max: 30,
      step: 1, default: 14 },
    body: `vec3 shade(vec2 p){float h=fbm(p*1.5+lp(.5));
float f=abs(fract(h*u_x)-.5);
float ln=(1.-smoothstep(.02,.06,f));
vec3 c=ramp(.05+.55*h);
return mix(c,u_c[4],ln*.85*u_i);}` },
  { id: "rosette-halftone", name: "Rosette halftone", family: "pattern",
    about: "Three print screens at three angles, overlapping.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "dots", label: "Dot size", min: 4, max: 24,
      step: 1, default: 10 },
    body: `float scr(vec2 p,float ang,float v){
vec2 g=rot(ang)*p*u_x*.5;float d=length(fract(g)-.5);
return (1.-smoothstep(.5*sqrt(v)-.04,.5*sqrt(v)+.04,d))*step(.02,v);}
vec3 shade(vec2 p){vec3 c=u_c[4];
float a=fbm(p*1.3+lp(.4));
float b=fbm(p*1.3+5.+lp(.4));
float k=fbm(p*1.3+11.-lp(.4));
c=mix(c,u_c[2],scr(p,.26,a*u_i)*.9);
c=mix(c,u_c[3],scr(p,.79,b*u_i)*.9)*(1.-.0);
c*=mix(vec3(1.),u_c[1]*1.6,scr(p,1.31,k*u_i)*.8);
return clamp(c,0.,1.);}` },
  { id: "chladni-plate", name: "Chladni plate", family: "pattern",
    about: "Sand lines on a vibrating plate, mode by mode.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "mode", label: "Mode", min: 2, max: 8, step: 1,
      default: 4 },
    body: `vec3 shade(vec2 p){float n=u_x,m=u_x+2.;
float k=3.14159*.9;
float v=cos(n*k*p.x)*cos(m*k*p.y)
-cos(m*k*p.x)*cos(n*k*p.y)*cos(u_a)
+.5*sin(n*k*p.y)*sin(m*k*p.x)*sin(u_a);
float sand=(1.-smoothstep(.0,.2,abs(v)));
vec3 c=ramp(.1+.2*(.5+.5*v));
c+=u_c[4]*sand*.9*u_i;
c*=(1.-smoothstep(1.2,1.75,length(p*vec2(.7,1.))));
return c;}` },
  { id: "lissajous-scope", name: "Lissajous scope", family: "pattern",
    about: "A phosphor trace tracing looping figures on a scope.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "ratio", label: "Frequency ratio", min: 2, max: 7,
      step: 1, default: 3 },
    body: `vec3 shade(vec2 p){float g=0.;vec2 a=vec2(0.);vec2 b=a;
for(int i=0;i<121;i++){float f=float(i)/120.;float t=f*TAU;
b=vec2(sin(u_x*t+u_a),sin((u_x+1.)*t))*vec2(1.1,.7);
if(i>0){vec2 pa=p-a,ba=b-a;
float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float d=length(pa-ba*h);
float br=.2+.8*fract(f-u_a/TAU);
g=max(g,(exp(-d*d*1500.)+.08*exp(-d*9.))*br);}
a=b;}
vec3 c=u_c[0];
vec2 gr=abs(fract(p*3.)-.5);
c+=u_c[1]*.25*(1.-smoothstep(.0,.02,min(gr.x,gr.y)));
g=clamp(g,0.,1.6);
return c+ramp(.45+.4*g)*g*u_i;}` },
];
