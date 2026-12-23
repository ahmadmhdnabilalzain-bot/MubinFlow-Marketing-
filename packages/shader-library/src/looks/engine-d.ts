// Single pieces, part two: lines, filaments and light on dark.
import { piece } from "./piece";

export const ABYSS = piece({ id: "abyss", name: "Filament basin",
  about: "Silver filaments rising round a dark basin of stars.",
  labels: ["Size", "Basin depth", "Filament density", "Turbulence",
    "Starlight", "Exposure"],
  colours: ["#e9eef6", "#030407"], colourLabels: ["Filaments",
    "Background"], backdrop: 1, stillAt: 3,
  fallback: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);float x=q.x;
float bas=-.7+pow(abs(x),1.5)*S(1)*.6;
float acc=0.;
for(int i=0;i<6;i++){float f=float(i);
float n=fl(vec2(x*(1.2+f*.5),f*1.7),vec2(.5+f*.1,0.))-.5;
float d=q.y-bas+n*S(3)*(.5+f*.12)-f*.03;
float h=fl(vec2(x*(10.+f*5.)*S(2),d*3.+f),vec2(.8,0.));
float ln=pow(rdg(h),7.);
float env=exp(-abs(d)*(2.4+f*.4))*smoothstep(-.5,.0,d);
acc+=ln*env*(1.-f*.1);}
float st=pow(hs(floor(gl_FragCoord.xy/2.)),50.)*S(4)*1.5;
st*=step(.0,q.y-bas+.2)*.8;
return u_b+u_c[0]*(acc*.6*S(5)+st);}` });

export const ECLIPSE = piece({ id: "eclipse", name: "Colour eclipse",
  about: "A dark disc ringed by ribbons of two lights and a halo.",
  labels: ["Size", "Orientation", "Edge width", "Bloom", "Ribbon spread",
    "Exposure"],
  colours: ["#ff7a45", "#5b6bff", "#ffe9cf", "#05050a"],
  colourLabels: ["Upper light", "Lower light", "Halo light",
    "Background"], backdrop: 3,
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(1)*.01745)*p/(S(0)*.55);float r=length(q);
float a=atan(q.y,q.x);
float ed=abs(r-1.)-S(2)*.4;
float rib=exp(-max(ed,0.)*(2.8/S(4)))*smoothstep(-.12,.0,ed+.05);
float mix1=.5+.5*sin(a+u_a);
vec3 c=mix(u_c[1],u_c[0],mix1)*rib;
c+=u_c[2]*exp(-abs(r-1.)*9.)*(.5+.5*cos(a*2.-u_a))*S(3)*.7;
c+=u_c[2]*exp(-r*r*.5)*S(3)*.12;
c*=step(1.-S(2)*.4-.02,r)*.9+.1;
return u_b+c*S(5);}` });

export const COMETS = piece({ id: "comets", name: "Comet streaks",
  about: "Streaks with glowing heads falling at an angle.",
  labels: ["Lanes", "Streak width", "Streak length", "Fall angle",
    "Streak coverage", "Head glow"],
  colours: ["#ffffff", "#7fb4ff", "#2b3fff", "#04060d"],
  colourLabels: ["Head", "Body", "Tail", "Background"], backdrop: 3,
  speedLabel: "Fall speed",
  body: `vec3 shade(vec2 p){
vec2 q=rot(S(3)*.01745-1.5708)*p;
float L=S(0);float lane=floor(q.x*L*.5);float fx=fract(q.x*L*.5)-.5;
float ph=hs(vec2(lane,1.));float sp=.6+hs(vec2(lane,2.))*.8;
float on=step(1.-S(4),hs(vec2(lane,3.)));
float y=fract(q.y*.35+ph-u_a/TAU*floor(sp*2.+1.)-.0);
float len=.45*S(2);
float body=(1.-smoothstep(0.,len,y))*step(0.,y);
float w=.5/ (S(1)*1.8);
float prof=exp(-fx*fx*w*w*18.);
float head=exp(-y*y*220.)*prof;
vec3 c=mix(u_c[2],u_c[1],(1.-smoothstep(0.,len,y)))*body*prof*on;
c+=u_c[0]*head*on*S(5);
return u_b+c;}` });

