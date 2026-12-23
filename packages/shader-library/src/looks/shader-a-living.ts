// Shader-a, living things and the shapes they grow in.
import type { SpecA } from "./shader-a-spec";

export const LIVING_A: SpecA[] = [
{ id: "branch-tree", name: "Branching tree", family: "living",
  mood: ["calm", "editorial"],
  about: "A tree forking into fine branches that sway, leaves at tips.",
  use: "Family firms, legacy, education and growth stories.",
  avoid: "Avoid for brands whose mark is already a tree.",
  colours: ["#e8cfa2", "#8fb78a", "#e8a45c", "#101713"],
  names: ["Bark light", "Leaves", "New leaves", "Dusk"],
  sliders: [["Fork angle", 0.25, 0.8, 0.5], ["Breeze", 0, 1, 0.5],
    ["Leaf size", 0.01, 0.05, 0.027]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p)+C*.08*
exp(-dot(p-vec2(0,.15),p-vec2(0,.15))*3.);
vec2 q0=p-vec2(0.,-.88);
float d=1.,lf=1.,hue=0.;
for(int path=0;path<64;path++){
vec2 o=vec2(0);float ang=0.,len=.5;
int bits=path;
for(int lv=0;lv<6;lv++){float f=float(lv);
float h=h21(vec2(float(path>>(6-lv)),f));
if(lv>0){float dir=(bits&32)!=0?1.:-1.;bits=(bits<<1)&63;
ang+=dir*S(0)*(.75+.5*h);}
ang+=S(1)*.035*f*sin(u_a+f*.9+h*3.);
vec2 e=o+vec2(sin(ang),cos(ang))*len*(.85+.3*h);
float w=.034*pow(.62,f);
d=min(d,sg(q0,o,e)-w);
o=e;len*=.74;}
float l=length(q0-o)-S(2)*(.7+.6*h21(vec2(path,2)));
if(l<lf){lf=l;hue=h21(vec2(path,5.));}}
vec3 bark=A*(.35+.25*sat(.5-q0.x));
c=mix(c,bark,fill(d));
vec3 leaf=mix(B,C,step(.65,hue))*(.65+.4*hue);
c=mix(c,leaf,fill(lf)*.92);
c=mix(c,u_b*1.5,fill(p.y+.88));
return c;}`, pace: 0.5 },
{ id: "leaf-veins", name: "Leaf veins", family: "living",
  mood: ["quiet", "calm"],
  about: "A backlit leaf, sap light travelling along its ribs.",
  use: "Organic food, skincare, farming and natural products.",
  avoid: "Not for metal, motor or machine trades.",
  colours: ["#d8e68f", "#3f7f4a", "#f7f3c0", "#0c140e"],
  names: ["Young tissue", "Old tissue", "Sap light", "Shade"],
  sliders: [["Rib spacing", 0.1, 0.3, 0.18], ["Sap glow", 0, 1.5, 0.8],
    ["Leaf width", 0.35, 0.8, 0.56]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
vec2 q=rot(.5+.04*sin(u_a))*p;
float y=q.y/.95;float x=q.x+.08*y*y;
float wid=S(2)*(1.-y*y)*(1.-.28*y);
float d=abs(x)-wid*(1.+.012*sin(q.y*70.));
if(abs(y)>1.)d=1.;
float stem=sg(q,vec2(-.06,-.93),vec2(-.1,-1.25))-.014;
c=mix(c,B*.8,fill(stem));
if(d>0.02)return c;
vec3 t=mix(B,A,sat(.35+q.y*.4+fb3(q*3.)*.5-abs(x)*.6));
float cell=vn(q*55.)*.6+vn(q*130.)*.4;
t*=.62+.35*cell;
float mid=smoothstep(.016*(1.1-y),0.,abs(x));
float s=S(0),k=(q.y-abs(x)*.85+.02*sin(abs(x)*14.))/s+step(0.,x)*.5;
float rib=abs(k-floor(k+.5))*s;
float w=.008*(1.-abs(x)/wid);
float vein=smoothstep(w+.003,w*.3,rib)*step(.01,abs(x));
float k2=(q.y+abs(x)*1.5)/(s*.34);
float fine=smoothstep(.004,0.,abs(k2-floor(k2+.5))*s*.34)*.35;
float all_=max(max(mid,vein),fine);
t=mix(t,C,all_*.75);
float run=fract(T*2.-(q.y+abs(x))*.6);
t+=C*S(1)*.55*(mid+vein)*exp(-run*run*30.);
t*=1.-.35*smoothstep(-.09,0.,d);
return mix(c,t,fill(d));}` },
{ id: "jelly-bells", name: "Drifting jellyfish", family: "living",
  mood: ["quiet", "calm"],
  about: "Soft bells pulsing upward, long tendrils trailing under them.",
  use: "Aquariums, diving, marine science and calm wellness.",
  avoid: "Not for food businesses or anything brisk.",
  colours: ["#d9ecf0", "#d9967f", "#8fc4c8", "#06121c"],
  names: ["Bell light", "Core", "Tendrils", "Deep water"],
  sliders: [["Bell size", 0.14, 0.36, 0.26], ["Pulse", 0, 1, 0.6],
    ["Tendril length", 0.3, 1.1, 0.75]],
  body: `vec3 jelly(vec2 p,vec2 o,float R,float ph){vec3 c=vec3(0);
float pu=sin(u_a*2.+ph)*S(1);
vec2 q=(p-o)/R;q.x*=1.+pu*.16;q.y*=1.-pu*.14;
float r=length(q);
float bell=max(r-1.,-(q.y+.12+.06*sin(q.x*12.)));
float m=fill(bell*R);
float rim=smoothstep(.55,1.,r);
float rib=pow(.5+.5*cos(atan(q.x,q.y+.3)*22.),6.);
c+=m*A*(.07+.45*rim*rim+.12*rib*rim);
c+=m*B*exp(-dot(q-vec2(0,.35),q-vec2(0,.35))*7.)*.55;
c+=A*ln(bell*R,.0025)*.5;
float below=-(q.y+.1)*R;
if(below>0.){float fade=1.-smoothstep(S(2)*.3,S(2),below);
for(int i=0;i<7;i++){float fi=float(i)-3.;
float x=fi*R*.25*(1.-pu*.16)+.035*sin(below*11.-u_a*2.+fi+ph)
*sat(below*4.);
float w=.0016+.004*step(abs(fi),1.)*(.6+.4*sin(below*40.+fi));
c+=C*ln(p.x-o.x-x,w)*fade*.42;}}
return c;}
vec3 scene(vec2 p){p=stage(p);
vec3 c=u_b+C*.07*sat(p.y+.6)+A*.04*pow(vn(vec2(p.x*4.+p.y,u_a*0.+
sin(u_a))),2.);
vec2 g=p*14.+vec2(0.,-fract(T)*14.),id=floor(vec2(g.x,mod(g.y,14.))),
f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*260.)*.25;
float R=S(0),bob=.07*sin(u_a);
c+=jelly(p,vec2(.06,.3+bob),R,0.);
c+=jelly(p,vec2(-.55,-.12-bob*.7),R*.62,2.1)*.8;
c+=jelly(p,vec2(.62,-.3+bob*.5),R*.45,4.2)*.65;
return c;}` },
{ id: "cell-culture", name: "Dividing cells", family: "living",
  mood: ["calm", "precise"],
  about: "Cells under a lens drawing apart and joining, nuclei inside.",
  use: "Laboratories, clinics, research and life science.",
  avoid: "Never suggest a medical result or a real sample.",
  colours: ["#e8f0e4", "#c98aa0", "#5f9ea0", "#141a20"],
  names: ["Membrane", "Nucleus", "Cytoplasm", "Slide"],
  sliders: [["Cell size", 0.12, 0.26, 0.18], ["Splitting", 0, 1, 0.7],
    ["Lens depth", 0, 1, 0.6]],
  body: `vec3 scene(vec2 p){p=stage(p);
float R=length(p);vec3 c=bgg(p);
float lens=fill(R-.96);
vec3 sl=u_b*1.5+C*.1*(1.-R);
sl+=(vn(p*45.)-.5)*.03;
float f=0.,nuc=0.;
for(int i=0;i<6;i++){float fi=float(i);
vec2 o=vec2(cos(fi*2.4),sin(fi*2.4))*(.16+.11*fi);
o+=.04*vec2(sin(u_a+fi),cos(u_a*1.+fi*1.7));
float an=fi*1.9+.5*sin(u_a+fi);
float sp=(.5+.5*sin(u_a+fi*1.3))*S(1);
vec2 off=vec2(cos(an),sin(an))*S(0)*.72*sp;
float s=S(0)*(1.-.18*sp)*(.8+.3*h21(vec2(fi,4.)));
for(float k=-1.;k<2.;k+=2.){vec2 d=p-o-off*k;
float wob=1.+.05*sin(atan(d.y,d.x)*5.+u_a*k+fi);
float q=dot(d,d)*wob/(s*s);
f+=exp(-q*1.6)*.62;
nuc=max(nuc,1.-smoothstep(.06,.12,q+.04*vn(d*60.)));}}
float body=smoothstep(.28,.36,f);
float mem=exp(-pow((f-.3)*22.,2.));
sl=mix(sl,C*(.28+.3*sat(f-.3))+(vn(p*70.)-.5)*.09,body*.8);
sl+=A*mem*.65;
sl=mix(sl,B*(.75+.45*vn(p*90.)),nuc*.95);
c=mix(c,sl,lens);
c*=1.-S(2)*.7*smoothstep(.62,.96,R)*lens;
c+=A*.2*ln(R-.97,.006)*(.3+.7*sat(dot(normalize(p),vec2(-.6,.8))));
return c;}` },
{ id: "koi-pond", name: "Koi pond", family: "living",
  mood: ["calm", "quiet"],
  about: "Koi circling in clear water, shadows below and rings above.",
  use: "Gardens, villas, landscape design and restaurants.",
  avoid: "Not for seafood sellers: these are pets, not produce.",
  colours: ["#f4ead8", "#e4703c", "#3d8a84", "#08252a"],
  names: ["White scales", "Orange patches", "Water light", "Pond"],
  sliders: [["Fish size", 0.2, 0.44, 0.31], ["Ripples", 0, 1, 0.55],
    ["Water shine", 0, 1, 0.5]],
  body: `float fish(vec2 q,float ph){
float x=q.x,t=sat((.55-x)/1.5);
q.y+=.16*sin(x*3.4-u_a*4.+ph)*t*t;
float w=.19*sqrt(sat(1.-pow((x-.08)/.54,2.)))*(1.-.35*sat(-x));
float body=abs(q.y)-w;if(x>.62||x<-.46)body=max(body,.02);
float tx=sat((-x-.4)/.4);
float tail=max(abs(q.y)-.02-.2*tx,abs(x+.6)-.22+.08*(1.-abs(q.y)*5.));
float fin=length((q-vec2(.18,.2*sign(q.y)))*vec2(1.,2.1))-.13;
fin=max(fin,-q.y*sign(q.y)+.12);
return min(body,min(tail,fin+.0));}
vec3 scene(vec2 p){p=stage(p);
vec2 w=p+S(1)*.012*vec2(sin(p.y*19.+u_a*2.),cos(p.x*17.+u_a));
vec3 c=u_b*(1.15-.25*length(p));
float cau=pow(1.-abs(vn(w*5.+lp(.7))-vn(w*5.-lp(.7)+3.))*1.7,7.);
c+=B*0.+C*max(cau,0.)*.16*S(2);
for(int i=0;i<4;i++){float f=float(i);
float dir=i==2?-1.:1.;
float a=u_a*dir+f*1.9;
float Rr=.34+.13*f;
vec2 o=vec2(cos(a)*Rr*1.15,sin(a)*Rr*.75);
vec2 tg=normalize(vec2(-sin(a)*1.15,cos(a)*.75))*dir;
float s=S(0)*(1.-.07*f);
mat2 m=mat2(tg.x,-tg.y,tg.y,tg.x);
vec2 q=m*(w-o)/s;vec2 qs=m*(w-o-vec2(.07,-.09))/s;
c*=1.-.45*(1.-smoothstep(-.05,.1,fish(qs,f)));
float d=fish(q,f);
float pat=vn(q*4.+f*7.);
vec3 col=mix(A,B,smoothstep(.45,.52,pat));
if(i==3)col=B*(.8+.3*pat);
col*=.62+.5*sat(1.-abs(q.y)*5.);
col*=1.-.12*step(.6,fract(q.x*11.+abs(q.y)*8.))*step(abs(q.x),.35);
float eye=length(vec2(q.x-.45,abs(q.y)-.085))-.026;
col=mix(col,u_b*.4,fill(eye*s));
c=mix(c,col,fill(d*s)*(q.x<-.45?.75:1.));}
for(int i=0;i<3;i++){float f=float(i);
float t=fract(T+f*.33);
float d=length(p-(h22(vec2(f,8.))-.5)*1.3);
c+=C*S(1)*.5*ln(d-t*.55,.0025)*(1.-t)*smoothstep(0.,.1,t);}
return c;}`, pace: 0.4 },
{ id: "wing-scales", name: "Wing scales", family: "living",
  mood: ["bold", "editorial"],
  about: "Overlapping scales whose colour shifts as light sweeps them.",
  use: "Beauty, fashion, cosmetics and art-led brands.",
  avoid: "Not for plain, practical trades.",
  colours: ["#e9b56a", "#2e7f87", "#a54d62", "#130f17"],
  names: ["Gold scales", "Teal scales", "Plum scales", "Membrane"],
  sliders: [["Scale size", 0.06, 0.2, 0.11], ["Sheen", 0, 1.5, 0.8],
    ["Banding", 0.5, 3, 1.4]],
  body: `vec3 scene(vec2 p){vec2 s=vec2(S(0),S(0)*.62);
vec3 c=u_b;
vec2 g=p/s;float row0=floor(g.y);
for(int k=-1;k<=2;k++){float row=row0+float(k);
float x=g.x+mod(row,2.)*.5,id=floor(x);
vec2 q=vec2((x-id-.5)*s.x,p.y-row*s.y);
float d=max(length(q*vec2(1.,.72)-vec2(0.,-.0))-s.x*.56,q.y-s.y*.7);
vec2 at=vec2((id+.5-mod(row,2.)*.5)*s.x,row*s.y);
float band=fb3(at*S(2)+vec2(3.,S(10)*.1))*2.2+length(at-vec2(.2,0))*
S(2)*.5;
float t=fract(band);
vec3 col=t<.4?B:t<.55?A:t<.85?C:B*.6;
float sweep=.5+.5*sin(dot(at,vec2(2.6,1.7))-u_a*1.);
float grow=sat(.5+q.y/s.y*.6);
col*=.45+.55*grow+.1*h21(vec2(id,row));
col+=mix(A,B,sweep)*pow(sweep,6.)*S(1)*.45*grow;
col*=.9+.14*step(.5,fract(q.x/s.x*7.));
c*=1.-.35*(1.-smoothstep(0.,s.x*.18,d));
c=mix(c,col,fill(d));}
return c;}`, calm: 0.9 },
{ id: "night-meadow", name: "Firefly meadow", family: "living",
  mood: ["quiet", "playful"],
  about: "Tall grass in layers against dusk, fireflies drifting through.",
  use: "Camps, retreats, outdoor dining and storytelling.",
  avoid: "The UAE has few meadows: avoid for place-based pages.",
  colours: ["#f4e27a", "#3d6b62", "#c9806a", "#0b1420"],
  names: ["Firefly", "Far grass", "Afterglow", "Night"],
  sliders: [["Grass height", 0.3, 0.9, 0.58], ["Firefly share", 0.1, 1, 0.55],
    ["Sway", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){
vec3 c=mix(C*.55,u_b,sat((p.y+.75)*.85));
vec2 g=p*19.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*230.)*step(.95,h21(id+9.))*.5*sat(p.y+.2);
for(int l=0;l<3;l++){float fl_=float(l);
float w=.05+fl_*.016,base=-.72-fl_*.16;
float cell=floor(p.x/w);float m=1.;
for(int k=-3;k<=3;k++){float i=cell+float(k);
float h=h21(vec2(i,fl_));
float x=(i+h)*w;float ht=S(0)*(.45+.75*h21(vec2(i,fl_+5.)))
*(1.-fl_*.12);
float y=(p.y-base)/ht;
if(y>1.)continue;
float bend=((h-.5)*.5+S(2)*.16*sin(u_a+x*2.5+fl_))*y*y*ht;
float d=abs(p.x-x-bend)-(.0085-.002*fl_)*(1.-y*.9);
m=min(m,d);}
m=min(m,p.y-base-.03*vn(vec2(p.x*9.,fl_)));
vec3 col=mix(B*.55,u_b*.55,fl_/2.);
c=mix(c,col,fill(m));
for(int k=0;k<14;k++){float n=float(k)+fl_*20.;
if(h21(vec2(n,3.))>S(1))continue;
vec2 h=h22(vec2(n,1.));
vec2 o=vec2((h.x-.5)*asp()*2.1,base+.1+h.y*.75);
o+=.09*vec2(sin(u_a+n),sin(u_a*2.+n*1.7)*.6);
float bl=smoothstep(.1,.9,.5+.5*sin(u_a*2.+n*2.3));
float d=length(p-o);
c+=A*bl*(fill(d-.006+fl_*.001)+.3*exp(-d*34.));}}
return c;}` },
{ id: "print-whorl", name: "Whorl lines", family: "living",
  mood: ["editorial", "precise"],
  about: "Fingerprint-like ridges pressed in relief, a light passing.",
  use: "Identity, craft, hand-made goods and personal services.",
  avoid: "Never suggest scanning, identity checks or security claims.",
  colours: ["#e8c9a4", "#8c5a4a", "#fff0da", "#1a1214"],
  names: ["Ridge", "Furrow", "Light", "Paper"],
  sliders: [["Ridge count", 14, 44, 27], ["Whorl twist", 0, 2, 0.9],
    ["Relief", 0.3, 1.6, 1]],
  body: `float ht(vec2 p){vec2 q=p*vec2(1.,.78);
float r=length(q),a=atan(q.y,q.x);
float w=fb3(p*2.3+vec2(S(10),S(11)))-.5;
float core=S(1)*exp(-r*r*5.)*sin(a+r*7.);
return sin((r+core*.14+w*.22)*S(0)*TAU*.5+a*1.-u_a);}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float ed=length(p*vec2(1.18,.86))-.86+.06*(vn(p*5.)-.5);
float e=.005,h=ht(p);
vec3 n=normalize(vec3((h-ht(p+vec2(e,0)))*S(2),
(h-ht(p+vec2(0,e)))*S(2),.22));
vec3 l=normalize(vec3(cos(u_a)*.8,.6,.6));
float d=sat(dot(n,l));
float gap=step(.86,vn(p*14.))*step(.6,vn(p*5.+7.));
float ridge=smoothstep(-.25,.45,h)*(1.-gap);
vec3 col=mix(B*.35,A,ridge)*(.35+.75*d);
col+=C*pow(d,12.)*.2*ridge;
return mix(c,col,1.-smoothstep(-.12,.03,ed));}`, calm: 0.8 },
{ id: "comb-fill", name: "Honeycomb filling", family: "living",
  mood: ["playful", "calm"],
  about: "Wax cells slowly filling with honey that catches the light.",
  use: "Honey, dates, bakeries, sweets and food makers.",
  avoid: "Not for businesses outside food and nature.",
  colours: ["#f6c453", "#b86f16", "#fff1bd", "#2a1704"],
  names: ["Wax", "Honey", "Glint", "Comb shade"],
  sliders: [["Cell size", 0.12, 0.34, 0.21], ["Wall width", 0.03, 0.16, 0.08],
    ["Gloss", 0, 1.5, 0.8]],
  body: `float hex(vec2 q){q=abs(q);return max(q.x,dot(q,vec2(.5,.866)));}
