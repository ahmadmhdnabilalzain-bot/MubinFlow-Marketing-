// Single pieces, part three: petals, particles, rings and terrain.
import { piece } from "./piece";

export const PETAL = piece({ id: "iridescent-petal",
  name: "Iridescent petals",
  about: "Curled petal ridges with a silver and rainbow sheen.",
  labels: ["Exposure", "Scale", "Petal curl", "Ridge density",
    "Iridescence"],
  colours: ["#0a0b12", "#c8ccd8", "#e9ecf2"],
  colourLabels: ["Dark membrane", "Silver reflection", "Background"],
  backdrop: 2, stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(1)*.9;float r=length(q),a=atan(q.y,q.x);
float petal=sin(a*5.+u_a)*.5+.5;
float ph=r*S(3)*7.-S(2)*1.6*petal*r+u_a;
float h=.5+.5*sin(ph);
float rim=pow(h,2.);
vec3 irid=.5+.5*cos(TAU*((ph-u_a)/TAU*.5+vec3(0.,.33,.67)));
vec3 c=mix(u_c[0],u_c[1],rim);
c=mix(c,c*irid*1.5,S(4)*.4);
c*=S(0)*(1.-smoothstep(.1,2.4,r));
return mix(u_b*.2,c,(1.-smoothstep(.2,2.2,r)));}` });

export const WARP = piece({ id: "light-warp", name: "Light warp",
  about: "Strands of light pinched through a narrow waist.",
  labels: ["Zoom", "Waist width", "Flare", "Twist", "Strands",
    "Streak length", "Glow", "Exposure"],
  colours: ["#ffb35c", "#7fc8ff", "#b48cff"],
  colourLabels: ["Warm streaks", "Cool glints", "Violet glints"],
  backdrop: -1, speedLabel: "Flow speed", stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);q=rot(S(3)*.3*q.x)*q;
float waist=S(1)*.3+.015+S(2)*.5*q.x*q.x;
float s=q.y/waist;
float id=floor(s*S(4)*.12+0.);
float fr=fract(s*S(4)*.12);
float ph=hs(vec2(id,2.));
float line=exp(-pow((fr-.5)*S(4)*.12*1.2,2.)*6.);
float run=.5+.5*sin(q.x*3./S(5)+ph*TAU-u_a*(1.+floor(ph*3.)));
float env=exp(-abs(s)*.25)*exp(-q.x*q.x*.5);
vec3 col=mix(u_c[0],mix(u_c[1],u_c[2],ph),smoothstep(.2,.9,abs(q.x)*.7+ph*.3));
vec3 c=col*line*run*env*1.4;
c+=u_c[0]*exp(-abs(q.y)/(waist*2.5)-q.x*q.x)*S(6)*.18;
return c*S(7);}` });

export const LIQUID = piece({ id: "liquid-surface",
  name: "Liquid surface",
  about: "Satin liquid with slow swells and a film of colour.",
  labels: ["Iridescence", "Zoom", "Swell radius"],
  colours: ["#07080d", "#5d6b86", "#f1f4fb"],
  colourLabels: ["Shadow", "Mid-tone", "Highlight"], motionSlots: [2],
  fallback: [1, 1, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0], stillAt: 3,
  choiceKeys: ["view", "interactive"],
  body: `float hgt(vec2 w,float sw){vec2 d=vec2(.5,.2);
return (fl(w,d)*1.2+.4*fl(w*2.3+4.,d))*sw;}
vec3 shade(vec2 p){
p+=(u_m-.5)*vec2(.2,-.2)*(1.-S(13));
float sw=S(2)/100.;
vec3 env=mix(u_c[1]*.5,u_c[2],smoothstep(-.2,1.,p.y));
vec2 w;float haze=0.;
if(S(12)<.5){
float hz=.12;if(p.y>hz)return mix(u_c[0]*.6,env*.45,smoothstep(hz,1.6,p.y));
float z=1./(hz-p.y+.015);haze=exp(-z*.12);
w=vec2(p.x*z*.9,z*.8)*S(1)*.22;
}else w=p*S(1)*.4;
float e=.03;
float h=hgt(w,sw);
vec2 g=vec2(hgt(w+vec2(e,0.),sw)-hgt(w-vec2(e,0.),sw),
hgt(w+vec2(0.,e),sw)-hgt(w-vec2(0.,e),sw))/(2.*e);
vec3 n=normalize(vec3(-g*2.2,1.));
float fr=pow(1.-clamp(n.z,0.,1.),1.5);
vec3 L=normalize(vec3(.4,.6,.7));
float spec=pow(max(dot(reflect(vec3(0,0,-1.),n),L),0.),30.);
vec3 c=mix(u_c[0],env*.9,fr*1.6+.1);
vec3 film=.5+.5*cos(TAU*(h*1.8*S(0)+fr*2.+vec3(0.,.33,.67)));
c=mix(c,c*.4+film*.9*fr,clamp(S(0)*.45,0.,.8));
c+=u_c[2]*spec*.7;
c=mix(c,env*.5,(1.-haze)*S(12)*0.+(S(12)<.5?(1.-haze)*.6:0.));
return c;}` });

