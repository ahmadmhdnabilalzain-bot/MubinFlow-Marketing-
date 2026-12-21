import type { MarketingShaderDef } from "../types";
import { COOL, NIGHT, WARM } from "./palette";

// Silk and sheen: a height field, lit from one side.
const LIT = `vec3 lit(vec2 p,float k){
float e=.012;
float hx=hgt(p+vec2(e,0.))-hgt(p-vec2(e,0.));
float hy=hgt(p+vec2(0.,e))-hgt(p-vec2(0.,e));
vec3 n=normalize(vec3(-hx*k,-hy*k,2.*e));
vec3 l=normalize(vec3(cos(u_a)*.5,.6,.7));
float d=clamp(dot(n,l),0.,1.);
float s=pow(clamp(dot(reflect(-l,n),vec3(0.,0.,1.)),0.,1.),18.);
return vec3(d,s,hgt(p));}
`;

export const FABRIC_SHADERS: MarketingShaderDef[] = [
  { id: "satin-silk", name: "Satin silk", family: "fabric",
    about: "Smooth satin drifting in long, lit folds.",
    colours: NIGHT, stillAt: 3,
    extra: { key: "fold", label: "Fold depth", min: 0.5, max: 3,
      step: 0.1, default: 1.5 },
    body: `float hgt(vec2 p){vec2 w=vec2(vn(p*.7+lp(.4)),
vn(p*.7+4.+lp(.4)))*2.-1.;p+=w*1.3;
return .5+.5*sin(p.x*1.7+p.y*.8+w.x*2.);}
${LIT}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.3);
vec3 c=ramp(.15+.6*r.x*r.z+.2*r.z);
return c*(.5+.7*r.x)+u_c[4]*r.y*.7*u_i;}` },
  { id: "folded-silk", name: "Folded silk", family: "fabric",
    about: "Crisp creases in a warm, folded sheet.",
    colours: WARM, stillAt: 3,
    extra: { key: "creases", label: "Crease depth", min: 0.5, max: 3,
      step: 0.1, default: 1.5 },
    body: `float hgt(vec2 p){vec2 w=vec2(vn(p*.8+lp(.4)),
vn(p*.8+7.+lp(.4)))*2.-1.;p+=w*1.4;
return 1.-abs(sin(p.x*1.5+p.y*.9+w.y*2.));}
${LIT}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.25);
vec3 c=ramp(.1+.6*r.x+.15*r.z);
return c*(.55+.6*r.x)+u_c[4]*r.y*.5*u_i;}` },
  { id: "shell-nacre", name: "Shell nacre", family: "fabric",
    about: "Pearly thin-film shimmer, like the inside of a shell.",
    colours: COOL, stillAt: 4,
    extra: { key: "shimmer", label: "Shimmer", min: 0.5, max: 4,
      step: 0.1, default: 2 },
    body: `vec3 shade(vec2 p){
float t=fbm(p*.9+lp(.4))*2.2+p.x*.3;
float film=.5+.5*sin(t*u_x*2.+u_a);
float sheen=.5+.5*sin(p.x*7.+t*5.+p.y*3.);
vec3 c=mix(u_c[4],ramp(film),.55*u_i);
c=mix(c,u_c[2],sheen*.18);
return mix(u_c[0],c,.35+.65*smoothstep(-1.2,.6,p.y+t*.3));}` },
  { id: "brushed-disc", name: "Brushed disc", family: "fabric",
    about: "A turning disc of brushed metal with a conic glint.",
    colours: NIGHT, stillAt: 2,
    extra: { key: "brush", label: "Brush fineness", min: 40, max: 200,
      step: 5, default: 110 },
    body: `vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float gr=vn(vec2(r*u_x,3.))*.5+vn(vec2(r*u_x*2.7,9.))*.5;
float sp=pow(.5+.5*cos(2.*(a-u_a)),5.);
float sp2=pow(.5+.5*cos(2.*(a+u_a*2.)+1.),9.);
vec3 c=ramp(.2+.25*gr+.55*sp*u_i);
c+=u_c[4]*sp2*.35*(gr+.3)*u_i;
float disc=(1.-smoothstep(.9,.92,r))*smoothstep(.12,.14,r);
float rim=(1.-smoothstep(.0,.02,abs(r-.9)));
vec3 bg=u_c[0]*(1.-.5*r*.5);
return mix(bg,c,disc)+u_c[4]*rim*.4;}` },
];
