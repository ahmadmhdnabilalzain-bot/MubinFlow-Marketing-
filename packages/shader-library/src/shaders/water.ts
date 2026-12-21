import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const WATER_SHADERS: MarketingShaderDef[] = [
  { id: "caustic-lagoon", name: "Caustic lagoon", family: "water",
    about: "Sunlit caustic nets on a shallow lagoon floor.",
    colours: COOL, stillAt: 3,
    extra: { key: "warp", label: "Warp", min: 0.3, max: 1.2,
      step: 0.05, default: 0.7 },
    body: `vec3 shade(vec2 p){vec2 q=p*2.6;float v=0.;
for(int i=0;i<3;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.3+u_a*f+f),cos(q.x*1.1-u_a*f+f*2.));
v+=.34*(1.-abs(sin(q.x+q.y*.6)*cos(q.y*.9-q.x*.4)));}
float cs=pow(v,5.);
vec3 c=ramp(.12+.25*(p.y*.5+.5));
return c+u_c[4]*cs*.9*u_i+u_c[2]*cs*.25;}` },
  { id: "depth-lagoon", name: "Depth lagoon", family: "water",
    about: "Light shafts falling into deep water, marine snow.",
    colours: NIGHT, stillAt: 4,
    extra: { key: "shafts", label: "Shafts", min: 2, max: 9,
      step: 1, default: 5 },
    body: `vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.5*y*y+.04);
float x=p.x+p.y*.4;
float sh=smoothstep(.4,.95,vn(vec2(x*u_x,lp(.7).x)));
c+=ramp(.85)*sh*smoothstep(-.7,1.,p.y)*.75*u_i;
vec2 g=p*14.+vec2(0.,u_a/TAU*14.);
vec2 id=floor(g);id.y=mod(id.y,14.);float r=hs(id);
float d=length(fract(g)-.5-(vec2(hs(id+1.),hs(id+2.))-.5)*.5);
c+=u_c[4]*(1.-smoothstep(.0,.07,d))*step(.85,r)*.8*u_i;
return c;}` },
  { id: "wave-tank", name: "Wave tank", family: "water",
    about: "Two sources of ripples crossing in an interference net.",
    colours: COOL, stillAt: 2,
    extra: { key: "gap", label: "Source gap", min: 0.1, max: 0.8,
      step: 0.05, default: 0.4 },
    body: `vec3 shade(vec2 p){
float d1=length(p-vec2(-u_x,-1.1)),d2=length(p-vec2(u_x,-1.1));
float v=sin(d1*14.-u_a*3.)+sin(d2*14.-u_a*3.);
float k=abs(v)*.5;
vec3 c=ramp(.1+.75*pow(k,1.4)*u_i);
c+=u_c[4]*smoothstep(.9,1.,k)*.35*u_i;
return c*(1.-.35*smoothstep(0.,1.6,length(p)));}` },
  { id: "ribbon-wave", name: "Ribbon wave", family: "water",
    about: "Glowing sine ribbons weaving through one another.",
    colours: WARM, stillAt: 3,
    extra: { key: "ribbons", label: "Width", min: 0.02, max: 0.12,
      step: 0.01, default: 0.05 },
    body: `vec3 shade(vec2 p){vec3 c=ramp(.04);
for(int i=0;i<6;i++){float f=float(i);
float y=.4*sin(p.x*(1.1+.22*f)+u_a*(1.+mod(f,3.))+f*1.7)
+.12*sin(p.x*3.+u_a*2.+f);
float d=abs(p.y-y*(.6+.1*f)-(f-2.5)*.1);
float m=(1.-smoothstep(0.,u_x,d))+.3*exp(-d*14.);
c+=ramp(.25+f*.13)*m*.55*u_i;}
return c;}` },
];
