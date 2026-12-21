import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

export const SOLID_SHADERS: MarketingShaderDef[] = [
  { id: "crystal-hopper", name: "Crystal hopper", family: "solid",
    about: "Stepped, iridescent terraces of a hopper crystal.",
    colours: WARM, stillAt: 3,
    extra: { key: "steps", label: "Steps", min: 4, max: 14, step: 1,
      default: 8 },
    body: `vec3 shade(vec2 p){p=rot(.2*sin(u_a))*p;
float d=max(abs(p.x),abs(p.y*1.1));
float s=d*u_x*.7;float id=floor(s);float f=fract(s);
vec2 dir=abs(p.x)>abs(p.y*1.1)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
float bevel=mix(.45,1.,smoothstep(0.,.35,f))*(.7+.3*dot(dir,vec2(-.7,.7)));
vec3 c=ramp(fract(id*.19+.15*sin(u_a+id)+.1));
return c*bevel*(.6+.4*u_i)+u_c[4]*(1.-smoothstep(.0,.06,f))*.4;}` },
  { id: "origami-fold", name: "Origami fold", family: "solid",
    about: "Mirror-folded facets turning like folded paper.",
    colours: COOL, stillAt: 3,
    extra: { key: "folds", label: "Folds", min: 2, max: 6, step: 1,
      default: 4 },
    body: `vec3 shade(vec2 p){vec2 q=p*1.2;float k=0.;
for(int i=0;i<6;i++){if(float(i)>=u_x)break;
q=abs(q)-vec2(.42,.24);
q=rot(.62+.3*sin(u_a+float(i)))*q;k+=1.;}
vec2 g=q*1.5;vec2 id=floor(g);vec2 f=fract(g);
float v=hs(id+k*7.);
vec3 c=ramp(.1+.8*v);
float lit=.55+.45*dot(normalize(f-.5+1e-3),vec2(-.7,.7));
float edge=(1.-smoothstep(.0,.05,min(min(f.x,f.y),min(1.-f.x,1.-f.y))));
c*=(.6+.5*lit*u_i);
return mix(c,u_c[0],edge*.8);}` },
  { id: "fresnel-lens", name: "Fresnel lens", family: "solid",
    about: "Concentric lens facets bending a moving field.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "rings", label: "Rings", min: 4, max: 20, step: 1,
      default: 9 },
    body: `vec3 shade(vec2 p){float r=length(p);
float f=fract(r*u_x*.7);
vec2 q=p+normalize(p+1e-4)*(f-.5)*.45*u_i;
float b=fbm(q*1.6+lp(.5));
vec3 c=ramp(.1+.8*b);
c*=.75+.25*f;
c=mix(c,u_c[0],(1.-smoothstep(.0,.03,f))*.7);
return c*(1.-smoothstep(1.3,1.9,r));}` },
  { id: "frost-glaze", name: "Frost glaze", family: "solid",
    about: "Horizontal frosted glass strips over a soft light.",
    colours: COOL, stillAt: 3,
    extra: { key: "strips", label: "Strips", min: 4, max: 16, step: 1,
      default: 8 },
    body: `vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float off=(hs(vec2(id,2.))-.5)*3.;
vec2 q=vec2(p.x*.8+off,p.y*.9+(f-.5)*.5);
float n=fbm(q+lp(.4));
vec3 c=ramp(clamp((n-.25)*1.7,0.,1.));
float gl=smoothstep(0.,.2,f)*(1.-smoothstep(.8,1.,f));
c=mix(c,u_c[4],(1.-gl)*.4*u_i);
c+=u_c[4]*(1.-smoothstep(.0,.04,f))*.35;
c*=.75+.25*gl;
c+=(hs(floor(p*160.))-.5)*.07;
return c*(1.-.35*smoothstep(.8,1.8,length(p)));}` },
];
