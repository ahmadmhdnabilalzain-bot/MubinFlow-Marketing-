// Single pieces, part four: blooms, rings, silks and terrain.
import { piece } from "./piece";

export const BLOOM = piece({ id: "prismatic-bloom",
  name: "Prismatic bloom",
  about: "Silver filaments folding into a bloom with a rainbow edge.",
  labels: ["Filament density", "Fold depth", "Silk sheen", "Iridescence",
    "Filament opacity", "Zoom", "Surface motion", "Pointer response"],
  colours: ["#050609", "#dfe5ee", "#a78bff"],
  colourLabels: ["Background", "Silver filaments", "Iridescent tint"],
  backdrop: 0, motionSlots: [6, 7], speedLabel: "Motion speed",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 m=(u_m-.5)*vec2(2.,-2.);
vec2 q=(p+m*S(7)*.15)/S(5);float r=length(q),a=atan(q.y,q.x);
float fold=S(1)*.5*sin(a*3.+u_a)+S(6)*.3*sin(a*5.-u_a*2.);
float rr=r+fold*.25;
float f=fl(vec2(a*S(0)*.05,rr*3.),vec2(0.,.5));
float fil=pow(rdg(fract(f*S(0)*.12+rr)),6.)*S(4);
float sheen=pow(.5+.5*cos(a*2.-u_a+rr*5.),4.)*S(2);
vec3 irid=.5+.5*cos(TAU*(rr*.8+vec3(0.,.33,.67)));
vec3 c=u_c[1]*fil*(1.-smoothstep(.2,2.1,r));
c=mix(c,c*irid*1.6,S(3)*.8);
c+=u_c[2]*sheen*.18*(1.-smoothstep(.2,1.6,r));
return u_b+c;}` });

export const SPECTRUM = piece({ id: "radial-spectrum",
  name: "Radial spectrum",
  about: "Filaments of light fanning around a bright inner aperture.",
  labels: ["Size", "Inner aperture", "Turbulence", "Filament density",
    "Exposure", "Angular drift"],
  colours: ["#f2f4ff"], colourLabels: ["Filaments"], backdrop: -1,
  motionSlots: [5], stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);float r=length(q),a=atan(q.y,q.x)+S(5)*1.5*sin(u_a);
float tur=(fl(vec2(a*1.5,r*2.),vec2(0.,.6))-.5)*S(2);
float f=fl(vec2(a*S(3)*3.,r*1.6+tur),vec2(0.,-.5));
float fil=pow(rdg(f),6.);
float ap=smoothstep(S(1)*.9,S(1)*.9+.25,r);
float fade=exp(-(r-S(1))*1.1);
vec3 hue=.5+.5*cos(TAU*(a/TAU*2.+r*.4+vec3(0.,.33,.67)));
vec3 c=mix(u_c[0],hue,.55)*fil*ap*fade*S(4);
c+=u_c[0]*exp(-pow((r-S(1)*.9)*6.,2.))*.35;
return c;}` });

