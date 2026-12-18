// Gradient techniques, part one. Every one reads the same ten sliders
// (slot 0..9) in its own meaning; labels are ours. GLSL is original.
import type { MarketingTechnique } from "./types";

const COLOURS = ["Shadow", "Deep tone", "Mid tone", "Light tone",
  "Highlight", "Backdrop"];
const FALL = [2, 1, 1, 1, .5, .5, 1, .9, .66, 0, 0, 0];
const mk = (t: Omit<MarketingTechnique, "colourLabels" | "backdrop"
  | "fallback" | "motionSlots" | "stillAt"> & { stillAt?: number }):
  MarketingTechnique => ({ colourLabels: COLOURS, backdrop: 5,
  fallback: FALL, motionSlots: [4], stillAt: 2, ...t });

export const FLUID = mk({ id: "fluid", name: "Fluid lobes",
  about: "Soft lobes of colour that swell and fold into each other.",
  labels: ["Lobe density", "Swell depth", "Fine detail", "Edge focus",
    "Flow strength", "Fold twist", "Colour reach", "Crest light",
    "Inner glow", "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(5)*.3*p.y)*p*S(0)*.55;vec2 d=vec2(.5,.25)*S(4)*2.;
vec2 w=vec2(fl(q+vec2(0.,1.3),d),fl(q+vec2(5.2,0.),-d));
float f=fl(q+(w-.5)*2.2*S(1),d*.7);
f+=(fl(q*2.7+w*2.,d*1.3)-.5)*.3*S(2);
f=nz(f);
float t=((f-.5)*S(3)*1.2+.5)*S(6);
vec3 c=spl(t,S(9)*.06);
c+=pal(min(1.,t+.2))*smoothstep(.55,.8,f)*S(7)*.2;
c+=u_c[4]*pow(max(f-.5,0.)*2.,2.)*S(8)*.45;
return mix(u_b,c,smoothstep(-.05,.3,t));}` });

export const FOLDS = mk({ id: "folds", name: "Stepped folds",
  about: "Folded colour cut into bands, dithered where they meet.",
  labels: ["Fold count", "Ribbon swell", "Stipple scale", "Band crispness",
    "Dither drift", "Vortex twist", "Transition span", "Highlight boost",
    "Edge softness", "Colour offset"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(5)*.4*p.y)*p*S(0)*.5;vec2 d=vec2(.4,.3)*S(4)*2.;
vec2 w=vec2(fl(q,d),fl(q+4.1,-d));
float f=nz(fl(q+(w-.5)*1.8*S(1),d));
float K=5.;float b=f*K;
vec2 g=floor(gl_FragCoord.xy/(1.+S(2)*1.2));
float th=hs(g+stp(2.))-.5;
float x=fract(b)+th*S(6)*.8;
float t=(floor(b)+smoothstep(.5-.5/S(3)*.5,.5+.5/S(3)*.5,x))/K;
t=clamp(t*1.1,0.,1.);
vec3 c=spl(t,S(9)*.05);
c*=.8+.55*(fl(q*1.3+3.,d)-.5)+.25*S(8)*f;
c+=u_c[4]*smoothstep(.0,.5,S(8)*.5-abs(fract(b)-.5))*S(7)*.08;
c+=u_c[4]*pow(max(f-.62,0.),2.)*S(7)*.9;
return mix(u_b,c,smoothstep(0.,.2,t+.05));}` });

export const PLEAT = mk({ id: "pleat", name: "Pleated ribbons",
  about: "Lit, ridged ribbons curving across the picture.",
  labels: ["Pleat count", "Wave depth", "Secondary pleats", "Ridge focus",
    "Drift strength", "Curl", "Ridge width", "Sheen", "Rim light",
    "Colour split"],
  body: `vec3 shade(vec2 p){
float cu=S(5)*.25;vec2 q=rot(.55+cu*sin(u_a))*p;
float w=fl(p*.9,vec2(.3,.2)*S(4))-.5;
float r=length(q-vec2(.5,-.7)*cu)*.7+q.x*.3;
float ph=(r*S(0)*1.4+w*S(1)*2.2)*3.14159-u_a;
ph+=S(2)*.5*sin(ph*2.+q.y*3.);
float h=sin(ph),dh=cos(ph);
float t=.5+.5*h;t=pow(t,1./S(6));
vec3 c=spl(t,S(9)*.05);
float lit=.55+.55*dh*S(3)*.5;
c*=lit;
c+=u_c[4]*pow(max(dh,0.),6.)*S(7)*.25;
c+=u_c[3]*pow(max(-dh,0.),8.)*S(8)*.2;
return mix(u_b,c,.97);}` });

