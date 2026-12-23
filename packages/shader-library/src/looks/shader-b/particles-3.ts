// Particles, part one: many small things with one way of moving, continued.
import { own, type OwnLook } from "./kit";

export const PARTICLES_3: OwnLook[] = [
own({ id: "iron-field", family: "particles", name: "Field lines",
  about: "Iron filings lining up between two poles that circle.",
  use: "Engineering, labs, physics teaching and electrical trades.",
  avoid: "Soft lifestyle brands.",
  col: "#e9e6df #22262e #c2402c", names: "Paper,Filings,Pole",
  dials: "Filing density:12:40:24|Pole distance:0.2:0.9:0.5|Reach:0:1:0.5",
  mood: "precise editorial", body: `vec3 look(vec2 p){
vec2 a=rot(sin(T)*.6)*vec2(S(1),0),b=-a;
vec3 c=BG*(1.-.08*dot(p*.6,p*.6));
float sc=S(0);vec2 i=floor(p*sc);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y);
vec2 h=h2(id);vec2 o=(id+.5+(h-.5)*.7)/sc;
vec2 da=o-a,db=o-b;
vec2 fl1=da/pow(dot(da,da)+.01,1.3)-db/pow(dot(db,db)+.01,1.3);
float m=length(fl1);vec2 dir=fl1/max(m,.001);
float len=(.3+.6*sat(m*(.12+S(2)*.3)))/sc*.9;
float d=seg(p,o-dir*len,o+dir*len)-.11/sc*(.5+h.x);
float op=.3+.7*sat(m*(.2+S(2)*.5));
c=mix(c,A,ink(d)*op);}
for(int k=0;k<2;k++){vec2 o=k==0?a:b;vec2 q=p-o;
c*=1.-soft(length(q-vec2(.03,-.04))-.1,.07)*.3;
vec3 col=ball(q,.1,k==0?B:A*1.6,vec3(1),
normalize(vec3(-.5,.6,.6)));
c=mix(c,col,ink(length(q)-.1));}
return c;}` }),
own({ id: "knot-points", family: "particles", name: "Point knot",
  about: "A knotted tube drawn in points, turning in space.",
  use: "Software, research, science and design consultancies.",
  avoid: "Trades that sell something you can touch.",
  col: "#0a0a12 #e8ecff #7b8cff #ffb37a",
  names: "Space,Near points,Far points,Pulse",
  dials: "Loops:2:5:3|Tube:0.05:0.3:0.17|Size:0.6:1.2:0.95",
  mood: "precise quiet", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+exp(-dot(p,p)*1.5));
float k=floor(S(0));
mat2 r1=rot(T),r2=rot(.55+.25*sin(T));
for(int i=0;i<600;i++){float f=float(i);
float t=f/600.*TAU;float ph=f*2.39996;
vec3 v=vec3((1.+.45*cos(k*t))*cos(2.*t),
(1.+.45*cos(k*t))*sin(2.*t),.45*sin(k*t));
v+=S(1)*vec3(cos(ph)*cos(2.*t),cos(ph)*sin(2.*t),sin(ph));
v*=S(2)*.62;
v.xz=r1*v.xz;v.yz=r2*v.yz;
float persp=2.6/(2.6-v.z);
vec2 d=p-v.xy*persp;float d2=dot(d,d);if(d2>.0025)continue;
float z=sat(v.z*.6+.5);
float pulse=pow(.5+.5*cos(t*1.-T*2.),24.);
vec3 col=mix(mix(B,A,z),C,pulse);
c+=col*exp(-d2/(.000035*persp*persp*(1.+pulse)))*(.18+.8*z);
c+=col*exp(-d2*1500.)*.012*(1.+pulse*6.);}
return c;}` }),
own({ id: "dot-terrain", family: "particles", name: "Point land",
  about: "A survey of hills drawn in points, scanned by a light line.",
  use: "Surveying, construction, mapping and planning offices.",
  avoid: "Beauty and food.",
  col: "#071014 #5e8f93 #f0d9a0", names: "Ground,Points,Scan line",
  dials: "Relief:0.1:1:0.55|Point spacing:0.5:1.6:1|Flight:0:1:0.4",
  mood: "precise calm", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.6*exp(-abs(p.y-.3)*3.));
float sp=.11*S(1);
float per=12.+floor(S(2)*36.);
float run=LP*per;float head=floor(run),part=fract(run);
for(int i=0;i<46;i++){float f=float(i);
float z=1.2+(f-part)*sp*1.5;
if(z>9.)break;
float persp=1.5/z;float x=floor(p.x/persp/sp+.5)*sp;
float a=TAU*mod(f+head,per)/per;
vec2 loop=vec2(cos(a),sin(a))*per*sp*1.5/TAU;
float k=fbm(vec2(x*.55,0)+loop*.55+x*.03)*1.9-.85;
vec2 d=p-vec2(x*persp,(-.95+k*S(0))*persp+.3);
float r=.0035+.008*persp*.4;
float scan=exp(-pow((z-(1.5+6.*fract(LP*2.)))*3.,2.));
float fade=exp(-(z-1.2)*.28)*smoothstep(9.,7.,z);
c+=mix(A,B,scan)*soft(length(d)-r*(1.+scan),.004)*fade*(.75+scan);}
return c;}` }),
];
