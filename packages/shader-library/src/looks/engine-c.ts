// Single pieces, part one: glass, waves and gradients on mono ramps.
import { piece } from "./piece";

const MONO = ["#0c0d10", "#3a3f48", "#a9afb9", "#f6f7f9"];
const MONO_L = ["Ink", "Graphite", "Silver", "White"];

export const FLUTE_GLASS = piece({ id: "flute-glass",
  name: "Fluted glass",
  about: "Reeded glass bending a drifting monochrome picture.",
  labels: ["Scale", "Bend", "Flute width", "Warp", "Detail", "Contrast",
    "Brightness", "Drift"],
  colours: MONO, colourLabels: MONO_L, motionSlots: [7],
  speedLabel: "Speed and direction", stillAt: 3,
  body: `vec3 shade(vec2 p){
float n=1./(S(2)*.3+.012);
float cell=floor(p.x*n),fx=fract(p.x*n)-.5;
vec2 q=p;q.x+=fx/n*S(1)*3.;
q.y+=S(3)*.5*sin(q.x*3.+u_a);
vec2 d=vec2(.9,.4)*(S(7)+.4)*2.;
float f=fl(q*S(0)*.7,d)+.35*(fl(q*S(0)*S(4)*1.4+3.,d)-.5);
f=nz(f);f=clamp((f-.5)*S(5)*1.4+.5+S(6)*.5,0.,1.);
f=mix(f,smoothstep(0.,1.,f),.6);
vec3 c=pal(f)*(.78+.34*cos(fx*3.14159));
c*=1.-.6*smoothstep(.4,.5,abs(fx));
c*=.85+.3*smoothstep(-1.,1.,p.y);
return c;}` });

export const WAVE_BANDS = piece({ id: "wave-bands", name: "Wave bands",
  about: "Soft monochrome bands of light rolling in slow waves.",
  labels: ["Scale", "Wave strength", "Warp", "Detail", "Contrast",
    "Brightness", "Drift"],
  colours: MONO, colourLabels: MONO_L, motionSlots: [6],
  speedLabel: "Speed and direction", stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0)*.8;vec2 d=vec2(.5,.1)*(S(6)+.2)*2.;
float w=fl(q*.7,d)-.5;
float y=q.y*1.4+w*(S(2)*40.+1.5)+S(1)*.6*sin(q.x*1.6+u_a);
float f=.5+.5*sin(y*3.14159*S(3)*.9+u_a);
f=pow(f,1.3);
f=clamp((f-.5)*S(4)+.5+S(5)*.5,0.,1.);
return pal(f);}` });

export const WAVE_CENTRE = piece({ id: "wave-centre",
  name: "Dimmed centre waves",
  about: "Liquid waves of light, dimmed towards the middle.",
  labels: ["Scale", "Flow distortion", "Highlight strength",
    "Centre dimming"],
  colours: MONO, colourLabels: MONO_L, speedLabel: "Speed and direction",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0)*.9;vec2 d=vec2(.6,.2);
vec2 w=vec2(fl(q,d),fl(q+4.,-d))-.5;
float y=q.y*1.6+w.x*S(1)*3.+.4*sin(q.x*1.3+u_a);
float f=.5+.5*sin(y*5.5-w.y*S(1)*2.+u_a);
float hi=pow(f,3.)*S(2);
float dim=1.-S(3)*exp(-dot(p,p)*1.3);
return pal(clamp(f*.45+hi*.7,0.,1.)*dim);}` });

export const STRIPE_FOLDS = piece({ id: "stripe-folds",
  name: "Folded stripes",
  about: "A flowing gradient of folded stripes in four colours.",
  labels: ["Scale", "Flow depth", "Softness", "Angle"],
  colours: ["#f4f1ff", "#2a1b6e", "#7a8cff", "#ff8fb0"],
  colourLabels: ["Light", "Deep", "Cool", "Warm"],
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(3)*.0175)*p*S(0);vec2 d=vec2(.4,.3);
float w=fl(q*.8,d)-.5;
float ph=q.x*1.7+w*S(1)*4.+u_a;
float f=.5+.5*sin(ph)*mix(1.,sin(q.y*2.+w*3.),.5);
f=smoothstep(.5-.5*(1.-S(2)),.5+.5*(1.-S(2))+.001,f)*.0+f;
float t=fract(f*1.2+w*.6);
vec3 c=pal(t);
return mix(c,u_c[0],.15*(1.-S(2)));}` });

export const DITHER_WAVE = piece({ id: "dither-wave", name: "Dithered wave",
  about: "Rippled monochrome swell with fine light on each crest.",
  labels: ["Wave height", "Wave frequency", "Fill level", "Dither spread",
    "Pixel size"],
  colours: ["#e8eef5"], colourLabels: ["Wave colour"], backdrop: 0,
  fallback: [.1, 1.5, .45, .5, 3, 0, 0, 0, 0, 0, 0, 0],
  body: `vec3 shade(vec2 p){
vec2 g=floor(gl_FragCoord.xy/max(S(4),1.))*max(S(4),1.);
vec2 q=(g*2.-u_res)/u_res.y;
float y=q.y*.5+.5;
float w=S(0)*(sin(q.x*S(1)*4.+u_a)+.5*sin(q.x*S(1)*9.-u_a*2.));
float lvl=S(2)+w;
float th=hs(g+stp(3.))-.5;
float m=step(y,lvl+th*S(3)*.3);
vec3 bg=vec3(.04,.045,.05);
return mix(bg,u_c[0],m);}` });
