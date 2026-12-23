// Glass, part one: what a pane, a drop or a solid does to what is
// behind it.
import { own, type OwnLook } from "./kit";

export const GLASS_1: OwnLook[] = [
own({ id: "block-wall", family: "glass", name: "Glass block wall",
  about: "A wall of glass bricks bending slow colour behind it.",
  use: "Clinics, spas, showrooms: privacy with daylight.",
  avoid: "Behind long text without a solid panel over it.",
  col: "#122026 #9fd8d2 #f0a66b #eef6f4",
  names: "Mortar,Cool glow,Warm glow,Glint",
  dials: "Brick count:2:7:4|Bulge:0:1:0.6|Colour drift:0:1:0.6",
  mood: "calm editorial", body: `vec3 behind(vec2 q){
vec3 c=mix(BG*2.,A*.55,sat(q.y*.5+.5));
for(int i=0;i<3;i++){float f=float(i);
vec2 o=vec2(sin(T+f*2.1)*S(2)*.8+(f-1.)*.6,cos(T+f*1.7)*.3*S(2));
c=mix(c,i==1?B:A,exp(-dot(q-o,q-o)*3.));}
return c;}
vec3 look(vec2 p){
vec2 g=p*S(0)*.5;vec2 i=floor(g),f=fract(g)-.5;
vec2 b=f*(1.+dot(f,f)*S(1)*4.);
vec2 rip=vec2(vn(f*4.+i*7.),vn(f*4.+i*3.))-.5;
vec2 q=(i+.5+b*(-S(1)*1.3+.4)+rip*.35)/(S(0)*.5);
vec3 c=behind(q);
float d=box(f,vec2(.46),.08);
float edge=sat(1.+d*9.);
c*=1.-edge*.45;
c+=C*pow(sat(1.-abs(d+.07)*14.),3.)*sat(f.y-f.x+.4)*.6;
c+=C*soft(box(f-vec2(-.2,.22),vec2(.12,.02),.02),.05)*.25;
return mix(c,BG,ink(-d));}` }),
own({ id: "frost-shapes", family: "glass", name: "Frosted pane",
  about: "Solid shapes moving behind frosted glass, one edge clear.",
  use: "Teasers, coming soon, private or members-only services.",
  avoid: "When the thing behind must be read clearly.",
  col: "#e7e4de #2f4b6e #d9734a #ffffff",
  names: "Pane,Shape one,Shape two,Edge light",
  dials: "Frost:0:1:0.6|Shape size:0.5:1.4:1|Travel:0:1:0.6",
  mood: "quiet editorial", body: `vec3 look(vec2 p){
float m=S(2);
float cut=p.x-.45-.2*sin(T)+p.y*.35;
float blur=mix(.004,.05+S(0)*.3,soft(cut,.008));
vec2 gr=(vec2(vn(p*55.),vn(p*55.+9.))-.5)*S(0)*.09*ink(cut);
vec2 q=p+gr;vec3 c=BG*(.93+.07*q.y);
vec2 a=vec2(-.45+.35*sin(T)*m,.1+.15*cos(T)*m);
c=mix(c,A,soft(length(q-a)-.45*S(1),blur));
vec2 b=rot(T*1.+.5)*(q-vec2(.45-.25*sin(T)*m,-.2));
c=mix(c,B,soft(box(b,vec2(.3*S(1)),.04),blur));
vec2 d=q-vec2(.1,.45+.2*sin(T*2.)*m);
c=mix(c,mix(A,B,.5),soft(abs(length(d)-.22*S(1))-.07,blur));
c=mix(c,BG,ink(cut)*.28);
c+=(hs(floor(p*160.))-.5)*.07*ink(cut);
return c+C*exp(-abs(cut)*90.)*.8;}` }),
own({ id: "rain-pane", family: "glass", name: "Rain on glass",
  about: "Drops on a window, each holding a tiny upturned city.",
  use: "Indoor services, cafes, cosy offers, car care.",
  avoid: "Outdoor, summer or desert campaigns.",
  col: "#0c141d #e9a15a #6fa3c8 #f4f8fb",
  names: "Night,Warm lights,Cool lights,Glint",
  dials: "Drop count:3:11:6|Running drops:0:1:0.6|Mist:0:1:0.6",
  mood: "calm quiet", body: `vec3 city(vec2 q,float blur){
vec3 c=mix(A*.2,BG,sat(q.y*.8+.5));
for(int i=0;i<18;i++){float f=float(i);vec2 h=h2(vec2(f,8.));
vec2 o=vec2(h.x*3.6-1.8,h.y*1.1-.7);
float d=length(q-o)-.05-.06*hs(vec2(f,2.));
c+=(mod(f,3.)<2.?A:B)*soft(d,blur)*.55;}
return c;}
vec3 look(vec2 p){
vec3 c=mix(city(p,.14),B*.45,S(2)*.2);
for(int k=0;k<2;k++){float n=S(0)*(1.+float(k)*1.1);
vec2 g=p*n;if(k==0)g.y+=LP*n*2.*floor(1.+S(1)*.9);
vec2 i=floor(g),f=fract(g)-.5;
if(k==0)i.y=mod(i.y,n*2.);
vec2 h=h2(i+float(k)*17.);
if(hs(i+4.)<(k==0?1.-S(1)*.45:.35))continue;
vec2 d=f-(h-.5)*.5;d.y*=d.y>0.?1.:1.25;
float r=(.17+.2*h.y)*(k==0?1.:.85);
float m=soft(length(d)-r,.02);
vec3 lens=city(p-d/n*5.,.03)*1.45;
lens*=.75+.8*sat(.5-d.y/r*.6);
lens+=A*sat(-d.y/r)*.18;
lens+=C*soft(length(d-vec2(-r*.35,r*.4))-r*.13,.02);
c=mix(c,lens,m);
c*=1.-soft(abs(length(d-vec2(0,-.03))-r)-.015,.03)*.35;
if(k==0){float tr=soft(abs(f.x-(h.x-.5)*.5)-r*.45,.08)
*step((h.y-.5)*.5,f.y);c=mix(c,city(p,.05),tr*.5*S(1));}}
return c;}` }),
own({ id: "crystal-facet", family: "glass", name: "Cut crystal",
  about: "Facets of cut crystal flashing as a light circles them.",
  use: "Jewellery, perfume, awards and anniversary pages.",
  avoid: "Plain service businesses; it says luxury.",
  col: "#06070a #dfe9f2 #7fa7c9 #f3cf9c",
  names: "Depth,Crystal,Cold fire,Warm fire",
  dials: "Facet count:2:8:4|Fire:0:1:0.6|Stone size:0.6:1.4:1",
  mood: "bold precise", body: `vec3 look(vec2 p){
vec2 q=p/S(2);float r=length(q),a=atan(q.y,q.x);
float n=floor(S(0))*2.+4.;float k=TAU/n;
float outer=r*cos(mod(a,k)-k*.5);
float ring=outer<.28?0.:(outer<.55?1.:2.);
float off=ring==1.?.5:0.;
float cell=floor(a/k+off);
float tri=ring>0.?step(.5,fract(a/k+off+(outer-.55)*1.6*
(fract(a/k+off)<.5?1.:-1.))):0.;
vec2 id=vec2(mod(cell,n)+tri*40.,ring);
float h=hs(id);float fa=(cell-off+.5)*k+(h-.5)*1.2;
vec2 nrm=vec2(cos(fa),sin(fa))*(ring*.35+.1);
vec2 light=vec2(cos(T),sin(T));
float dif=dot(nrm,light)*.8+.45+h*.25;
float spark=pow(sat(dot(normalize(nrm),vec2(cos(T*2.+h*TAU),
sin(T*2.+h*TAU)))),12.);
vec3 fire=mix(B,C,step(.5,fract(h*7.)));
vec3 st=mix(BG*3.,A,sat(dif*dif))+fire*spark*S(1);
st=mix(st,fire,S(1)*.3*step(.7,h));
st*=.85+.3*fract(h*13.+dot(q,nrm)*1.6);
float edge=min(abs(outer-.28),abs(outer-.55));
st+=A*ink(edge-.003)*.45;
float fw=abs(fract(a/k+off+.5)-.5)*k*r;
st+=A*ink(fw-.003)*.3*step(.28,outer);
vec3 bg=BG+B*exp(-r*2.)*.25;
float gl=exp(-abs(q.y)*60.)*exp(-abs(q.x)*2.)
+exp(-abs(q.x)*60.)*exp(-abs(q.y)*2.);
vec3 c=mix(bg,st,ink(outer-.85));
return c+A*gl*.18*(.6+.4*sin(T*2.));}` }),
own({ id: "soap-film", family: "glass", name: "Soap bubbles",
  about: "Thin-film bubbles drifting on a pale studio ground.",
  use: "Cleaning, laundry, childcare and playful launches.",
  avoid: "Serious or legal matters.",
  col: "#dfe6ea #1c2a3a #c98a9e #ffffff",
  names: "Studio,Rim shade,Film tint,Glint",
  dials: "Bubble count:3:10:7|Bubble size:0.5:1.5:1|Drift:0:1:0.6",
  mood: "playful calm", body: `vec3 look(vec2 p){
vec3 c=BG*(.9+.12*p.y)+C*exp(-dot(p,p))*.08;
for(int i=0;i<10;i++){float f=float(i);if(f>=floor(S(0)))break;
vec2 h=h2(vec2(f,5.));float r=(.1+.26*h.x*h.x)*S(1);
vec2 o=vec2((fract(f*.618+.2)-.5)*2.8,(fract(f*.381+.5)-.5)*1.5);
o+=vec2(sin(T+f*2.),cos(T+f*3.))*.16*S(2);
vec2 q=p-o;q*=1.+.02*sin(T*3.+atan(q.y,q.x)*2.+f);
float d=length(q)/r;if(d>1.05)continue;
float z=sqrt(sat(1.-d*d));float fr=pow(1.-z,1.6);
float swirl=fbm(q/r*1.8+f+lp(.4));
vec3 film=.55+.45*cos(TAU*(swirl*1.6+z*.6+vec3(0.,.33,.67)));
film=mix(film,C,.25);
vec3 b=mix(c,film,sat(fr*.95+.08));
b=mix(b,A,pow(d,14.)*.35);
b+=C*soft(length(q-vec2(-r*.4,r*.45))-r*.09,r*.08)
+C*soft(length(q-vec2(r*.45,-r*.4))-r*.04,r*.06)*.6;
c=mix(c,b,ink((d-1.)*r));}
return c;}` }),
own({ id: "lens-stack", family: "glass", name: "Lens elements",
  about: "A row of camera lens elements turning on one axis.",
  use: "Photography, film, optics and inspection services.",
  avoid: "Brands with nothing to do with seeing or capture.",
  col: "#08090d #aebfd3 #7b5ea8 #5fae92",
  names: "Barrel,Glass edge,Coating one,Coating two",
  dials: "Element count:3:8:6|Turn:0:1:0.55|Spread:0.2:0.7:0.42",
  mood: "precise bold", body: `vec3 look(vec2 p){
vec3 c=BG+B*exp(-dot(p,p)*2.)*.08;
float turn=.45+S(1)*.45*sin(T);
float n=floor(S(0));
for(int i=0;i<8;i++){float f=float(i);if(f>=n)break;
float t=f/(n-1.)-.5;
vec2 q=p-vec2(t*S(2)*3.6*turn,t*.12*sin(T));
float R=.55+.18*sin(f*2.4);
float ex=1./max(sin(turn*1.1)*.0+cos(turn*1.25),.12);
vec2 e=vec2(q.x*ex,q.y);float d=length(e)-R;
float in1=ink(d/ex);
vec3 coat=mix(B,C,.5+.5*sin(f*1.9+length(e)*5.+T));
c=mix(c,c*.82+coat*.12+coat*pow(sat(length(e)/R),4.)*.3,in1);
float hi=pow(sat(dot(normalize(e+.001),normalize(vec2(-.5,.8)))),6.);
c+=A*exp(-abs(d)*90.)*(.25+hi*.8);
c+=coat*exp(-abs(d+.06)*40.)*.2*in1;
vec2 sp=e-vec2(-R*.3,R*.35);
c+=A*in1*exp(-dot(sp,sp*vec2(1.,3.))*120.)*.45;}
return c;}` }),
own({ id: "marbles", family: "glass", name: "Glass marbles",
  about: "Glass marbles casting bright caustic spots on linen.",
  use: "Toys, gifts, design studios, colourful product ranges.",
  avoid: "Sober or medical pages.",
  col: "#d9d0c2 #1f6f78 #c4492f #e8a828",
  names: "Linen,Teal glass,Red glass,Amber glass",
  dials: "Marble size:0.6:1.4:1|Roll:0:1:0.5|Caustic light:0:1:0.7",
  mood: "playful bold", body: `vec3 look(vec2 p){
vec3 c=BG*(.95+.08*fbm(p*vec2(70.,8.))+.05*fbm(p*vec2(8.,70.)));
c*=1.02-.12*length(p-vec2(-.6,.6))*.5;
vec3 l=normalize(vec3(-.5,.6,.65));
for(int i=0;i<7;i++){float f=float(i);
float r=(.13+.08*hs(vec2(f,1.)))*S(0);
vec2 o=vec2((fract(f*.618+.05)-.5)*2.6,(fract(f*.445+.3)-.5)*1.5);
float roll=sin(T+f*1.3)*S(1)*.2;o.x+=roll;
vec3 col=mod(f,3.)<1.?A:(mod(f,3.)<2.?B:C);
vec2 sh=p-o-vec2(r*.75,-r*.8);
c*=1.-soft(length(sh*vec2(.9,1.15))-r,r*.6)*.3;
c=mix(c,c+col*.5+.18,soft(length(sh-vec2(r*.25,-r*.25))-r*.3,r*.3)
*S(2));
vec2 q=p-o;float d=length(q)-r;if(d>.01)continue;
float z=sqrt(max(r*r-dot(q,q),0.))/r;vec3 nn=vec3(q/r,z);
vec2 w=rot(-roll/r)*(q/r*(1.6-z));
float rib=smoothstep(.0,.35,sin(w.x*3.+sin(w.y*4.+f)*1.6));
vec3 g=mix(col*.45,col*1.15+.1,sat(-q.y/r*.5+.55));
g=mix(g,mix(BG,vec3(1),.5),rib*(1.-sat(length(w)*1.1))*.75);
g+=col*sat(dot(nn.xy,-l.xy))*.55;
g+=vec3(pow(max(dot(nn,normalize(l+vec3(0,0,1))),0.),90.));
g+=pow(1.-z,4.)*.3;
c=mix(c,g,ink(d));}
return c;}` }),
own({ id: "slat-prisms", family: "glass", name: "Prism louvres",
  about: "Tall glass prisms turning one after another in a wave.",
  use: "Corporate openings, finance, towers and architecture.",
  avoid: "Small cards where the bars become stripes.",
  col: "#0b1020 #cfe0ee #3f7fb5 #e3a35f",
  names: "Shadow,Lit face,Sky tint,Sun tint",
  dials: "Prism count:4:16:9|Wave:0:1:0.6|Gloss:0:1:0.6",
  mood: "precise editorial", body: `vec3 look(vec2 p){
float n=floor(S(0));float x=p.x*n/3.+.5;float i=floor(x);
float f=fract(x);
float th=T+i*S(1)*.7;
float e=.5+.38*sin(th);
float left=step(f,e);
float u=left>.5?f/e:(f-e)/(1.-e);
float face=left>.5?sin(th*1.+.9)*.5+.5:.5-sin(th+.9)*.5;
vec3 sky=mix(B,C,sat(.5-p.y*.6+(u-.5)*.7+sin(i*.9)*.2));
vec3 c=mix(BG,sky,face*.85+.1);
c+=A*pow(sat(1.-abs(u-.3-face*.4)*3.),3.)*S(2)*face*.6;
c+=A*ink(abs(f-e)*3./n-.003)*.8;
c*=1.-exp(-min(f,1.-f)*22.)*.55;
float cap=soft(abs(p.y)-.86,.006);
c*=.82+.25*sat(1.-abs(p.y));
return mix(mix(BG,B,.15),c,cap);}` }),
own({ id: "liquid-torus", family: "glass", name: "Glass ring",
  about: "A thick glass ring rotating in front of soft light bars.",
  use: "Software, cloud and design product openings.",
  avoid: "Food or craft brands.",
  col: "#0d0f16 #f2ede4 #5c7cfa #ff8a5c",
  names: "Studio,Softbox,Cool light,Warm light",
  dials: "Thickness:0.1:0.35:0.22|Spin:0:1:0.6|Refraction:0:1:0.6",
  mood: "precise bold", stillAt: 1, body: `vec3 env(vec2 q){
vec3 c=BG+B*exp(-dot(q-vec2(-.8,.4),q-vec2(-.8,.4))*2.)*.5
+C*exp(-dot(q-vec2(.8,-.4),q-vec2(.8,-.4))*2.)*.45;
float bar=soft(abs(q.y-.45)-.07,.03)+soft(abs(q.x+.95)-.05,.03);
return c+A*bar*.55*soft(abs(q.x)-1.5,.3);}
float map(vec3 q){q.yz=rot(.7+S(1)*.5*sin(T))*q.yz;
q.xz=rot(S(1)*.8*cos(T))*q.xz;
vec2 t=vec2(length(q.xy)-.66,q.z);return length(t)-S(0);}
vec3 look(vec2 p){
vec3 ro=vec3(0,0,3.),rd=normalize(vec3(p*.95,-2.6));
float t=1.6;bool hit=false;vec3 q;
for(int i=0;i<48;i++){q=ro+rd*t;float d=map(q);
if(d<.002){hit=true;break;}t+=d;if(t>4.6)break;}
vec3 c=env(p);if(!hit)return c;
vec2 e=vec2(.003,0);
vec3 n=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),
map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));
float fr=pow(1.-max(dot(n,-rd),0.),3.);
vec2 b=p-n.xy*S(2)*.55;
vec3 g=vec3(env(b-n.xy*.03).r,env(b).g,env(b+n.xy*.03).b)*.9;
g+=env(reflect(rd,n).xy*1.3)*(.25+fr);
vec3 l=normalize(vec3(-.5,.7,.6));
g+=A*pow(max(dot(reflect(rd,n),l),0.),40.);
return g+mix(B,C,sat(n.x*.5+.5))*fr*.55+A*.03;}` }),
own({ id: "hex-pane", family: "glass", name: "Honey panes",
  about: "Bevelled hexagon panes tipping and catching the light.",
  use: "Sweets, honey and dates, organic goods, packaging.",
  avoid: "Where six-sided grids already mean something else.",
  col: "#2a1605 #f6b53c #b8651b #fff1c9",
  names: "Lead,Honey,Amber,Glint",
  dials: "Pane size:0.14:0.5:0.26|Tip:0:1:0.6|Light:0:1:0.6",
  mood: "calm playful", body: `vec3 look(vec2 p){
vec2 r=vec2(1.,1.732),h=r*.5;vec2 q=p/S(0);
vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;
vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 id=q-g;
vec2 ag=abs(g);float d=max(ag.x,dot(ag,vec2(.5,.866)))-.5;
float k=hs(floor(id*3.+.5));
float tip=sin(T+id.x*.7+id.y*.4)*S(1);
vec3 n=normalize(vec3(tip*.6,cos(T+id.y)*S(1)*.3,1.));
float bev=sat((d+.11)/.09);
n=normalize(n+vec3(normalize(g+.001)*bev*1.2,0));
vec3 l=normalize(vec3(-.5,.6,.55));
float dif=max(dot(n,l),0.);
float spec=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),30.);
float depth=fbm(q*1.3+n.xy*1.5+lp(.3));
vec3 c=mix(B,A,sat(depth*1.7-.35+k*.35));
c*=.45+.75*dif*(.5+S(2));c+=C*spec*.8*S(2);
c+=A*pow(sat(depth),3.)*.4;
return mix(c,BG,ink(-(d+.025)*S(0)));}` }),
own({ id: "shelf-glow", family: "glass", name: "Lit shelves",
  about: "Edge-lit glass shelves with bottles seen in silhouette.",
  use: "Perfume, cosmetics, pharmacy and boutique retail.",
  avoid: "Services with nothing on a shelf.",
  col: "#0a0b10 #9fe0d0 #c98d5e #f5f7f6",
  names: "Room,Shelf edge,Liquid,Glint",
  dials: "Bottles:3:9:6|Glow:0:1:0.6|Light travel:0:1:0.6",
  mood: "quiet precise", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.5*sat(1.-length(p)*.6));
float n=floor(S(0));
for(int s=0;s<2;s++){float y=s==0?.02:-.72;
float x=p.x*n/2.8+float(s)*.5;float i=floor(x);
float f=(fract(x)-.5)*2.8/n;
float h=hs(vec2(i,float(s)));
float w=min(.09+.09*h,1.1/n*.9),ht=.18+.24*fract(h*7.);
vec2 q=vec2(f,p.y-y-ht);
float body=box(q,vec2(w,ht),h>.5?w*.9:.02);
float neck=box(q-vec2(0,ht+.05),vec2(w*.28,.06),.01);
float cap=box(q-vec2(0,ht+.13),vec2(w*.42,.035),.012);
float d=min(body,neck);
float sweep=exp(-pow((p.x-sin(T)*1.7*S(2))*2.5,2.));
float level=step(q.y,ht*(.3+.5*fract(h*3.))+.004*sin(q.x*40.+T*2.));
float edge=exp(-abs(d)*110.);
vec3 liq=B*(.25+.6*exp(-(q.y+ht)*6.))*level*(.7+sweep*.5);
c=mix(c,c*.6+liq+A*.05,ink(d));
c+=A*edge*(.12+.3*sweep+.25*exp(-(q.y+ht)*9.));
c+=C*ink(d)*soft(abs(q.x+w*.55)-.006,.006)*(.2+sweep*.5);
c=mix(c,B*(.35+.4*sat(1.-abs(q.x/w+.4)*2.)),ink(cap));
float dy=p.y-y;
c+=A*exp(-abs(dy)*160.)*(.55+.35*sweep);
c+=A*S(1)*.22*exp(-abs(dy)*9.)*(dy>0.?1.:.45);}
return c;}` }),
own({ id: "ice-cubes", family: "glass", name: "Ice and cold",
  about: "Tumbled ice cubes lit from below on a deep cold ground.",
  use: "Juice bars, beverages, seafood and cooling services.",
  avoid: "Warm comfort brands.",
  col: "#06141f #bfeaf2 #2f8fb0 #ffffff",
  names: "Deep,Ice,Under light,Glint",
  dials: "Cube size:0.6:1.4:1|Bob:0:1:0.5|Clouding:0:1:0.5",
  mood: "bold playful", body: `vec3 look(vec2 p){
vec3 c=mix(BG,B*.7,exp(-length(p-vec2(0,-1.))*1.2));
for(int i=0;i<9;i++){float f=float(i);vec2 h=h2(vec2(f,12.));
float r=(.2+.14*h.x)*S(0);
vec2 o=vec2((fract(f*.618+.1)-.5)*2.6,(fract(f*.29+.2)-.5)*1.4);
o.y+=sin(T+f*2.)*.07*S(1);
vec2 q=rot(h.y*3.+sin(T+f)*.25*S(1))*(p-o);
float d=box(q,vec2(r),r*.34);
if(d>.05){continue;}
vec2 wob=(vec2(vn(q*9.+f),vn(q*9.+f+4.))-.5);
float inner=box(q-vec2(r*.16,r*.2)+wob*.06,vec2(r*.58),r*.2);
float m=ink(d);
vec3 ice=mix(c,B,.35)+A*sat(1.+d/r*1.6)*.3;
ice=mix(ice,mix(B,A,.45+wob.x),ink(inner)*.4);
ice+=A*pow(fbm(q*7.+f),3.)*S(2)*1.4;
ice+=C*soft(abs(d+r*.1)-.008,.012)*sat((q.y-q.x)/r)*.7;
ice+=A*soft(abs(inner)-.004,.01)*.3;
ice+=B*sat(-q.y/r)*.35;
c=mix(c,ice,m);c+=A*exp(-abs(d)*80.)*.25;}
return c;}` }),
];