export const RIPPLE = piece({ id: "ripple-bands",
  name: "Ripple bands",
  about: "Bands of light pulsing outward and bending as they go.",
  labels: ["Band density", "Pulse size", "Refraction", "Glow",
    "Diffusion", "Band angle"],
  colours: [], colourLabels: [], backdrop: -1, stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(5)*.01745)*p;
float r=length(q);
float bend=(fl(q*1.2,vec2(.3,.2))-.5)*S(2)*3.;
float ph=(r+bend)*S(0)*1.2-u_a*2.;
float band=pow(.5+.5*sin(ph),1.+S(4)*0.);
float env=exp(-r*r/(S(1)*S(1)));
float g=exp(-r*1.4)*S(3)*.5;
vec3 h=.5+.5*cos(TAU*(r*.35+vec3(0.,.33,.67)));
vec3 c=mix(vec3(.06,.07,.1),h,band*env*.9);
c+=vec3(.9,.95,1.)*g*.4*(1.-S(4)*.3);
return c;}` });

export const RINGS = piece({ id: "ring-lines", name: "Ring lines",
  about: "Fine concentric lines, bent and lit like a glowing ring.",
  labels: ["Line density", "Ring size", "Distortion", "Glow",
    "Diffusion"],
  colours: [], colourLabels: [], backdrop: -1, stillAt: 3,
  body: `vec3 shade(vec2 p){
float r=length(p);float a=atan(p.y,p.x);
float dist=S(2)*(sin(a*3.+u_a)+sin(a*5.-u_a*2.)*.6);
float d=r-S(1)*.8+dist;
float lines=(1.-smoothstep(.0,.55,abs(fract(d*S(0)*.5)-.5)*2.-.15))*
exp(-d*d*(3.2/S(4)));
float glow=exp(-d*d*6.)*S(3)*.35;
vec3 c=vec3(.05,.06,.09)+vec3(.55,.75,1.)*lines*S(3)*.9
+vec3(.4,.55,1.)*glow;
return c;}` });

export const GRAIN_R = piece({ id: "grain-texture",
  name: "Grain texture",
  about: "A mottled grain texture in three colours, slowly shifting.",
  labels: ["Scale", "Distortion", "Contrast"],
  colours: ["#f5f1e8", "#15130f", "#ff6a1f"],
  colourLabels: ["White", "Dark", "Orange"], backdrop: -1, stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0)*2.;vec2 d=vec2(.4,.3);
vec2 w=vec2(fl(q,d),fl(q+4.,-d))-.5;
float f=fl(q+w*S(1)*2.,d);
f=clamp((f-.5)*S(2)+.5,0.,1.);
float gr=hs(gl_FragCoord.xy+vec2(cos(u_a),sin(u_a))*13.);
f=clamp(f+(gr-.5)*.28,0.,1.);
vec3 c=mix(u_c[1],u_c[0],smoothstep(.25,.7,f));
c=mix(c,u_c[2],(1.-smoothstep(.2,.5,abs(f-.4)))*.6);
return c;}` });

export const SILK_CURRENT = piece({ id: "silk-current",
  name: "Silk current",
  about: "Fans of fine fibres sweeping through deep folds.",
  labels: ["Scale", "Fold twist", "Fan spread", "Filament density",
    "Filament relief", "Exposure"],
  colours: ["#07090e", "#1b2a52", "#c9733a", "#6ea8ff"],
  colourLabels: ["Background", "Deep folds", "Copper fibres",
    "Blue sheen"], backdrop: 0, stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=rot(.25)*p*S(0);
float w=fl(q*.8,vec2(.4,.2))-.5;
float ang=q.y*S(1)*.5+w*1.6;
vec2 u=rot(ang)*q;
float fan=u.y*S(2)*.8;
float fib=fl(vec2(fan*S(3)*.12,u.x*.6),vec2(0.,.4));
float f=pow(rdg(fract(fib*S(3)*.07+fan)),3.);
float fold=.5+.5*sin(q.x*2.2+w*4.+u_a);
vec3 c=mix(u_c[1],u_c[2],f*S(4)*.7+fold*.2)*(.4+.6*fold);
c+=u_c[3]*pow(f,4.)*(1.-fold)*.5*S(4);
return (u_b+c*.9)*S(5);}` });

export const SILVER_STREAM = piece({ id: "silver-stream",
  name: "Silver stream",
  about: "Silver particles streaming along a curving ribbon.",
  labels: ["Particle density", "Point size", "Trail length",
    "Curve depth", "Ribbon spread", "Brightness", "Zoom"],
  colours: ["#05070a", "#dde3ec"], colourLabels: ["Background",
    "Silver particles"], backdrop: 0, speedLabel: "Flow speed",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(6);
float cv=S(3)*.4*sin(q.x*1.1+.6)-.12*q.x*q.x;
vec2 w=vec2(q.x,q.y-cv);
float env=exp(-w.y*w.y/(S(4)*S(4)*.06));
vec2 g=vec2(w.x*S(0)*.2+u_a/TAU*24.,w.y*S(0)*.34);
vec2 id=floor(g),f=fract(g)-.5;id.x=mod(id.x,24.);
vec2 j=(vec2(hs(id),hs(id+5.))-.5)*.7;
vec2 d=f-j;d.x/=1.+S(2)*2.2;
float r=length(d);
float pt=(1.-smoothstep(0.,S(1)*.08,r))*step(.35,hs(id+9.));
float bright=.4+.6*hs(id+2.);
vec3 c=u_c[1]*pt*bright*env*S(5)*1.6;
c+=u_c[1]*exp(-w.y*w.y*8.)*.04;
return u_b+c;}` });