export const FILAMENT_FLOW = piece({ id: "filament-flow",
  name: "Flowing filaments",
  about: "Bright filaments of light flowing across a dark field.",
  labels: ["Scale", "Turbulence", "Filament density", "Filament weight",
    "Contrast", "Brightness"],
  colours: ["#dfe8ff", "#03040a"], colourLabels: ["Filaments",
    "Background"], backdrop: 1, stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0);vec2 d=vec2(.5,.15);
vec2 w=vec2(fl(q*.8,d),fl(q*.8+5.,-d))-.5;
float acc=0.;
for(int i=0;i<4;i++){float f=float(i);
float n=fl((q+w*S(1)*1.6)*vec2(1.,.5)+vec2(f*3.,f),d*.6);
acc+=pow(rdg(fract(n*S(2)*3.+f*.37)),mix(14.,3.,S(3)/1.8));}
acc=pow(clamp(acc*.5,0.,1.),1./S(4));
return u_b+u_c[0]*acc*S(5);}` });

export const FLOAT_GLASS = piece({ id: "float-glass",
  name: "Floating glass",
  about: "Curved glass shapes that catch light as they float.",
  labels: ["Size", "Glass curvature", "Glass contrast", "Glow"],
  colours: ["#cfd5de", "#ffffff", "#1a1d24"],
  colourLabels: ["Silver", "Light", "Graphite"], backdrop: 2,
  stillAt: 3,
  body: `float cres(vec2 q,float k){
vec2 a=vec2(0.,0.),b=vec2(.28+.05*k,.05);
return max(length(q-a)-.6,-(length(q-b)-.52));}
vec3 shade(vec2 p){
vec2 q=p/S(0);
vec3 c=mix(u_b*.7,u_b*1.6+u_c[0]*.06,smoothstep(-1.,1.,p.y));
for(int i=0;i<2;i++){float k=float(i);
vec2 cc=vec2(.6*cos(u_a+k*3.14),.3*sin(u_a+k*3.14));
vec2 t=rot(u_a*(1.-2.*k)+k*2.)*(q-cc)*(1.+.25*k);
float d=cres(t,k);
float e=.004;
vec2 g=vec2(cres(t+vec2(e,0.),k)-cres(t-vec2(e,0.),k),
cres(t+vec2(0.,e),k)-cres(t-vec2(0.,e),k))/(2.*e);
float inside=(1.-smoothstep(-.01,.01,d));
float edge=exp(-abs(d)*S(1)*14.);
float sh=dot(normalize(g+.001),normalize(vec2(-.5,.8)))*.5+.5;
vec3 gl=mix(u_c[2],u_c[0],sh)*(.5+.5*S(2)*sh);
gl+=u_c[1]*pow(sh,6.)*S(3)*.5*edge;
c=mix(c,gl+c*.3,inside*.88);
c+=u_c[1]*exp(-abs(d)*40.)*S(3)*.15;}
return c;}` });

export const DOT_GRADIENT = piece({ id: "dot-gradient",
  name: "Gradient dots",
  about: "A grid of dots whose colour and size follow a soft field.",
  labels: ["Dot spacing", "Dot radius", "Brightness", "Shimmer",
    "Edge fade", "Gradient angle"],
  colours: ["#07080c", "#ffffff", "#2b3fff", "#9aa5b8", "#ffd27a"],
  colourLabels: ["Background", "Light field 1", "Shadow field",
    "Silver field", "Light field 2"], backdrop: 0,
  speedLabel: "Flow speed",
  body: `vec3 shade(vec2 p){
vec2 px=gl_FragCoord.xy;float sp=S(0)*1.4;
vec2 cell=floor(px/sp);vec2 f=fract(px/sp)-.5;
vec2 cp=(cell*sp*2.+sp-u_res)/u_res.y;
vec2 g=rot(S(5)*.01745)*cp;
float fld=fl(g*.8+vec2(g.x*.4),vec2(.5,.2))+.0;
float t=clamp(.5+.5*sin(g.x*2.2+fld*4.+u_a),0.,1.);
float rad=S(1)*sp*.2*(.6+.4*fld);
float sh=1.+S(3)*.5*sin(u_a*2.+hs(cell)*TAU);
float m=(1.-smoothstep(rad-.3,rad+.7,length(f*sp)));
vec3 col=mix(u_c[2],mix(u_c[3],u_c[1],t),smoothstep(0.,.6,t));
col=mix(col,u_c[4],smoothstep(.75,1.,t)*.5);
float ex=min(gl_FragCoord.x,u_res.x-gl_FragCoord.x)/u_res.x;
float ed=smoothstep(0.,.3,min(ex,.3));
m*=mix(1.,ed,S(4));
return u_b+col*m*S(2)*sh*(.5+.5*fld);}` });

export const HALFTONE_ORBIT = piece({ id: "halftone-orbit",
  name: "Halftone ring",
  about: "A ring of halftone dots that ripples as it orbits.",
  labels: ["Size", "Ring radius", "Ring width", "Dot density",
    "Screen angle", "Wave amplitude", "Exposure"],
  colours: ["#14161a", "#7a808b", "#e6e9ee"],
  colourLabels: ["Graphite", "Grey", "Silver"], backdrop: 0,
  stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);float r=length(q),a=atan(q.y,q.x);
float rr=S(1)*2.+.06*S(5)*sin(a*3.+u_a)+.04*S(5)*sin(a*5.-u_a*2.);
float band=exp(-pow((r-rr)/(S(2)*.9),2.));
vec2 g=rot(S(4)*.01745)*p*S(3)*.5;
vec2 f=fract(g)-.5;
float rad=band*.62;
float m=(1.-smoothstep(rad-.06,rad+.06,length(f)));
float hl=band*.6;
vec3 c=mix(u_c[1],u_c[2],hl)*m*S(6);
return u_b+c;}` });

