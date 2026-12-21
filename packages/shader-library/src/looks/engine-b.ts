// Gradient techniques, part two (same ten sliders, own meanings).
import type { MarketingTechnique } from "./types";

const COLOURS = ["Shadow", "Deep tone", "Mid tone", "Light tone",
  "Highlight", "Backdrop"];
const FALL = [2, 1, 1, 1, .5, .5, 1, .9, .66, 0, 0, 0];
const mk = (t: Omit<MarketingTechnique, "colourLabels" | "backdrop"
  | "fallback" | "motionSlots" | "stillAt"> & { stillAt?: number }):
  MarketingTechnique => ({ colourLabels: COLOURS, backdrop: 5,
  fallback: FALL, motionSlots: [4], stillAt: 2, ...t });

export const HORIZON = mk({ id: "horizon", name: "Horizon arc",
  about: "The curved edge of a bright world with a band of atmosphere.",
  labels: ["Wave frequency", "Second wave", "Ripple depth", "Edge falloff",
    "Air warp", "Orbit twist", "Air thickness", "Crest light",
    "Edge split", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=p-vec2(0.,-2.6+S(5)*.05);
float r=length(q);float a=atan(q.x,q.y);
float lim=2.2+.05*sin(a*S(0)*6.+u_a)+.03*sin(a*S(1)*9.-u_a*2.)
+.04*S(2)*(fl(vec2(a*4.,0.),vec2(S(4),0.))-.5);
float d=lim-r;
float t=exp(-max(-d,0.)*S(3)*6.)*smoothstep(-.1,.9*S(6),d+.5*S(6));
t=clamp(t,0.,1.);
vec3 c=spl(t,S(8)*.04+S(9)*.05);
c+=u_c[4]*exp(-abs(d)*14.)*S(7)*.35;
float sky=smoothstep(.0,1.,p.y*.5+.5);
c=mix(c,mix(u_b,u_c[1],sky*.4),1.-smoothstep(-.1,.4,d));
return c;}` });

export const FOIL = mk({ id: "foil", name: "Iridescent foil",
  about: "Contour bands of changing colour, like film on metal.",
  labels: ["Band frequency", "Path span", "Fringe orders", "Highlight focus",
    "Phase drift", "Surface tilt", "Bevel depth", "Coat sheen",
    "Dispersion", "Phase split"],
  body: `vec3 shade(vec2 p){
vec2 q=p*.8;vec2 d=vec2(.4,.2)*S(4)*2.;
vec2 w=vec2(fl(q,d),fl(q+3.7,-d));
float h=fl(q+(w-.5)*1.4*S(1),d*.6)+S(5)*.08*q.x;
float f=h*S(0)*2.2;
float t=.5+.5*sin(f*TAU+S(2)*sin(f*TAU*2.));
vec3 c=spl(t,S(9)*.06+S(8)*.03);
float lit=pow(.5+.5*sin(h*TAU*S(6)*2.+u_a),S(3)*2.);
c+=u_c[4]*lit*S(7)*.22;
c*=.75+.25*h;
return mix(u_b,c,smoothstep(.0,.15,h));}` });

export const CHLADNI = mk({ id: "chladni", name: "Standing waves",
  about: "Nodal lines of a vibrating plate, glowing and shifting.",
  labels: ["Mode frequency", "Mode mix", "Overtones", "Line focus",
    "Plate wobble", "Mode rotation", "Line width", "Line light",
    "Plate glow", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(5)*.2*sin(u_a))*p;
q+=(fl(p*1.3,vec2(S(4),0.))-.5)*.15*S(4);
float k=S(0)*2.2;
float a=sin(k*q.x*3.14)*sin(k*1.3*q.y*3.14);
float b=sin(k*1.3*q.x*3.14)*sin(k*q.y*3.14);
float u=a*cos(u_a)+b*sin(u_a)*S(1)+S(2)*.2*sin(k*q.x*q.y*3.);
float line=exp(-abs(u)*S(3)*6./S(6));
float t=clamp(line*.9+.1*(.5+.5*u),0.,1.);
vec3 c=spl(clamp(t+.25*sin(u*2.5+u_a),0.,1.),S(9)*.05);
c*=(1.-smoothstep(.2,2.3,length(p)));
c+=u_c[4]*line*line*S(7)*.3;
c+=pal(.4)*(.5+.5*u)*S(8)*.12;
return mix(u_b,c,smoothstep(0.,.3,t+.1));}` });