export const SIRI = piece({ id: "siri-wave", name: "Voice wave",
  about: "A glowing voice wave that breathes in colour.",
  labels: ["Size", "Exposure"],
  colours: [], colourLabels: [], backdrop: -1, stillAt: 3,
  choiceKeys: ["variant"],
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);vec3 c=vec3(.02,.025,.04);
if(S(12)>.5){for(int i=0;i<30;i++){float f=float(i);
float x=(hs(vec2(f,1.))*2.-1.)*1.3;
float y=.35*sin(x*3.+u_a*(1.+mod(f,3.)))*exp(-x*x)+(hs(vec2(f,2.))-.5)*.2;
vec2 d=q-vec2(x,y);vec3 col=.5+.5*cos(TAU*(f*.04+vec3(0.,.33,.67)));
c+=col*exp(-dot(d,d)*400.)*.9;}return c*S(1);}
for(int i=0;i<4;i++){float f=float(i);
float amp=.35*exp(-q.x*q.x*1.6)*(.55+.45*sin(u_a*(1.+f)+f*1.7));
float y=amp*sin(q.x*(3.+f*1.5)+u_a*(1.+f)-f);
float d=abs(q.y-y);
vec3 col=.5+.5*cos(TAU*(f*.16+vec3(0.,.33,.67)));
c+=col*(exp(-d*d*180.)*.9+exp(-d*5.)*.12)*exp(-q.x*q.x*.7);}
return c*S(1);}` });

export const TERRAIN = piece({ id: "topographic-flow",
  name: "Topographic flow",
  about: "Fine contour lines over flowing terrain.",
  labels: ["Scale", "Contour density", "Line thickness", "Terrain relief",
    "Flow distortion", "Focus position", "Exposure"],
  colours: ["#10161f", "#9fd6c4"], colourLabels: ["Terrain colour",
    "Contour colour"], backdrop: 0, speedLabel: "Speed and direction",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0)*.8;vec2 d=vec2(.35,.15);
vec2 w=vec2(fl(q,d),fl(q+4.,-d))-.5;
float h=fl(q*.8+w*S(4)*1.2,d*.6);
h=nz(h)*S(3);
float v=h*S(1);
float line=(1.-smoothstep(0.,S(2)*.09,abs(fract(v)-.5)*2.*.5-.0));
float foc=exp(-pow((q.y/S(0)*.5+.5-S(5))*2.2,2.));
vec3 c=u_b*1.4+u_c[1]*line*(.35+.65*foc)*S(6);
c+=u_c[1]*h*.05;
return c;}` });

export const DUST = piece({ id: "dust-vortex", name: "Dust vortex",
  about: "A vortex of fine dust spiralling into a hollow centre.",
  labels: ["Dust density", "Spiral twist", "Wave curl", "Inflow", "Spin",
    "Hollow size", "Grain size", "Streaks"],
  colours: ["#f1e6d6", "#6b5b4a", "#07060a"], colourLabels: ["Dust",
    "Shade", "Background"], backdrop: 2, speedLabel: "Flow speed",
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*vec2(1.,1.5);
float r=length(q)+.001,a=atan(q.y,q.x);
float tw=a+S(1)*.004*log(r)*10.+S(4)*1.6*sin(u_a)+S(2)*.2*sin(r*3.-u_a);
float arm=.5+.5*sin(tw*2.+S(7)*3.);
float disk=exp(-pow((r-.75)/.5,2.))*smoothstep(S(5),S(5)+.3,r);
float limb=pow(.5+.5*cos(a+.6),3.);
float dens=disk*(.25+.75*arm)*(.4+.9*limb);
float sz=max(S(6),.4)*1.3;
vec2 g=floor(gl_FragCoord.xy/sz);
float h=hs(g+stp(2.));
float dust=step(h,dens*S(0)/260.*1.6);
float h2=hs(g+7.);
vec3 c=mix(u_c[1],u_c[0],h2);
c*=.5+1.2*limb;
return u_b+c*dust+u_c[1]*disk*.05;}` });