export const HALO = piece({ id: "halo",
  name: "Halo drift",
  about: "A broad halo of warm and cool light drifting slowly.",
  labels: ["Zoom", "Exposure", "Highlight roll-off"],
  colours: [], colourLabels: [], backdrop: -1, stillAt: 3,
  speedLabel: "Light speed",
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);
vec2 a=vec2(.9*cos(u_a),.55*sin(u_a))+vec2(.0,-.2);
float d=length(q-a);
float h=exp(-d*d*1.1);
vec2 b=vec2(-.8*cos(u_a),.6*sin(u_a));
float h2=exp(-pow(length(q-b)*1.3,2.));
vec3 warm=vec3(1.,.62,.28),cool=vec3(.28,.45,1.);
vec3 c=vec3(.03,.04,.07)+cool*h2*.9;
float arc=smoothstep(.8,1.6,length(q-vec2(1.2*sin(u_a),-1.3)));
c+=warm*h*.9+vec3(1.)*pow(h,3.)*.8;
c+=cool*.5*exp(-abs(length(q-vec2(-.5,1.1))-1.5)*5.)*(.5+.5*cos(u_a));
c=c/(1.+c*S(2))*S(1)*1.25;
return c*(1.-.35*arc);}` });

export const IRID_FLOW = piece({ id: "iridescent-flow",
  name: "Iridescent folds",
  about: "Polished folds with a cool and a warm reflection.",
  labels: ["Scale", "Fold distortion", "Fine band density",
    "Iridescence", "Exposure"],
  colours: ["#0c0f14", "#4f86ff", "#ff9a5c", "#f6f6ff"],
  colourLabels: ["Dark metal", "Cool reflection", "Warm reflection",
    "Bright crest"], speedLabel: "Speed and direction", stillAt: 3,
  body: `vec3 shade(vec2 p){
vec2 q=p*S(0)*.8;vec2 d=vec2(.45,.2);
vec2 w=vec2(fl(q,d),fl(q+4.2,-d))-.5;
float h=fl(q*.7+w*S(1)*2.,d*.6);
float f=h*S(2)*5.;
float t=.5+.5*sin(f*TAU);
float film=.5+.5*sin(h*TAU*1.5*S(3)+vec3(0.,2.1,4.2).x);
vec3 c=pal(h*.9+.05);
c=mix(c,spl(t,.07*S(3)),.5*S(3)/1.8+.2);
c+=u_c[3]*pow(max(sin(f*TAU*.5),0.),8.)*.25;
return c*S(4)*.95+u_c[0]*.1;}` });
