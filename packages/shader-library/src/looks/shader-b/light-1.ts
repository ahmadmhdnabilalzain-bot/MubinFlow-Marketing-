// Light, part one: daylight through things, and light on things.
import { own, type OwnLook } from "./kit";

export const LIGHT_1: OwnLook[] = [
own({ id: "blind-light", family: "light", name: "Blind light",
  about: "Sun through a window blind, striping a plaster wall.",
  use: "Calm hero for interiors, clinics, studios and law offices.",
  avoid: "Under dense small text; the stripes cross the lines.",
  col: "#2b221c #f4d9ae #8f6a4c", names: "Shade,Sunlight,Wall",
  dials: "Slat count:3:14:7|Softness:0.02:0.4:0.12|Tilt:-1:1:0.45",
  mood: "calm editorial", body: `vec3 look(vec2 p){
vec2 q=rot(S(2)*.6)*(p+vec2(.06*sin(T),0));
float win=soft(box(q-vec2(.25,.05),vec2(.75,.7),.02),.12+S(1)*.2);
float s=fract(q.y*S(0)*.5+.04*sin(T));
float w=S(1)*.5+.02;
float slat=smoothstep(.3-w,.3+w,s)*(1.-smoothstep(.75-w,.75+w,s));
float bar=1.-soft(abs(q.x-.25)-.03,.04+S(1)*.1);
float leaf=smoothstep(.35,.65,ln(q*3.+4.,.25));
float l=win*slat*bar*(.8+.2*leaf);
float tex=fbm(p*40.)*.06+fbm(p*6.)*.08;
vec3 wall=mix(BG,B,.45+.25*p.y+tex);
return mix(wall,A,l*.85)+A*win*.05;}` }),
own({ id: "canopy-dapple", family: "light", name: "Canopy dapple",
  about: "Round spots of sun moving under a tree in a light wind.",
  use: "Gardens, nurseries, outdoor cafes and wellness pages.",
  avoid: "Finance or technical pages; it reads as leisure.",
  col: "#1d2a1e #f7e7b4 #5d7a4a", names: "Deep shade,Sun,Leaf tone",
  dials: "Spot size:2:9:4|Wind:0:1:0.4|Openness:0.2:0.9:0.55",
  mood: "calm playful", body: `vec3 look(vec2 p){
float l=0.;for(int k=0;k<3;k++){float f=float(k);
vec2 q=p*S(0)*(1.+f*.35)+vec2(f*7.3,f*2.1);
q+=S(1)*.35*vec2(sin(T+q.y*.7+f),cos(T*2.+q.x*.5));
vec2 i=floor(q),g=fract(q)-.5;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),
h=h2(i+o+f*31.);float on=step(1.-S(2),hs(i+o+9.+f));
float d=length((g-o-(h-.5)*.8)*vec2(1.,1.25));
l+=on*soft(d-.25-h.x*.35,.12+f*.08)*(.34-.07*f);}}
float cloud=ln(p*1.4,.3);
vec3 c=mix(BG,B,smoothstep(.25,.75,fbm(p*3.+2.))*.6);
return mix(c,A,sat(l*(.6+.8*cloud)));}` }),
own({ id: "lattice-floor", family: "light", name: "Lattice light",
  about: "Sun through an eight-point screen, laid across a floor.",
  use: "Hospitality, majlis furniture, heritage and Gulf design.",
  avoid: "Brands with no tie to architecture or craft.",
  col: "#140f0b #f0c07a #6b4a32", names: "Night,Sun,Stone",
  dials: "Screen scale:2:8:4|Sun height:0.6:2:1.1|Haze:0:1:0.5",
  mood: "editorial calm", body: `float star(vec2 q){q=abs(fract(q)-.5);
float a=max(q.x,q.y)-.27,b=(q.x+q.y)*.7071-.27;
return min(a,b);}
vec3 look(vec2 p){
float hz=.45;vec3 c;
if(p.y<hz){float z=S(1)/(hz-p.y+.25);
vec2 f=vec2(p.x*z,z+sin(T)*.25);
vec2 q=(f+vec2(f.y*.35,0))*S(0)*.5;
float d=star(q);float l=soft(d,.025+z*.02);
float patch1=soft(abs(f.x-.3)-1.1,.3)*soft(abs(z-1.3)-.8,.3);
float tile=fbm(f*9.)*.15;
c=mix(BG,B*(.5+tile),.55)+A*l*patch1*.85;}
else{vec2 q=p*S(0)*.9;float d=star(q);
float scr=soft(abs(p.x+.1)-.75,.02);
c=BG+A*soft(d,PX*3.)*scr*.9;}
float shaft=exp(-pow((p.x+(p.y-hz)*.5)*1.4,2.))*S(2);
return c+A*shaft*.14*(.8+.4*ln(p*2.,.4));}` }),
own({ id: "arch-threshold", family: "light", name: "Arch threshold",
  about: "A dark hall of nested arches opening to warm daylight.",
  use: "An opening screen for property, hotels and design houses.",
  avoid: "Busy product grids; the depth pulls the eye to one point.",
  col: "#0f0b09 #ffd9a0 #7a4f38", names: "Hall,Daylight,Stone",
  dials: "Arch count:3:9:6|Depth:0.55:0.85:0.72|Dust:0:1:0.5",
  mood: "editorial bold", body: `float arch(vec2 p,float w,float h){
return min(box(p-vec2(0,(h-1.)*.5),vec2(w,(h+1.)*.5),0.),
length(p-vec2(0,h))-w);}
vec3 look(vec2 p){
vec2 q=p+vec2(.04*sin(T),0);
vec3 c=mix(BG,B*.35,sat(.5-q.y*.4));float s=1.;
int n=int(S(0));
for(int i=0;i<9;i++){if(i>=n)break;
vec2 r=(q-vec2(0,-.1*(1.-s)))/s;
float d=arch(r,.62,.12)*s;
float fi=float(i)/S(0);
vec3 wall=mix(B*.22,B,fi)*(.75+.25*fbm(r*14.));
float rim=exp(-abs(d)*40.)*(.25+fi);
c=mix(c,wall,ink(d))+A*rim*.35;s*=S(1);}
float d=arch((q-vec2(0,-.1*(1.-s)))/s,.62,.12)*s;
c=mix(c,A*(1.02-.3*q.y),ink(d));
float g=exp(-max(d,0.)*5.);c+=A*g*.18;
vec2 m=q*30.+vec2(0,-LP*30.);m.y=mod(m.y,30.);
float mote=step(.985,hs(floor(m)))*soft(length(fract(m)-.5)-.12,.1);
return c+A*mote*S(2)*g;}` }),
own({ id: "plinth-spot", family: "light", name: "Plinth spot",
  about: "A spot lamp lighting an empty stone plinth, dust in the beam.",
  use: "Behind a product cut-out, a launch or a single object.",
  avoid: "When no object or headline will sit in the light.",
  col: "#08090b #f2ead9 #5a5f6b", names: "Room,Lamp,Plinth",
  dials: "Beam width:0.2:0.9:0.45|Dust:0:1:0.6|Sway:0:1:0.35",
  mood: "bold precise", body: `vec3 look(vec2 p){
float sw=S(2)*.25*sin(T);vec2 o=vec2(0,1.35);
vec2 d=p-o;float a=atan(d.x,-d.y)-sw*.4;
float cone=soft(abs(a)-S(0)*.55,.09)*sat(1.1-length(d)*.3);
float haze=.55+.6*ln(p*vec2(3.,1.5),.35);
vec3 c=BG+A*cone*.17*haze;
float cx=o.x+tan(sw*.4)*1.9;
vec2 f=vec2((p.x-cx)/(S(0)*1.25),(p.y+.55)/.2);
float pool=exp(-dot(f,f)*.9);
c+=B*pool*.25*step(p.y,-.3);
float side=box(p-vec2(0,-.78),vec2(.42,.3),0.);
float sh=.25+.75*sat(1.-abs(p.x-cx*.6)*2.2);
c=mix(c,B*sh*(.35+.4*sat((p.y+1.)*1.2))*(.9+.2*fbm(p*30.)),ink(side));
vec2 e=(p-vec2(0,-.48))*vec2(1.,4.4);float top=length(e)-.42;
c=mix(c,mix(B,A,pool*.85)*(.85+.15*fbm(p*25.)),ink(top/4.4));
vec2 m=p*26.+vec2(sin(T),cos(T));vec2 i=floor(m);
float mo=step(.9,hs(i))*soft(length(fract(m)-h2(i)*.6-.2)-.07,.08);
return c+A*mo*cone*S(1)*(.5+.5*sin(T+TAU*hs(i+2.)));}` }),
own({ id: "dune-dawn", family: "light", name: "Dune dawn",
  about: "Ridges of sand in layers, the low sun rising behind them.",
  use: "Desert tours, UAE travel, evening offers and openings.",
  avoid: "City-only brands or pages needing a plain dark ground.",
  col: "#2a1430 #ffc27a #c2603f", names: "Night sand,Sun,Sand",
  dials: "Ridge count:3:8:6|Ridge height:0.1:0.6:0.32|Haze:0:1:0.5",
  mood: "calm editorial", body: `vec3 look(vec2 p){
vec2 sun=vec2(.35,.05+.14*sin(T));
float ds=length(p-sun);
vec3 sky=mix(B,BG,sat(p.y*.9+.1));
sky+=A*exp(-ds*2.6)*.75;
float ray=.5+.5*sin(atan(p.y-sun.y,p.x-sun.x)*14.+sin(T));
sky+=A*ray*exp(-ds*1.6)*.1*S(2);
vec3 c=mix(sky,A*1.05,ink(ds-.17));
float n=floor(S(0));
for(int i=0;i<8;i++){float f=float(i);if(f>=n)break;float t=f/n;
float x=p.x*(1.2+t*.5)+f*3.7+sin(T)*.05*(t+.2);
float y=.1-t*.95+S(1)*(vn(vec2(x*1.3,f))-.5)+.07*sin(x*2.3+f);
float m=ink(p.y-y);
float lit=sat((vn(vec2(x*1.3+.12,f))-vn(vec2(x*1.3,f)))*9.);
vec3 base=mix(B,BG,t*.92);
vec3 sand=base+A*lit*.28*(1.-t)+A*exp(-(y-p.y)*26.)*.3*(1.-t*.7);
sand=mix(sand,sky,S(2)*.45*(1.-t));
c=mix(c,sand,m);}
return c;}` }),
own({ id: "lighthouse-sweep", family: "light", name: "Harbour beam",
  about: "A slow beam turning through sea haze above dark water.",
  use: "Marine services, shipping, security and late-hours offers.",
  avoid: "Daytime or cheerful brands.",
  col: "#06101c #cfe4ee #1c3a55", names: "Sky,Beam,Water",
  dials: "Beam width:0.05:0.4:0.14|Haze:0:1:0.6|Swell:0:1:0.5",
  mood: "quiet precise", body: `vec3 look(vec2 p){
float hz=-.28;vec2 o=vec2(.45,.12);
float th=T;vec2 dir=vec2(cos(th),sin(th)*.22);
float face=sin(th);
vec2 d=p-o;float len=length(d);
vec2 nd=d/max(len,.001),bd=normalize(dir);
float spread=S(0)*(1.+max(face,0.)*2.2);
float cone=pow(sat(1.-(1.-dot(nd,bd))/(spread*spread*.8)),2.);
float hz2=.5+.7*ln(p*vec2(2.,4.),.4);
vec3 c=mix(B*.7,BG,sat((p.y-hz)*1.3));
float st=step(.996,hs(floor(p*90.)))*step(0.,p.y);c+=A*st*.4;
c+=A*cone*exp(-len*.9)*(.25+S(1)*.5*hz2)*step(hz,p.y);
float tw=box(p-vec2(.45,-.1),vec2(.035+(.02-p.y*.04),.2),0.);
c=mix(c,BG*.5,ink(tw));
c+=A*exp(-len*len*500.)*1.2+A*exp(-len*14.)*(.3+.6*max(face,0.));
if(p.y<hz){float z=.25/(hz-p.y+.02);
float w=sin(z*9.+sin(p.x*z*4.+T)*2.-T*2.)*S(2);
float refl=exp(-pow((p.x-o.x-dir.x*(hz-p.y))*5.,2.));
c=mix(B*.5,BG,sat((hz-p.y)*1.4))+A*sat(w)*(.05+refl*.5);}
return c;}` }),
own({ id: "city-bokeh", family: "light", name: "City lens",
  about: "Out-of-focus evening lights in three depths of field.",
  use: "Events, dining, night life and premium evening services.",
  avoid: "Bright, clinical or child-facing pages.",
  col: "#0a0c14 #ffb65c #e8e4da", names: "Night,Warm lamps,Cool lamps",
  dials: "Lamp size:0.5:2:1|Crowding:0.2:0.9:0.55|Drift:0:1:0.5",
  mood: "bold calm", body: `vec3 look(vec2 p){
vec3 c=mix(BG,A*.12,exp(-abs(p.y+.35)*2.4));
for(int k=0;k<3;k++){float f=float(k);
float sc=6.5-f*1.8;vec2 q=p*sc/S(0)+vec2(f*11.,0);
q.x+=S(2)*.5*sin(T+f*2.);vec2 i=floor(q);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y),
h=h2(id+f*13.);
float band=exp(-pow((id.y/sc*S(0)+.25)*1.7,2.));
if(hs(id+4.+f)>S(1)*band)continue;
float r=.18+.26*f*.5+h.y*.14;
float d=length(q-id-h);
float disc=soft(d-r,.04+.03*f);
float rim=soft(abs(d-r*.88)-r*.1,.05);
vec3 col=mix(A,B,step(.72,hs(id+8.)));
float tw=.7+.3*sin(T*2.+TAU*hs(id));
c+=col*(disc*.2+rim*disc*.16)*tw*(1.15-f*.22);}}
return c;}` }),
own({ id: "traffic-ribbons", family: "light", name: "Night traffic",
  about: "Long-exposure headlight trails sweeping round a bend.",
  use: "Delivery, car services, logistics and speed of response.",
  avoid: "Wellness or anything meant to feel still.",
  col: "#07080d #ffe9c2 #e2482f", names: "Road,Head lamps,Tail lamps",
  dials: "Lanes:3:9:6|Bend:-1:1:0.55|Trail length:0.2:0.9:0.6",
  mood: "bold precise", body: `vec3 look(vec2 p){
float hz=.35;vec3 c=mix(BG,A*.1,exp(-abs(p.y-hz)*7.));
if(p.y<hz){float d=hz-p.y+.04;float z=1./d;
float x=p.x*z-S(1)*(z*z*.12-.2);
c+=BG*fbm(vec2(x*3.,z*3.))*.6;
for(int i=0;i<9;i++){float f=float(i);if(f>=floor(S(0)))break;
float n=floor(S(0));float lx=(f-(n-1.)*.5)*.55;
float dx=abs(x-lx)*d;
float red=step(n*.5,f);
float spd=(1.+mod(f,3.))*(red>.5?1.:-1.);
float ph=fract(z*.16+LP*spd+hs(vec2(f,2.)));
float tr=smoothstep(1.-S(2),1.,red>.5?1.-ph:ph);
vec3 col=mix(A,B,red);
c+=col*tr*(ink(dx-.004-d*.008)+exp(-dx*70.)*.35)*sat(d*5.);
c+=col*.05*exp(-dx*25.);}}
else{vec2 i=floor(vec2(p.x*14.,0));float h=hs(i)*.22+.03;
float b=step(p.y-hz,h);c=mix(c,BG*.6,b);
c+=A*b*step(.86,hs(floor(p*vec2(70.,55.))))*.35;}
return c;}` }),
own({ id: "prism-split", family: "light", name: "Prism split",
  about: "One white ray entering a glass prism and leaving as colour.",
  use: "Analytics, optics, print and creative studios.",
  avoid: "Brands that hold to a strict two-colour palette.",
  col: "#07080b #f4f6fa #8fa6c4", names: "Ground,White ray,Glass edge",
  dials: "Spread:0.1:0.7:0.34|Prism size:0.3:0.8:0.55|Glow:0:1:0.5",
  mood: "precise editorial", body: `float tri(vec2 p,float r){
const float k=1.7320508;p.x=abs(p.x)-r;p.y=p.y+r/k;
if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.;
p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
vec3 look(vec2 p){
float r=S(1);vec2 q=rot(.05*sin(T))*p;
vec2 hit=vec2(-r*.45,0.),out1=vec2(r*.45,.02);
vec3 c=BG+BG*fbm(p*3.)*.5;
float in1=seg(p,vec2(-2.4,-.45),hit);
float pulse=.85+.15*sin(p.x*9.-T*3.);
c+=A*(ink(in1-.006)+exp(-in1*30.)*.3*S(2))*pulse;
if(p.x>out1.x){vec2 d=p-out1;float a=atan(d.y,d.x)+.16+.03*sin(T);
float t=a/S(0)+.5;
vec3 hue=.55+.45*cos(TAU*(t*.8+vec3(0.,.67,.33)));
float m=soft(abs(t-.5)-.5,.08);
float band=.8+.2*sin(t*40.);
c+=hue*m*band*exp(-length(d)*.35)*(.55+S(2)*.3);}
float d=tri(q,r);
c=mix(c,c+B*.09*(1.+q.y),ink(d));
c+=B*(ink(abs(d)-.004)*.7+exp(-abs(d)*40.)*.2*S(2));
float s=seg(p,hit,out1);
c+=A*ink(d)*exp(-s*45.)*.5;
return c;}` }),
own({ id: "colonnade-sun", family: "light", name: "Colonnade sun",
  about: "Long pillar shadows sliding over stone as the sun moves.",
  use: "Architecture, universities, government services and museums.",
  avoid: "Soft lifestyle brands; the rhythm is strict.",
  col: "#3a2e2a #f2e3c8 #b89a78", names: "Shadow,Lit stone,Pillar",
  dials: "Pillar spacing:0.35:1:0.55|Sun swing:0:1:0.6|Softness:0:1:0.3",
  mood: "precise calm", body: `vec3 look(vec2 p){
float base=-.15;float sw=.7+S(1)*.6*sin(T);
float sp=S(0);vec3 c;
float grain=(fbm(p*35.)-.5)*.1;
if(p.y<base){float d=base-p.y;
float x=p.x-d*sw*1.6;
float s=abs(fract(x/sp)-.5)*sp;
float w=.07*(1.+d*.5);
float sh=soft(s-w,.004+S(2)*d*.08);
c=mix(A,BG,sh*.82)+grain;
float joint=ink(abs(fract(d*3./(d+.6))-.5)*.1-.002);
c*=1.-joint*.12;}
else{c=mix(BG,B,.25+.1*p.y)+grain;
float s=(fract(p.x/sp)-.5)*sp/.07;
if(abs(s)<1.){float n=sqrt(1.-s*s);
float l=sat(n*.6+s*(sw-.7)*-.9+.35*s);
float flute=.93+.07*cos(s*12.);
c=mix(BG,A,l*flute)+grain;}
c=mix(c,BG*.7,soft(p.y-.82+.0,.02)<.5?1.:0.);
c=mix(c,BG,soft(p.y-base-.05,.05)*.35);}
return c;}` }),
own({ id: "lantern-rise", family: "light", name: "Paper lanterns",
  about: "Ribbed paper lanterns glowing at near and far depths.",
  use: "Ramadan and Eid evenings, dining and family events.",
  avoid: "Formal corporate pages.",
  col: "#120c22 #ffb04d #d85a3a", names: "Night,Lantern light,Paper",
  dials: "Lantern size:0.6:1.6:1|Sway:0:1:0.5|Glow:0:1:0.6",
  mood: "playful calm", body: `vec3 look(vec2 p){
vec3 c=mix(BG,B*.18,sat(-p.y*.5+.3));
for(int i=0;i<11;i++){float f=float(i);float depth=1.-f/11.;
vec2 h=h2(vec2(f,3.));
float r=(.05+.14*(1.-depth))*S(0);
vec2 o=vec2((fract(f*.618+.13)-.5)*2.9,(h.y-.5)*1.5+.1);
float sw=sin(T+f*1.9)*S(1)*.12;
o+=vec2(sw*(1.-depth*.5),.04*sin(T*2.+f));
vec2 q=rot(sw*1.2)*(p-o);
float d=(length(q*vec2(1.,.82))-r);
float blur=.003+depth*.035;
c+=A*exp(-max(d,0.)/(r*.9))*.16*S(2);
float rib=.82+.18*cos(q.y/r*16.);
float core=exp(-dot(q,q)/(r*r)*1.6);
vec3 body=mix(B*.7,A,core)+A*core*.35;
body*=rib*(.9+.1*cos(q.x/r*5.));
c=mix(c,mix(body,BG,depth*.55),soft(d,blur));
float cap=box(q-vec2(0,r*1.22),vec2(r*.35,r*.08),0.);
float cap2=box(q+vec2(0,r*1.22),vec2(r*.3,r*.07),0.);
c=mix(c,BG*.6,soft(min(cap,cap2),blur));
float str=box(q-vec2(0,r*1.3+1.),vec2(.0015,1.),0.);
c=mix(c,B*.35,soft(str,blur)*.6);}
return c;}` }),
own({ id: "oculus-disc", family: "light", name: "Oculus sun",
  about: "A disc of sunlight crawling across a coffered dome.",
  use: "Galleries, mosques' neighbours in design, grand venues.",
  avoid: "Flat, minimal brands that want no architecture.",
  col: "#191410 #fff0d2 #7d6650", names: "Shadow,Sunlight,Stone",
  dials: "Coffer count:8:28:18|Sun size:0.2:0.7:0.42|Relief:0:1:0.7",
  mood: "editorial quiet", body: `vec3 look(vec2 p){
float r=length(p),a=atan(p.y,p.x);
float ring=log(max(r,.02))*S(0)/TAU*1.3;
float seg1=a/TAU*S(0);
vec2 g=vec2(fract(seg1),fract(ring))-.5;
float d=box(g,vec2(.34),.05);
vec2 sp=vec2(cos(T)*.55,sin(T)*.3+.12);
vec2 toSun=normalize(sp-p+.001);
vec2 rad=p/max(r,.001),tan1=vec2(-rad.y,rad.x);
float side=dot(vec2(dot(toSun,tan1),dot(toSun,rad)),normalize(g+.001));
float inset=soft(d,.03);
float bev=soft(abs(d)-.05,.04);
float disc=soft(length(p-sp)-S(1),.02+.08*r);
float light=.28+disc*.72+exp(-length(p-sp)*2.)*.2;
float relief=1.-inset*.35*S(2)-bev*side*S(2)*.55;
vec3 c=mix(BG,B,sat(light*relief));
c=mix(c,A,sat(disc*(relief-.25)));
c*=.6+.4*smoothstep(.12,.7,r);
float eye=ink(r-.13);
return mix(c,A*1.1,eye)+A*exp(-abs(r-.13)*18.)*.35;}` }),
own({ id: "candle-plaster", family: "light", name: "Candle wall",
  about: "Three candle flames warming a rough plaster wall.",
  use: "Perfume, oud, fine dining and quiet evening rituals.",
  avoid: "Anything about speed, data or offices.",
  col: "#150c07 #ffb45e #8d5c3e", names: "Dark,Flame,Plaster",
  dials: "Flicker:0:1:0.5|Warm reach:0.5:2:1|Wall texture:0:1:0.6",
  mood: "quiet calm", body: `float h0(vec2 p){
return fbm(p*7.)+.4*fbm(p*23.);}
vec3 look(vec2 p){
vec3 c=BG*.6;float hx=h0(p+vec2(.006,0))-h0(p),
hy=h0(p+vec2(0,.006))-h0(p);
for(int i=0;i<3;i++){float f=float(i);
vec2 o=vec2((f-1.)*.42,-.42+.12*step(.5,f)-.2*step(1.5,f));
float fk=S(0)*(.5*sin(T*3.+f*2.)+.5*sin(T*7.+f*5.));
vec2 d=p-o-vec2(0,.14);
float att=exp(-length(d)*2.4/S(1))*(1.+fk*.12);
vec3 n=normalize(vec3(-hx*S(2)*26.,-hy*S(2)*26.,1.));
float dif=max(dot(n,normalize(vec3(-d,.45))),0.);
c+=mix(B,A,att)*att*dif*.62;
float stick=box(p-o+vec2(0,.45),vec2(.05,.47),.015);
vec3 wax=mix(B*.5,A,exp(-(o.y+.02-p.y)*9.)*.8);
wax*=.6+.4*cos((p.x-o.x)*26.);
c=mix(c,wax,ink(stick));
vec2 q=p-o-vec2(0,.09);q.x-=fk*.02*sat(q.y*8.);
q.x*=1.+sat(q.y*9.)*1.6;
float fd=length(q*vec2(1.6,.8))-.038;
c+=A*exp(-max(fd,0.)*40.)*.45;
c=mix(c,mix(A,vec3(1.,.96,.85),exp(-dot(q,q)*1400.)),soft(fd,.008));}
return c;}` }),
];