export const GRAINS = piece({ id: "melting-grains", name: "Melting grains",
  about: "Warm grains settling and melting into a glowing shape.",
  labels: ["Composition size", "Grain density", "Exposure"],
  colours: ["#14110f", "#e0902c", "#ffe7bd"],
  colourLabels: ["Charcoal", "Amber", "Champagne"], backdrop: 0,
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);
float sx=.4*sin(q.y*2.2+u_a)+.18*sin(q.y*4.4-u_a*2.);
float n=fl(q*2.,vec2(0.,.5))-.5;
float m=(1.-smoothstep(.1,.45,abs(q.x-sx)+n*.35));
float sz=u_res.y/(S(1)*.95);
vec2 g=gl_FragCoord.xy/sz;vec2 id=floor(g),f=fract(g)-.5;
vec2 j=(vec2(hs(id),hs(id+3.))-.5)*.35;
vec2 c=f-j;float rad=.44;
float keep=step(hs(id+9.),m*1.25);
float r=length(c);
vec2 nn=c/rad;float z=sqrt(max(1.-dot(nn,nn),0.));
float lit=dot(normalize(vec3(nn,z)),normalize(vec3(-.5,.6,.7)))*.5+.5;
lit=pow(lit,1.6);
vec3 col=mix(u_c[1]*.45,u_c[2],lit)*(.35+.9*lit)*S(2);
float sph=(1.-smoothstep(rad-.1,rad,r))*keep;
vec3 bg=u_b+u_c[1]*m*.1+u_b*fl(q*3.,vec2(.2,.2));
return mix(bg,col,sph);}` });

export const NEURAL = piece({ id: "neural-noise", name: "Neural noise",
  about: "Green filaments of noise that follow the pointer.",
  labels: ["Noise scale", "Glow intensity", "Pointer influence"],
  colours: ["#04080a", "#39ff88", "#e8fff0"],
  colourLabels: ["Background", "Filament green", "Scroll highlight"],
  backdrop: 0, motionSlots: [2], speedLabel: "Flow speed", stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 m=(u_m-.5)*vec2(2.,-2.);
vec2 q=p*S(0)*1.4+m*S(2)*.4;vec2 d=vec2(.4,.3);
float acc=0.;
for(int i=0;i<3;i++){float f=float(i);
float n=fl(q*(1.+f*.8)+f*3.,d);
acc+=pow(rdg(fract(n*4.+f*.3)),9.)*(1.-f*.25);}
float near=exp(-length(p-m)*2.);
vec3 c=u_c[1]*acc*S(1)*(.4+near*S(2));
c+=u_c[2]*pow(acc,3.)*near*.5;
return u_b+c;}` });

