// Light, part two: solids in studio light.
import { own, type OwnLook } from "./kit";

export const LIGHT_2: OwnLook[] = [
own({ id: "still-life", family: "light", name: "Studio still life",
  about: "A sphere, a column and a slab as a key light walks round.",
  use: "Design studios, furniture, architects and art schools.",
  avoid: "When product pictures already fill the frame.",
  col: "#d8cfc4 #c8603a #2f4a5a #efe7da",
  names: "Sweep,Clay,Slate,Stone",
  dials: "Light travel:0:1:0.7|Camera height:0:1:0.5|Softness:0:1:0.5",
  mood: "editorial calm", body: `vec2 map(vec3 q){
float f=q.y+.6;
float s=length(q-vec3(-.75,-.18,.1))-.42;
vec2 c=vec2(length(q.xz-vec2(.15,-.35))-.28,abs(q.y-.02)-.62);
float cy=min(max(c.x,c.y),0.)+length(max(c,0.));
vec3 b=abs(q-vec3(.95,-.45,.35))-vec3(.42,.12,.35);
float bx=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.02;
vec2 r=vec2(f,0.);if(s<r.x)r=vec2(s,1.);
if(cy<r.x)r=vec2(cy,2.);if(bx<r.x)r=vec2(bx,3.);return r;}
vec3 look(vec2 p){
vec3 ro=vec3(0,.35+S(1)*1.1,3.4),ta=vec3(.05,-.2,0);
vec3 fw=normalize(ta-ro),rt=normalize(cross(fw,vec3(0,1,0)));
vec3 rd=normalize(fw*2.4+rt*p.x+cross(rt,fw)*p.y);
float t=0.;vec2 h=vec2(1.,0.);
for(int i=0;i<64;i++){h=map(ro+rd*t);if(h.x<.001||t>9.)break;t+=h.x;}
if(t>9.)return BG;
vec3 q=ro+rd*t;vec2 e=vec2(.002,0);
vec3 n=normalize(vec3(map(q+e.xyy).x-h.x,map(q+e.yxy).x-h.x,
map(q+e.yyx).x-h.x));
vec3 l=normalize(vec3(sin(T)*S(0)-.3,.8,.55+cos(T)*S(0)*.3));
float sh=1.,s=.03;
for(int i=0;i<24;i++){float d=map(q+l*s).x;
sh=min(sh,(5.+(1.-S(2))*20.)*d/s);s+=clamp(d,.03,.2);
if(d<.001||s>3.)break;}
sh=sat(sh);
float ao=sat(.4+map(q+n*.25).x*2.4);
vec3 m=h.y<.5?BG:(h.y<1.5?A:(h.y<2.5?C:B));
float dif=max(dot(n,l),0.)*sh;
vec3 c=m*(.42*ao+.68*dif)+m*sat(-n.y)*.12;
c+=vec3(.1)*pow(max(dot(reflect(rd,n),l),0.),24.)*sh*step(.5,h.y);
return mix(c,BG,smoothstep(4.5,8.,t));}` }),
own({ id: "softbox-cylinder", family: "light", name: "Softbox gloss",
  about: "Studio strip lights sliding over a dark glossy drum.",
  use: "Cars, appliances, audio gear and premium hardware.",
  avoid: "Warm, handmade or natural brands.",
  col: "#050608 #eef2f6 #c4482e", names: "Gloss black,Softbox,Accent",
  dials: "Strip count:1:5:3|Sharpness:0:1:0.6|Turn:0:1:0.6",
  mood: "bold precise", body: `vec3 look(vec2 p){
vec3 c=BG+A*exp(-dot(p*vec2(.6,1.4),p*vec2(.6,1.4)))*.05;
float R=1.05;
for(int k=0;k<2;k++){
float yb=k==0?.02:-.86;float ht=k==0?.56:.2;float rr=k==0?R:R*1.22;
float u=p.x/rr;if(abs(u)>1.)continue;
float z=sqrt(1.-u*u);
float cap=z*.16;
float y=p.y-yb;
float side=max(y-ht+cap,-y-ht+cap);
float ang=asin(u)+sin(T)*S(2)*.7;
vec3 m=BG*(1.+z);
float n=floor(S(0));
for(int i=0;i<5;i++){float f=float(i);if(f>=n)break;
float a=-1.2+2.4*(f+.5)/n+.12*sin(T+f*2.);
float w=.035+.09*hs(vec2(f,4.));
float d=abs(ang-a)-w;
float fall=sat(1.-pow((y-.1*sin(f))/ht,4.));
m+=A*soft(d,.008+(1.-S(1))*.14)*fall*(.45+.5*hs(vec2(f,8.)));}
m+=A*pow(1.-z,5.)*.6;
m+=B*soft(abs(y+ht*.55)-.012,.006)*(.35+.65*z);
m+=A*soft(abs(y-ht+cap)-.006,.006)*(.25+.5*z);
c=mix(c,m,ink(side));
float e=length(vec2(p.x/rr,(y-ht)/.16))-1.;
vec3 top=BG*2.+A*(.06+.1*sat(.5-p.x*.4))
+A*soft(abs(e+.14)-.01,.01)*.4;
c=mix(c,top,ink(e*.16));}
float fl1=sat(-(p.y+1.0)*9.);
return mix(c,BG,fl1);}` }),
own({ id: "stair-rise", family: "light", name: "Lit stair",
  about: "A stone stair climbing into light, step by step.",
  use: "Training, careers, coaching and growth services.",
  avoid: "Accessibility services; stairs send the wrong sign.",
  col: "#171412 #ffe2b4 #8a7868", names: "Shadow,Light,Stone",
  dials: "Step count:5:16:10|Climb:0:1:0.5|Light pulse:0:1:0.6",
  mood: "bold editorial", body: `vec3 look(vec2 p){
float n=floor(S(0));
float g=(p.y+.95+p.x*.0)*n/1.9;
float base=(p.x+1.5)/3.*n*S(1)*1.15+(1.-S(1))*n*.45;
float i=floor((p.x+1.6)*n/3.2);
float x=fract((p.x+1.6)*n/3.2);
float top=-.85+(i/n)*1.6*(.35+S(1)*.65);
float d=p.y-top;
float wave=.5+.5*sin(T*2.-i*.7);
vec3 sky=mix(BG,A,exp(-length(p-vec2(1.35,.95))*1.15));
if(d>.07)return sky;
float grain=(fbm(p*22.)-.5)*.14;
if(d>0.){float dep=d/.07;
vec3 tread=mix(B,A,.6+.4*wave*S(2))*(1.-dep*.25);
float inside=step(dep*.18,x);
return mix(sky,tread+grain,inside);}
float side=sat(1.+d*1.6);
vec3 riser=mix(BG,B,.25+.5*(i/n))*(.6+.55*side);
riser+=A*exp(d*30.)*.35*(.4+wave*S(2));
riser*=1.-soft(x-.03,.04)*.35;
return riser+grain;}` }),
own({ id: "paper-folds", family: "light", name: "Folded paper",
  about: "A creased sheet whose facets turn under a moving light.",
  use: "Printers, stationery, accountants and clean brands.",
  avoid: "Dark, night-time themes.",
  col: "#d9d4ca #ffffff #6e7b8c #e9b48a",
  names: "Paper,Lit facet,Shadow facet,Warm bounce",
  dials: "Crease scale:1:5:2.4|Crease depth:0:1:0.6|Light turn:0:1:0.8",
  mood: "precise quiet", body: `vec3 look(vec2 p){
vec2 q=rot(.5)*p*S(0)+vec2(.3,.1);q.x+=q.y*.45;
vec2 i=floor(q),f=fract(q);
float up=step(1.,f.x+f.y);
vec2 i0=i+up,i1=i+vec2(1,0),i2=i+vec2(0,1);
float h0=hs(i0*1.7),h1=hs(i1*1.7),h2v=hs(i2*1.7);
vec2 gr=up>.5?vec2(h0-h2v,h0-h1):vec2(h1-h0,h2v-h0);
vec3 n=normalize(vec3(-gr*S(1)*2.6,1.));
float th=T+.6;
vec3 l=normalize(vec3(cos(th)*S(2)-.4,sin(th)*S(2)+.4,.75));
float d=dot(n,l);
vec3 c=mix(B,BG,sat(d*1.5-.4));
c=mix(c,A,sat(d*3.-2.1));
c+=C*pow(sat(dot(n,normalize(vec3(.6,-.7,.2)))),3.)*.35;
float e=min(min(f.x,f.y),abs(f.x+f.y-1.)*.707);
e=min(e,min(1.-f.x,1.-f.y));
c*=1.-exp(-e*26.)*.07;
c+=A*soft(e-.004,.006)*.12;
return c+(vn(p*190.)-.5)*.035;}` }),
own({ id: "ribbon-torus", family: "light", name: "Lit ribbon",
  about: "A twisted band of metal circling through soft light.",
  use: "Finance, insurance, consulting and awards.",
  avoid: "Playful or child-facing brands.",
  col: "#0b0d12 #cfa15c #fff1d0 #3a4a6b",
  names: "Room,Metal,Highlight,Cool bounce",
  dials: "Twists:1:4:2|Band width:0.1:0.35:0.22|Spin:0:1:0.7",
  mood: "bold precise", body: `float map(vec3 q){
q.yz=rot(.95)*q.yz;q.xy=rot(sin(T)*S(2)*.4)*q.xy;
float a=atan(q.y,q.x);
vec2 v=vec2(length(q.xy)-.78,q.z);
v=rot(a*floor(S(0))*.5+T*floor(S(2)*2.+.5))*v;
v=abs(v)-vec2(S(1),.035);
return (length(max(v,0.))+min(max(v.x,v.y),0.)-.015)*.7;}
vec3 look(vec2 p){
vec3 ro=vec3(0,0,3.2),rd=normalize(vec3(p,-2.7));
float t=1.8;bool hit=false;
for(int i=0;i<56;i++){float d=map(ro+rd*t);
if(d<.002){hit=true;break;}t+=d;if(t>4.8)break;}
vec3 c=BG+C*exp(-dot(p-vec2(-.7,.5),p-vec2(-.7,.5))*1.2)*.35;
if(!hit)return c;
vec3 q=ro+rd*t;vec2 e=vec2(.003,0);
vec3 n=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),
map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));
vec3 r=reflect(rd,n);
float box1=smoothstep(.55,.95,dot(r,normalize(vec3(-.5,.7,.5))));
float box2=smoothstep(.8,.98,dot(r,normalize(vec3(.8,.1,.5))));
vec3 m=A*(.18+.6*max(dot(n,normalize(vec3(-.4,.6,.7))),0.));
m+=B*box1*.85+A*box2*.8+C*sat(-r.y)*.8;
return m;}` }),
own({ id: "shadow-play", family: "light", name: "Palm shadows",
  about: "Palm frond shadows swaying across a warm rendered wall.",
  use: "Villas, landscaping, resorts and UAE summer campaigns.",
  avoid: "Dense city office brands.",
  col: "#e8c9a0 #8c5f45 #fff0d4", names: "Wall,Shadow,Sun patch",
  dials: "Frond count:2:7:4|Breeze:0:1:0.6|Edge softness:0:1:0.35",
  mood: "calm editorial", body: `float frond(vec2 p,float bend){
p.y+=p.x*p.x*bend;
float u=p.x;if(u<0.||u>1.5)return 1.;
float stem=abs(p.y)-.008*(1.6-u);
float s=u*15.-abs(p.y)*9.;
float leaf=abs(fract(s)-.5)-.33;
float len=.42*sin(sat(u/1.55)*2.9)+.03;
float blade=max(abs(p.y)-len,leaf/17.);
return min(stem,blade);}
vec3 look(vec2 p){
float grain=(fbm(p*38.)-.5)*.12+(fbm(p*6.)-.5)*.1;
vec3 c=BG+grain*.55;
c=mix(c,B,exp(-dot(p-vec2(.4,.2),p-vec2(.4,.2))*.6)*.35);
float m=0.;float n=floor(S(0));
for(int i=0;i<7;i++){float f=float(i);if(f>=n)break;
vec2 o=vec2(-1.75+mod(f,2.)*3.5,1.05-f*.33);
float a=(mod(f,2.)<1.?-.35:3.5)+(hs(vec2(f,2.))-.5)*.7
+sin(T+f*1.9)*S(1)*.09+sin(T*3.+f)*S(1)*.02;
vec2 q=rot(a)*(p-o)/1.25;
if(mod(f,2.)>.5)q.y=-q.y;
float d=frond(q,.3+.06*sin(T*2.+f)*S(1));
m=max(m,soft(d,.004+S(2)*.05*(1.+f*.2))*(.75+.25*hs(vec2(f,6.))));}
return mix(c,A+grain*.3,m*.95);}` }),
own({ id: "moire-screens", family: "light", name: "Light gratings",
  about: "Two fine screens sliding past each other, breeding waves.",
  use: "Optics, print labs, galleries and design events.",
  avoid: "Small print over it; the pattern fights words.",
  col: "#101014 #e9e4da #d56a45", names: "Ground,Line light,Second light",
  dials: "Line count:14:44:26|Angle:0.04:0.5:0.14|Slide:0:1:0.6",
  mood: "precise bold", body: `vec3 look(vec2 p){
float n=S(0);
vec2 c1=vec2(-.18-S(2)*.12*cos(T),.0),c2=vec2(.18,S(2)*.12*sin(T));
float a=sin(length(p-c1)*n*TAU*.5);
float b=sin(length(rot(S(1)*sin(T))*(p-c2))*n*TAU*.5);
float la=smoothstep(-.35,.35,a),lb=smoothstep(-.35,.35,b);
float fade=exp(-dot(p,p)*.32);
vec3 c=BG+A*la*(1.-lb)*.85*fade+B*lb*(1.-la)*.7*fade
+A*la*lb*.08;
return c;}` }),
own({ id: "horizon-orb", family: "light", name: "Rim sunrise",
  about: "The curved edge of a dark planet catching first light.",
  use: "Space, telecom, global services and big launches.",
  avoid: "Neighbourhood businesses.",
  col: "#03040a #7fb8ff #ffd2a0 #0d1530",
  names: "Space,Air glow,Sunlight,Night side",
  dials: "Planet size:1:4:2.2|Air depth:0.3:2:1|Sun travel:0:1:0.6",
  mood: "bold quiet", body: `vec3 look(vec2 p){
float R=S(0);vec2 o=vec2(0,-R-.28);
vec2 d=p-o;float r=length(d);float h=r-R;
float a=atan(d.x,d.y);
float sa=sin(T)*S(2)*.42;
float sun=exp(-pow((a-sa)*R*1.6,2.));
vec3 c=BG;
vec2 g=floor(p*75.);
c+=vec3(.9)*step(.992,hs(g))*soft(length(fract(p*75.)-.5)-.2,.2)
*step(0.,h)*(.6+.4*sin(T*2.+hs(g+2.)*9.));
float air=exp(-max(h,0.)*11./S(1));
c+=mix(A,B,sun)*air*(.22+sun*1.1)*step(0.,h);
c+=B*exp(-length(p-(o+vec2(sin(sa),cos(sa))*R))*7.)*.8;
float land=fbm(vec2(a*R*5.+LP*0.,r*11.)+lp(.08));
vec3 pl=C*(.5+.6*smoothstep(.45,.65,land));
pl+=A*exp(h*12./S(1))*(.18+sun*.7);
pl+=B*exp(h*34.)*sun*.9;
pl+=B*step(.975,hs(floor(vec2(a*R*90.,r*90.))))*smoothstep(.55,.7,land)
*sat(-h*5.)*.6;
return mix(c,pl,ink(h));}` }),
own({ id: "pendant-swing", family: "light", name: "Pendant lamp",
  about: "A hanging lamp swinging, moving its pool of light.",
  use: "Restaurants, joinery, lighting shops and night hours.",
  avoid: "Daylight brands.",
  col: "#0b0907 #ffd18a #7a5436 #20262c",
  names: "Dark,Lamp,Timber,Shade",
  dials: "Swing:0:1:0.6|Cord length:0.3:1:0.6|Pool width:0.4:1.2:0.8",
  mood: "bold calm", body: `vec3 look(vec2 p){
float a=sin(T)*S(0)*.34;
vec2 top=vec2(0,1.3),head=top+vec2(sin(a),-cos(a))*(S(1)+.25);
vec2 dir=normalize(head-top);
vec2 d=p-head;float along=dot(d,dir);
float across=d.x*(-dir.y)+d.y*dir.x;
float cone=soft(abs(across)-(.1+along*.62*S(2)),.12+along*.12)
*step(0.,along);
vec3 c=BG+B*cone*.14*exp(-along*.5);
if(p.y<-.45){float z=1./(-.45-p.y+.35);
vec2 f=vec2(p.x*z,z);
float plank=floor(f.x*3.2);
float wood=fbm(vec2(f.x*26.+plank*7.,f.y*2.2))*.5+hs(vec2(plank,1.))*.3;
float gap=soft(abs(fract(f.x*3.2)-.5)-.49,.015);
vec3 w=B*(.45+wood)*(1.-.5*(1.-gap)*0.-.45*soft(.49-abs(
fract(f.x*3.2)-.5),.012));
float fx=head.x+dir.x/(-dir.y)*(head.y+.75);
vec2 e=vec2((p.x-fx)/S(2),(p.y+.75)*2.6);
float pool=exp(-dot(e,e)*1.6);
c=w*(.06+pool*1.15)+A*pool*pool*.18;}
float cord=seg(p,top,head)-.004;
c=mix(c,C*.8,ink(cord));
vec2 q=vec2(across,along);
float shade=box(q-vec2(0,-.02),vec2(.07+sat(q.y+.14)*1.,.1),.02);
vec3 sc=C*(1.+sat(1.-abs(across+.04)*14.)*1.8);
c=mix(c,sc,ink(shade));
vec2 b=vec2(across*.8,along-.1);
c=mix(c,A*1.15,ink(length(b)-.05)*step(.08,along));
return c+A*exp(-length(b)*11.)*.4;}` }),
own({ id: "sun-arcs", family: "light", name: "Sun path",
  about: "The sun tracing its arc over a dial that keeps the time.",
  use: "Booking by the hour, opening times and solar installers.",
  avoid: "Night-only venues.",
  col: "#f0e8da #d9772b #27314a #b9ab93",
  names: "Page,Sun,Ink,Dial",
  dials: "Hour marks:8:36:24|Arc height:0.4:1:0.8|Ray length:0:1:0.5",
  mood: "precise editorial", body: `vec3 look(vec2 p){
vec2 o=vec2(0,-.55);vec2 d=p-o;
float r=length(d),a=atan(d.y,d.x);
vec3 c=BG*(1.+.04*p.y)+(vn(p*170.)-.5)*.03;
float ph=3.14159*(.5-.42*cos(T));
float R=1.15*S(1);
vec2 sun=o+vec2(-cos(ph)*R*1.25,sin(ph)*R);
vec2 e=d/vec2(1.25,1.);
float arc=abs(length(e)-R);
c=mix(c,C,ink(arc-.004)*step(0.,d.y)*step(.4,fract(atan(e.y,e.x)*18.)));
float n=floor(S(0));
float seg1=abs(fract(a/3.14159*n)-.5);
float len=mod(floor(a/3.14159*n),3.)<1.?.11:.055;
float tick=max(abs(r-.62)-len*.5,(.5-seg1)*r*3.14159/n-.006);
float lit=exp(-pow((a-(3.14159-ph))*3.,2.));
c=mix(c,mix(C,A,lit),ink(tick)*step(0.,d.y));
float gr=abs(p.y-o.y)-.003;c=mix(c,C,ink(gr));
vec2 nd=normalize(sun-o);
float nl=seg(p,o,o+nd*.55)-.009;c=mix(c,C,ink(nl));
c=mix(c,C,ink(r-.04));
if(p.y<o.y){float sh=seg(p,o,o+vec2(-nd.x,-.18)*.75)-.02;
c=mix(c,u_c[3],soft(sh,.02)*.8);}
vec2 sd=p-sun;float sr=length(sd);
float ray=smoothstep(.35,.0,abs(fract(atan(sd.y,sd.x)/TAU*16.+LP*2.)-.5));
c=mix(c,A,ray*exp(-pow((sr-.19)/(.03+S(2)*.07),2.))*.9);
c=mix(c,A,ink(sr-.11));
return c+A*exp(-sr*6.)*.12;}` }),
];