vec3 scene(vec2 p){vec2 q=p/S(0),r=vec2(1.,1.732),h=r*.5;
vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;
vec2 g=dot(a,a)<dot(b,b)?a:b,id=q-g;
float d=hex(g);
float k=h21(floor(id*2.+.5));
float lev=sat(.55+.65*sin(u_a-id.x*.45-id.y*.3+k*1.5));
float in1=.5-S(1);
vec3 c=A*(.5+.3*sat(.5-g.x+g.y))*(.8+.2*vn(p*40.));
c+=C*.25*smoothstep(.05,0.,abs(d-in1-.02));
if(d<in1){float depth=1.-d/in1;
vec3 empty=mix(u_b*1.6,u_b*.6,sat(depth*1.4+g.y));
empty+=A*.14*smoothstep(.25,0.,depth);
float surf=g.y-(lev-.5)*1.1-.02*sin(g.x*11.+u_a*2.+k*9.);
vec3 honey=mix(B*.7,A*.95,sat(depth*.9+.1*g.x));
honey+=C*S(2)*.55*exp(-dot(g-vec2(-.14,.14),g-vec2(-.14,.14))*90.);
honey+=C*S(2)*.3*smoothstep(.03,0.,abs(surf+.02));
c=surf<0.?honey:empty;
c*=.75+.25*smoothstep(0.,.08,in1-d);}
return c;}`, calm: 0.9 },
{ id: "flock-dusk", name: "Evening flock", family: "living",
  mood: ["calm", "bold"],
  about: "A flock wheeling across a layered evening sky, wings beating.",
  use: "Travel, relocation, community and moving-forward stories.",
  avoid: "Not for dense product pages.",
  colours: ["#f7b076", "#8d5576", "#ffe1ae", "#171428"],
  names: ["Low sky", "Mid sky", "Sun", "Birds and night"],
  sliders: [["Flock spread", 0.3, 1.2, 0.7], ["Bird size", 0.012, 0.045, 0.027],
    ["Wheel", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){float s=side();
vec3 c=mix(A,B,sat((p.y+.8)*.75));c=mix(c,u_b,sat((p.y-.1)*.95));
vec2 sun=vec2(s*asp()*.4,-.42);
c+=C*(fill(length(p-sun)-.2)*.55+exp(-length(p-sun)*3.)*.3);
float cl=fl(p*vec2(1.2,5.),vec2(.7,0.));
c=mix(c,mix(B,A,.6),smoothstep(.5,.8,cl)*.45*exp(-pow((p.y+.15)*2.,2.)));
vec2 ctr=vec2(s*asp()*.22,.12)+S(2)*vec2(.3*sin(u_a),.14*sin(u_a*2.));
for(int i=0;i<44;i++){float f=float(i);vec2 h=h22(vec2(f,2.));
float a=h.x*TAU+u_a*(h.y<.5?1.:-1.)*.0+.5*sin(u_a+f);
float rr=sqrt(h.y)*S(0);
vec2 o=ctr+vec2(cos(a)*rr*1.3,sin(a)*rr*.55)
+.05*vec2(sin(u_a*2.+f),cos(u_a*3.+f*2.));
float z=.55+.75*h21(vec2(f,9.));
float sz=S(1)*z;
vec2 q=(p-o)/sz;if(abs(q.x)>1.2||abs(q.y)>1.2)continue;
float flap=sin(u_a*9.+f*2.1);
q.y-=abs(q.x)*flap*.55-q.x*q.x*.35;
float d=abs(q.y)-.17*(1.-abs(q.x));
d=max(d,abs(q.x)-1.);
d=min(d,length(q*vec2(1.6,1.))-.22);
c=mix(c,u_b*.55,fill(d*sz)*(.55+.45*z));}
float h=-.83+.06*vn(vec2(p.x*2.4,3.))+.03*vn(vec2(p.x*9.,1.));
return mix(c,u_b*.5,fill(p.y-h));}`, pace: 0.5 }
];