export const TELEVISION = piece({ id: "old-television",
  name: "Old television",
  about: "Soft bloom and drifting noise like a tired old screen.",
  labels: ["Bloom spread", "Noise scale", "Pointer influence"],
  colours: ["#f1ebd8", "#0a0907"], colourLabels: ["Light colour",
    "Dark colour"], backdrop: 1, motionSlots: [2], stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 m=(u_m-.5)*2.;
float n=fl(p*S(1)*3.,vec2(0.,1.));
float roll=fl(vec2(0.,p.y*.6),vec2(0.,.5));
float scan=.9+.1*sin(gl_FragCoord.y*1.6);
float bl=exp(-dot(p-m*S(2)*.3,p-m*S(2)*.3)*.9/S(0))*.6;
float v=clamp(n*.7+roll*.4+bl,0.,1.)*scan;
float flick=.96+.04*sin(u_a*6.);
return mix(u_b,u_c[0],v*v*flick);}` });

export const VEIL = piece({ id: "particle-veil", name: "Particle veil",
  about: "A fabric of silver particles and filaments, folding in waves.",
  labels: ["Particle density", "Fabric twist", "Wave depth",
    "Particle size", "Filament opacity", "Wire opacity", "Zoom"],
  colours: ["#05060a", "#d6dbe6", "#8fb4ff"],
  colourLabels: ["Background", "Silver particles", "Cold highlights"],
  backdrop: 0, speedLabel: "Flow speed", stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(1)*.2)*p/S(6);
float h=S(2)*.35*sin(q.x*2.+u_a)*cos(q.y*1.7+u_a)+.0;
vec2 u=vec2(q.x,q.y+h);
float dens=S(0)*.12;
vec2 g=u*dens;vec2 id=floor(g),f=fract(g)-.5;
vec2 j=vec2(hs(id),hs(id+7.))-.5;
float r=length(f-j*.6);
float dot_=(1.-smoothstep(0.,S(3)*.09,r));
float wire=exp(-pow(abs(fract(g.x)-.5)-.5,2.)*0.)*0.;
float fil=pow(.5+.5*sin(u.x*dens*3.14+u.y*2.+u_a),20.)*S(4)*.35;
float grid=((1.-smoothstep(0.,.04,abs(f.x)))
+(1.-smoothstep(0.,.04,abs(f.y))))*S(5)*.12;
vec3 c=u_c[1]*dot_*(.5+.5*hs(id+3.));
c+=u_c[2]*(fil+grid)*exp(-dot(q,q)*.4);
return u_b+c;}` });

export const PHOSPHOR = piece({ id: "phosphor-flow",
  name: "Phosphor folds",
  about: "Silver folds glowing like phosphor on a graphite ground.",
  labels: ["Zoom", "Glow intensity"],
  colours: ["#0e1013", "#aab3c2", "#ffffff"],
  colourLabels: ["Graphite background", "Silver folds",
    "White highlights"], backdrop: 0, speedLabel: "Flow speed",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);vec2 d=vec2(.4,.25);
vec2 w=vec2(fl(q,d),fl(q+4.,-d))-.5;
float f=fl(q*.9+w*2.2,d*.7);
float fold=pow(rdg(fract(f*5.)),5.);
float body_=smoothstep(.3,.8,f);
vec3 c=u_c[1]*(body_*.25+fold*.6)+u_c[2]*pow(fold,3.)*body_*S(1)*.5;
c+=u_c[1]*exp(-dot(q,q)*.6)*.08*S(1);
return u_b+c;}` });

export const PIXEL_BEAMS = piece({ id: "pixel-beams", name: "Pixel beams",
  about: "Plasma cut into big pixels, swept by diagonal beams.",
  labels: ["Pixel size", "Threshold", "Plasma density", "Plasma contrast",
    "Wave frequency", "Wave strength", "Wave angle"],
  colours: ["#0a0d1a", "#cfe0ff"], colourLabels: ["Dark colour",
    "Light colour"], backdrop: 0, speedLabel: "Animation speed",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 g=floor(gl_FragCoord.xy/max(S(0),1.))*max(S(0),1.);
vec2 q=(g*2.-u_res)/u_res.y;
float pl=fl(q*(.6+S(2)*3.),vec2(.5,.2));
pl=clamp((pl-.5)*S(3)+.5,0.,1.);
float wv=.5+.5*sin(dot(q,vec2(cos(S(6)*.01745),sin(S(6)*.01745)))*S(4)*3.-u_a);
float v=mix(pl,wv,.35)*mix(1.,wv,S(5)*.5);
float th=(hs(g+stp(1.))-.5)*.12;
float m=step(S(1),v+th);
return mix(u_b,u_c[1],m);}` });
