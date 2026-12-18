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
float bas=pow(abs(x),1.6)*.9*S(1)-.7;
float tur=(fl(vec2(x*1.6,q.y*.6),vec2(0.,.5))-.5)*S(3)*.5;
float acc=0.;
for(int i=0;i<5;i++){float f=float(i);
float ln=fl(vec2(x*(5.+f*4.)*S(2),q.y*.7+f*2.),vec2(0.,-.4));
acc+=pow(rdg(ln),7.)*(1.-f*.14);}
float y=q.y-bas+tur;
float m=smoothstep(.0,.9,y)*smoothstep(1.7,.5,y);
float st=pow(hs(floor(gl_FragCoord.xy/1.6)),30.)*S(4)*1.6;
vec3 c=u_c[0]*(acc*m*.6*S(5)+st*.5);
return u_b+c;}` });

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
float body=smoothstep(len,0.,y)*step(0.,y);
float w=.5/ (S(1)*1.8);
float prof=exp(-fx*fx*w*w*18.);
float head=exp(-y*y*220.)*prof;
vec3 c=mix(u_c[2],u_c[1],smoothstep(len,0.,y))*body*prof*on;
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
  body: `vec3 shade(vec2 p){
vec2 q=p/S(0);float acc=0.;float lit=0.;
for(int i=0;i<3;i++){float f=float(i);
vec2 c=vec2(.55*sin(u_a+f*2.1),.4*cos(u_a+f*1.7))*(1.+f*.2);
vec2 d=q-c;float r=length(d)*(1.7+f*.5);
float h=1.-smoothstep(0.,1.,r);
vec2 n=d*S(1)*(1.-r)/max(r,.2);
float sh=dot(normalize(n+.001),normalize(vec2(-.5,.8)))*.5+.5;
acc+=h*(.4+.6*sh);lit+=pow(h,6.)*sh;}
vec3 c=mix(u_b,u_c[0],clamp(acc*.6,0.,1.)*S(2));
c+=u_c[1]*lit*S(3)*.6;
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
float m=smoothstep(rad+.7,rad-.3,length(f*sp));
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
float m=smoothstep(rad+.06,rad-.06,length(f));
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
vec2 a=vec2(.5*cos(u_a),.3*sin(u_a))+vec2(.0,-.35);
float d=length(q-a);
float h=exp(-d*d*1.4);
float arc=smoothstep(.15,1.,length(q-vec2(.2,-1.1))*.9);
vec3 warm=vec3(1.,.62,.28),cool=vec3(.28,.45,1.);
vec3 c=vec3(.03,.04,.07)+cool*exp(-length(q-vec2(-.6,.5))*1.8)*.5;
c+=warm*h*.9;c+=vec3(1.)*pow(h,3.)*.7;
c=c/(1.+c*S(2))*S(1)*1.2;
return mix(c,c*.6,arc*.3);}` });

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