export const SHAFTS = mk({ id: "shafts", name: "Light shafts",
  about: "Shafts of light fanning from a bright source above.",
  labels: ["Shaft count", "Shaft drift", "Shimmer layers", "Shaft focus",
    "Haze swirl", "Fan curve", "Fade length", "Crown bloom", "Dust glow",
    "Colour split"],
  body: `vec3 shade(vec2 p){
vec2 src=vec2(.35,1.5);vec2 d=p-src;
float a=atan(d.x,-d.y)+S(5)*.12*sin(u_a);float r=length(d);
float n=fl(vec2(a*3.,r*.8)*S(0)*.5,vec2(0.,S(4)*1.5));
float ray=.5+.5*sin(a*S(0)*14.+n*S(1)*5.+u_a*2.);
ray=pow(ray,S(3)*1.8);
float ray2=.5+.5*sin(a*S(0)*31.+n*3.-u_a*3.);
ray=mix(ray,ray*ray2,min(S(2),1.)*.6);
float fade=exp(-r*.9/S(6));
float t=clamp(ray*fade*1.5,0.,1.);
vec3 c=spl(t,S(9)*.05);
c+=u_c[4]*exp(-r*2.2)*S(7)*.5;
c+=pal(.7)*fl(p*2.,vec2(.5,.5))*fade*S(8)*.2;
return mix(u_b,c,smoothstep(0.,.15,t+fade*.2));}` });

export const RAYS = mk({ id: "rays", name: "Radial rays",
  about: "Rays, spires or a pinwheel turning around a centre.",
  labels: ["Ray count", "Ray swell", "Echo rays", "Ray sharpness",
    "Wobble strength", "Spiral twist", "Core width", "Core light",
    "Outer glow", "Colour split"],
  stillAt: 3,
  body: `vec3 shade(vec2 p){
float r=length(p),a=atan(p.y,p.x);
float K=floor(S(0)*2.+3.);
float wob=fl(vec2(a*2.,r*2.),vec2(0.,S(4)*2.))-.5;
float ph=a*K+S(5)*3.*r+wob*S(1)*2.+u_a;
float ray=pow(.5+.5*cos(ph),S(3)*1.5);
float ray2=.5+.5*cos(a*K*2.-(ph-u_a)*.5-u_a);
ray=mix(ray,ray*ray2,min(S(2),1.)*.5);
float core=exp(-r*r/(S(6)*.25));
float t=clamp(ray*(.35+.65*smoothstep(0.,1.2,r))+core*S(7)*.4,0.,1.);
vec3 c=spl(t,S(9)*.05);
c+=u_c[4]*core*S(7)*.4;
c+=pal(.6)*exp(-abs(r-.9)*3.)*S(8)*.2;
return mix(u_b,c,smoothstep(0.,.2,t+.1));}` });

export const ARMS = mk({ id: "arms", name: "Spiral arms",
  about: "Arms of light winding out of a bright core.",
  labels: ["Arm count", "Arm swell", "Fine arms", "Arm focus",
    "Dust drift", "Winding", "Core size", "Core light", "Halo",
    "Colour split"],
  stillAt: 3,
  body: `vec3 shade(vec2 p){
float r=length(p)+.001,a=atan(p.y,p.x);
float K=floor(S(0)+1.);
float dust=fl(p*2.5,vec2(.3,.3)*S(4))-.5;
float ph=a*K-log(r)*(2.+S(5)*3.)+u_a+dust*S(1)*2.;
float arm=pow(.5+.5*cos(ph),S(3)*1.6);
float arm2=pow(.5+.5*cos(ph*2.+1.),2.);
arm=mix(arm,arm*arm2,min(S(2),1.)*.5);
float core=exp(-r*r/(S(6)*.16+.02));
float t=clamp(arm*exp(-r*.7)*1.4+core*S(7)*.5,0.,1.);
vec3 c=spl(t,S(9)*.05);
c+=u_c[4]*core*S(7)*.5;
c+=pal(.5)*exp(-r*1.5)*S(8)*.2;
return mix(u_b,c,smoothstep(0.,.25,t+.12));}` });
