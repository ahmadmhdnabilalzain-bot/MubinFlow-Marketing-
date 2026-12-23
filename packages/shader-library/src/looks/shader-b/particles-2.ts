// Particles, part two: swarms that build a form or tell a passing.
import { own, type OwnLook } from "./kit";

export const PARTICLES_2: OwnLook[] = [
own({ id: "hourglass-sand", family: "particles", name: "Sand timer",
  about: "Sand streaming steadily through a wooden hourglass.",
  use: "Limited offers, booking slots and time-keeping services.",
  avoid: "Where no time limit truly applies.",
  col: "#171a22 #e3b56a #cfe0ea #7a4e2c",
  names: "Backdrop,Sand,Glass,Frame",
  dials: "Grain size:0.5:2:1|Glass width:0.6:1.3:1|Glow:0:1:0.5",
  mood: "precise editorial", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.9*exp(-dot(p,p)*1.4)*S(2));
float y=p.y,ay=abs(y);
float W=(.025+.4*S(1)*smoothstep(0.,.55,ay)*(1.-smoothstep(.55,.82,ay)
*.45));
float inG=step(abs(p.x),W)*step(ay,.76);
float g=150./S(0);vec2 cell=floor(p*g);float n=hs(cell);
vec3 sand=A*(.68+.55*n);
float t=.45;
float top=.5-t*.34-.07*exp(-abs(p.x)*9.);
float upper=step(.0,y)*step(y,top);
float pile=-.76+.14+t*.34-abs(p.x)*.62;
float lower=step(y,pile)*step(y,0.);
float fl1=step(abs(p.x),.012)*step(y,0.)*step(pile,y)
*step(.35,hs(vec2(cell.x,mod(floor(p.y*g+LP*416.),416.))));
c=mix(c,sand*(.8+.3*sat(.5-p.x)),inG*max(upper,lower));
c=mix(c,A,fl1);
float wall=abs(abs(p.x)-W)-.006;
c+=B*ink(wall)*step(ay,.76)*.55;
c+=B*inG*pow(sat(1.-abs(p.x/W+.62)*5.),2.)*.28;
float cap=box(vec2(p.x,ay-.8),vec2(.34*S(1)+.09,.035),.02);
vec3 wood=C*(.75+.6*sat(.5-p.x*1.5))*(1.+.12*sin(p.x*70.));
c=mix(c,wood,ink(cap));
float post=abs(abs(p.x)-(.34*S(1)+.05))-.014;
return mix(c,wood*.85,ink(post)*step(ay,.77));}` }),
own({ id: "helix-points", family: "particles", name: "Double helix",
  about: "Two strands of points and their rungs turning together.",
  use: "Clinics, labs, pharmacies and health research.",
  avoid: "Where it might imply genetic testing you do not offer.",
  col: "#061219 #5fe0c8 #f2f6f8 #3b7bd0",
  names: "Deep,First strand,Rungs,Second strand",
  dials: "Turns:0.8:3:1.6|Radius:0.2:0.6:0.38|Lean:-1:1:0.35",
  mood: "precise calm", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.8*exp(-dot(p,p)));
vec2 q=rot(S(2)*.7)*p;
for(int i=0;i<90;i++){float f=float(i)/89.;
float y=(f-.5)*3.2;
if(abs(q.y-y)>.09)continue;
float a=f*TAU*S(0)*2.+T;
for(int k=0;k<2;k++){float ak=a+float(k)*3.14159;
float z=sin(ak)*.5+.5;
vec2 o=vec2(cos(ak)*S(1),y);
float d=length(q-o);float r=.012+.018*z;
vec3 col=k==0?A:C;
c+=col*(soft(d-r,.004+(1.-z)*.012)*(.25+.75*z)+exp(-d*38.)*.16*z);}
if(mod(float(i),4.)<1.){
for(int j=1;j<9;j++){float u=float(j)/9.;
float x=mix(cos(a),-cos(a),u)*S(1);
float z=mix(sin(a),-sin(a),u)*.5+.5;
float d=length(q-vec2(x,y));
c+=B*soft(d-.006-.004*z,.004)*(.2+.5*z);}}}
vec2 m=p*24.+vec2(sin(T),cos(T));
c+=A*step(.985,hs(floor(m)))*soft(length(fract(m)-.5)-.14,.14)*.25;
return c;}` }),
own({ id: "dot-swell", family: "particles", name: "Dot swell",
  about: "A sheet of dots rolling in long waves, seen from above.",
  use: "Data, audio, telecom and analytics pages.",
  avoid: "Crafts and food.",
  col: "#f1efe9 #16324f #e06a3b", names: "Paper,Ink dots,Crest dots",
  dials: "Dot rows:14:44:28|Wave height:0:1:0.6|Crest share:0:1:0.5",
  mood: "editorial precise", body: `float wv(vec2 q){
return sin(q.x*2.1+T)*.5+sin(q.y*2.7-T+q.x)*.32
+sin((q.x+q.y)*3.9+T*2.)*.18;}
vec3 look(vec2 p){
float n=S(0)*.5;vec3 c=BG;
vec2 g=floor(p*n);
for(int y=-2;y<=2;y++)for(int x=-1;x<=1;x++){
vec2 o=(g+vec2(x,y)+.5)/n;float h=wv(o);
vec2 pos=o+vec2(0,h*S(1)*.14);
float r=(.16+.3*sat(h*.6+.5))/n;
float d=length(p-pos)-r;
float crest=smoothstep(1.-S(2)*1.1,1.02-S(2)*.6,h*.5+.6);
c*=1.-soft(length(p-o+vec2(-.01,.02))-r*.9,.02)*.05;
c=mix(c,mix(A,B,crest),ink(d));}
return c;}` }),
own({ id: "confetti-fall", family: "particles", name: "Ribbon confetti",
  about: "Paper strips and discs tumbling down in a measured shower.",
  use: "Grand openings, anniversaries and giveaway days.",
  avoid: "Every ordinary page; keep it for occasions.",
  col: "#14213d #f4a259 #5b8e7d #f4f1de",
  names: "Night,Apricot,Sage,Cream",
  dials: "Pieces:0.2:0.8:0.45|Tumble:0:1:0.7|Piece size:0.6:1.5:1",
  mood: "playful bold", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.45*exp(-dot(p-vec2(0,.6),p-vec2(0,.6))*.6));
for(int k=0;k<3;k++){float f=float(k);
float sc=(8.5-f*2.2)/S(2);
vec2 g=p*sc+f*7.3;g.y+=LP*8.*(1.+f*.0);
g.x+=sin(g.y*TAU/8.+f)*.5+sin(T+f)*.2;
vec2 i=floor(g),q=fract(g)-.5;i.y=mod(i.y,8.);
if(hs(i+f*11.)>S(0))continue;
vec2 h=h2(i+f);q-=(h-.5)*.4;
float kind=hs(i+9.);
q=rot(h.x*6.3+T*(h.y<.5?1.:-1.)*floor(S(1)+.5))*q;
float flip=cos(T*(2.+floor(h.y*3.))+h.x*20.);
q.y/=max(abs(mix(1.,flip,S(1))),.1);
float d=kind<.3?length(q)-.16:box(q,kind<.65?vec2(.24,.09):
vec2(.3,.045),.01);
if(kind>.9)d=box(q-vec2(0,sin(q.x*14.)*.07),vec2(.32,.035),.01);
vec3 col=hs(i+4.)<.34?A:(hs(i+4.)<.67?B:C);
col*=flip>0.?1.:.66;
col*=.55+.22*f+.1*q.x;
c=mix(c,col,1.-smoothstep(-.02,.02+(2.-f)*.02,d));}
return c;}` }),
own({ id: "star-trails", family: "particles", name: "Star trails",
  about: "Long-exposure stars circling above a desert ridge.",
  use: "Desert camps, stargazing nights and astronomy clubs.",
  avoid: "Daytime brands.",
  col: "#05081a #cfe0ff #ffd7a8 #130a10",
  names: "Night,Cool stars,Warm stars,Ridge",
  dials: "Trail length:0.05:0.9:0.45|Star rings:20:80:48|Ridge:0:1:0.5",
  mood: "quiet bold", body: `vec3 look(vec2 p){
vec2 o=vec2(.3,.25);vec2 d=p-o;float r=length(d);
float a=atan(d.y,d.x)/TAU+.5;
vec3 c=mix(BG,BG*2.4+C*.04,sat(-p.y*.7+.1));
float n=S(1)/1.6;float i=floor(r*n);
for(int k=0;k<3;k++){float f=float(k);
float h=hs(vec2(i,f));if(h<.25)continue;
float head=fract(h*7.3+f*.33+LP);
float t=fract(head-a);
float len=S(0)*(.35+.5*hs(vec2(i,f+4.)));
float tr=step(t,len)*(1.-t/len);
float rr=(i+.2+hs(vec2(i,f+8.))*.6)/n;
float m=exp(-pow((r-rr)*240.,2.));
vec3 col=hs(vec2(i,f+2.))<.7?A:B;
float tip=exp(-pow(t*r*TAU*120.,2.))+exp(-pow((1.-t)*r*TAU*120.,2.));
c+=col*m*(tr*(.25+h*.7)+tip*.8);}
c+=A*exp(-r*r*3000.);
float ridge=-.82+S(2)*(.32*fbm(vec2(p.x*1.7,3.))
+.05*fbm(vec2(p.x*9.,1.)));
c+=B*exp(-max(p.y-ridge,0.)*9.)*.1;
return mix(c,C,ink(p.y-ridge));}` }),
own({ id: "pollen-macro", family: "particles", name: "Seed head",
  about: "A dandelion head loosing its seeds into a warm breeze.",
  use: "Fresh starts, counselling, gardens and children's charity.",
  avoid: "Allergy or clinical pages.",
  col: "#23382c #fffbe8 #b9cf7a #e8b85a",
  names: "Meadow,Down,Leaf haze,Low sun",
  dials: "Seeds aloft:4:30:16|Head size:0.5:1.2:0.85|Breeze:0:1:0.6",
  mood: "calm playful", body: `float tuft(vec2 q,float r){
float d=length(q),a=atan(q.y,q.x);
float ray=pow(abs(cos(a*9.)),18.)*smoothstep(r,r*.55,d)
*smoothstep(0.,r*.2,d);
float tip=exp(-pow((d-r*.85)/(r*.12),2.))*pow(abs(cos(a*9.)),6.);
return ray*.6+tip*.55+exp(-d*d/(r*r*.012));}
vec3 look(vec2 p){
vec3 c=BG+B*smoothstep(.4,.8,fbm(p*1.4+2.))*.3
+C*exp(-dot(p-vec2(1.,.5),p-vec2(1.,.5))*.9)*.5;
vec2 o=vec2(-.55,-.02+.015*sin(T*2.));float R=.42*S(1);
float stem=abs(p.x-o.x+.12*pow(p.y-o.y,2.))-.009;
c=mix(c,B*.8,ink(stem)*step(p.y,o.y));
for(int i=0;i<90;i++){float f=float(i);
float y=1.-(f+.5)/90.*2.;float rr=sqrt(1.-y*y);float a=f*2.39996;
vec3 v=vec3(cos(a)*rr,y,sin(a)*rr);
if(v.x>.45&&v.y>-.2)continue;
vec2 s=o+v.xy*R*(1.+.02*sin(T*3.+f));
vec2 q=p-s;if(dot(q,q)>.012)continue;
c+=A*tuft(q,.085)*(.25+.4*(v.z*.5+.5));}
c=mix(c,C*.8,ink(length(p-o)-.04));
for(int i=0;i<30;i++){float f=float(i);if(f>=floor(S(0)))break;
float t=fract(LP+f*.618);
vec2 s=o+vec2(R*.6,R*.3)+vec2(t*(1.6+hs(vec2(f,1.))),
(hs(vec2(f,2.))-.35)*t*1.1+sin(t*9.+f)*.08*S(2));
vec2 q=rot(sin(T+f)*.3)*(p-s);if(dot(q,q)>.02)continue;
float fade=smoothstep(0.,.08,t)*smoothstep(1.,.75,t);
c+=A*tuft(q-vec2(0,.02),.075)*fade*.75;
c=mix(c,C,ink(seg(q,vec2(0,.02),vec2(-.012,-.075))-.002)*fade);}
return c;}` }),
own({ id: "fish-school", family: "particles", name: "Fish school",
  about: "A shoal of small fish wheeling in clear blue water.",
  use: "Seafood, fishmongers, diving and aquarium shops.",
  avoid: "Land trades.",
  col: "#063a52 #bfe9ef #f2a93b #0f7a94",
  names: "Deep,Silver,Odd one out,Shallow",
  dials: "Shoal size:16:70:40|Circle width:0.4:1.1:0.75|Fish size:0.6:1.5:1",
  mood: "playful calm", body: `vec3 look(vec2 p){
vec3 c=mix(BG,C,sat(p.y*.55+.45));
c+=A*pow(vn(vec2(atan(p.x,1.8-p.y)*11.+sin(T),2.)),3.)*.14
*sat(p.y+.8);
for(int i=0;i<70;i++){float f=float(i);if(f>=floor(S(0)))break;
float h=hs(vec2(f,5.)),g=hs(vec2(f,6.));
float a=f*2.39996+T*(1.)+.25*sin(T*2.+f);
float R=S(1)*(.55+.55*h);
float dep=sin(a)*.5+.5;
vec2 o=vec2(cos(a)*R*1.45,sin(a)*R*.36+(g-.5)*.85
+.05*sin(T*2.+f));
float sz=(.045+.035*dep)*S(2);
vec2 q=p-o;if(abs(q.x)>sz*2.5||abs(q.y)>sz*1.5)continue;
float face=-sign(sin(a)+.001);q.x*=face;
q.y+=sin(q.x/sz*2.5+T*6.+f)*sz*.12*sat(-q.x/sz);
float body=(length(vec2(q.x/sz,q.y/(sz*.38*
(1.-.4*sat(-q.x/sz)))))-1.)*sz*.35;
vec2 t=q+vec2(sz*1.15,0);
float tail=max(abs(t.y)-(-t.x)*.8-.004,max(t.x,-t.x-sz*.55));
vec3 col=i==7?B:mix(C,A,.25+.75*dep);
col*=.75+.5*sat(.5-q.y/sz*1.6);
col+=A*pow(sat(.5+.5*sin(a*3.+f)),12.)*.35;
c=mix(c,col,ink(min(body,tail))*(.45+.55*dep));
c=mix(c,BG*.5,ink(length(q-vec2(sz*.6,sz*.08))-sz*.07)*dep);}
return c;}` }),
own({ id: "kite-day", family: "particles", name: "Kite day",
  about: "Diamond kites riding a sea wind with their tails snaking.",
  use: "Family festivals, beach events, schools and play centres.",
  avoid: "Serious professional services.",
  col: "#8fd0ec #e8543a #f7c84b #24426b",
  names: "Sky,Coral kite,Sun kite,Navy kite",
  dials: "Kites:2:9:5|Gusts:0:1:0.6|Tail length:0.3:1.2:0.7",
  mood: "playful bold", body: `vec3 look(vec2 p){
vec3 c=mix(vec3(.96,.93,.86),BG,sat(p.y*.6+.5));
c=mix(c,vec3(1),smoothstep(.5,.75,fbm(p*vec2(1.5,3.)+lp(.2)))*.55);
for(int i=0;i<9;i++){float f=float(i);if(f>=floor(S(0)))break;
float h=hs(vec2(f,8.));float sz=.09+.1*h;
vec2 o=vec2((fract(f*.618+.2)-.5)*2.7,(fract(f*.381+.6)-.45)*1.15);
o+=vec2(sin(T+f*2.),cos(T*2.+f))*.09*S(1);
vec3 col=mod(f,3.)<1.?A:(mod(f,3.)<2.?B:C);
float tilt=sin(T+f)*.25*S(1)-.25;
vec2 q=rot(tilt)*(p-o);
float d=(abs(q.x)*1.35+abs(q.y-sz*.25*sign(q.y)*0.)-sz*1.2)*.6;
if(q.y<0.)d=(abs(q.x)*1.35+abs(q.y)*.8-sz*1.2)*.65;
float u=-q.y-sz*1.4;
float tl=S(2)*.8;
if(u>0.&&u<tl){float x=q.x-sin(u*13.-T*4.+f)*.05*sat(u*4.);
c=mix(c,col*.8,ink(abs(x)-.0025));
float bow=fract(u*9.-.5)-.5;
c=mix(c,mod(floor(u*9.-.5),2.)<1.?col:C,
ink(abs(x)+abs(bow/9.)*1.6-.028));}
vec3 face=col*(q.x>0.?1.:.8)*(q.y>0.?1.08:.94);
c=mix(c,face,ink(d));
c=mix(c,C*.8,ink(min(abs(q.x),abs(q.y))-.0022)*ink(d));
float str=seg(p,o,o+vec2(-.5,-1.6))-.001;
c=mix(c,C,ink(str)*.3*step(p.y,o.y-sz*2.));}
return c;}` }),
];