export const CREST = mk({ id: "crest", name: "Brushed crests",
  about: "Fine filaments of light combed along flowing crests.",
  labels: ["Crest frequency", "Crest swell", "Filament layers",
    "Filament focus", "Flow strength", "Comb twist", "Spread",
    "Tip light", "Haze", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(5)*.25*p.x)*p;vec2 d=vec2(.5,.9)*S(4)*2.4;
float w=fl(q*.9*S(0)*.4,d)-.5;
float acc=0.;
for(int i=0;i<4;i++){float f=float(i)*.6;
float ln=fl(vec2(q.x*(6.+f*5.)*S(0)*.4+w*S(1)*4.,q.y*.5+f),d*.5);
acc+=pow(1.-abs(2.*ln-1.),S(3)*6.+2.)*(1.-f*.3)*min(1.,S(2)*.6+.4);}
float t=1.-exp(-acc*.7);
t*=(1.-smoothstep(-.2,1.3,q.y*S(6)*.6+.2))
*(1.-smoothstep(.3,2.2,length(p*vec2(.7,1.))));
vec3 c=spl(t,S(9)*.05);
c+=u_c[4]*t*t*S(7)*.3;
c+=pal(.3)*fl(p*1.5,d)*S(8)*.12;
return mix(u_b,c,smoothstep(0.,.1,t));}` });

export const BEAM = mk({ id: "beam", name: "Shimmer beam",
  about: "A slanted beam of light with a corona and long shimmer.",
  labels: ["Shimmer frequency", "Beam bend", "Overtones", "Core focus",
    "Streak drift", "Beam slant", "Corona span", "Core bloom",
    "Halo glow", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(.6+S(5)*.15)*p;
float bend=(fl(vec2(q.x*.8,0.),vec2(S(4),0.))-.5)*S(1)*.5;
float d=abs(q.y-bend);
float sh=fl(vec2(q.x*S(0)*3.,q.y*.5),vec2(S(4)*4.,0.));
float core=exp(-d*d*S(3)*40.);
float hal=exp(-d*3./S(6));
float d2=abs(q.y-bend*.6+.55);
float ghost=exp(-d2*d2*S(3)*24.)*(.35+.4*sh);
float t=clamp(core*(.6+.6*sh*(.5+S(2)*.3))+hal*.35*S(8)+ghost*.45,0.,1.);
vec3 c=spl(t,S(9)*.05);
c+=u_c[4]*core*S(7)*.3;
c+=u_c[3]*exp(-length(p-vec2(.7,.4))*3.)*S(8)*.18;
return mix(u_b,c,smoothstep(0.,.1,t));}` });

export const HALFTONE = mk({ id: "halftone", name: "Halftone mesh",
  about: "Colour built from a dot screen that swells and fades.",
  labels: ["Screen pitch", "Field swell", "Dot variation", "Dot focus",
    "Field drift", "Screen angle", "Dot reach", "Dot light",
    "Soft edge", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=p*.7;vec2 d=vec2(.3,.4)*S(4)*2.;
float f=fl(q*S(0)*.6+(fl(q+3.,d)-.5)*S(1),d);
float ang=S(5)*.4+.5;
vec2 g=rot(ang)*p*S(0)*14.;
vec2 cell=fract(g)-.5;
float r=length(cell);
float rad=clamp(f*S(6)*.9+S(2)*.03*hs(floor(g)),0.,.75);
float aa=.08+S(8)*.12;
float m=(1.-smoothstep(rad-aa,rad+aa,r));
m=pow(m,S(3));
vec3 c=spl(f,S(9)*.05);
c=mix(u_b,c,m);
c+=u_c[4]*m*f*S(7)*.2;
return c;}` });

export const FLUTES = mk({ id: "flutes", name: "Fluted glass",
  about: "Reeded glass bending a soft gradient behind it.",
  labels: ["Flute density", "Bend depth", "Light layers", "Flute focus",
    "Flow strength", "Slant", "Flute width", "Edge light", "Glow",
    "Colour split"],
  body: `vec3 shade(vec2 p){
float n=S(0)*14.+4.;
float x=p.x+.1*S(5)*p.y;
float cell=floor(x*n),fx=fract(x*n)-.5;
float lens=sin(fx*3.14159)*S(1)*.35/S(6);
vec2 q=vec2(p.x+lens,p.y)*.8;vec2 d=vec2(.3,.4)*S(4)*2.;
float f=fl(q*1.3+(fl(q+4.,d)-.5)*S(2)*.8,d);
f=clamp((f-.5)*S(3)*1.4+.5,0.,1.);
vec3 c=spl(f,S(9)*.04);
c*=.8+.25*cos(fx*3.14159*.9);
c+=u_c[4]*pow(abs(fx)*2.,6.)*S(7)*.12;
c+=pal(.7)*f*f*S(8)*.12;
return mix(u_b,c,smoothstep(0.,.2,f+.1));}` });

export const DRIP = mk({ id: "drip", name: "Hanging fingers",
  about: "Fingers of colour hanging and flowing downwards.",
  labels: ["Finger frequency", "Finger reach", "Fine fingers",
    "Band focus", "Shear strength", "Cross current", "Edge span",
    "Crest light", "Tip split", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=p;q.x+=S(5)*.15*sin(q.y*2.+u_a);
float n=fl(vec2(q.x*S(0)*1.6,q.y*.4),vec2(0.,-S(4)*2.));
float fing=.5+.5*sin(q.x*S(0)*6.+n*3.*S(4));
float len=S(1)*.9*(.5+.5*fl(vec2(q.x*S(0)*.8,3.),vec2(0.,S(4))));
float y=(1.-(q.y*.5+.5));
float t=clamp(1.-y/(len+.15),0.,1.)*mix(.6,1.,fing);
t+=S(2)*.05*(fl(q*6.,vec2(0.,-1.))-.5);
t=clamp((t-.5)*S(3)+.5,0.,1.);
vec3 c=spl(t,S(9)*.05+S(8)*.02);
c+=u_c[4]*pow(t,4.)*S(7)*.2;
return mix(u_b,c,smoothstep(.0,.2,t+S(6)*.05));}` });
