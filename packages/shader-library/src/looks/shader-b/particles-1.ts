// Particles, part one: many small things with one way of moving.
import { own, type OwnLook } from "./kit";

export const PARTICLES_1: OwnLook[] = [
own({ id: "point-globe", family: "particles", name: "Point globe",
  about: "A turning globe of points with arcs passing between places.",
  use: "Freight, trading, travel and multi-branch companies.",
  avoid: "A single local shop; it claims a wide reach.",
  col: "#060b18 #9fc4ff #f2a65a", names: "Space,Points,Arcs",
  dials: "Point count:200:520:380|Globe size:0.5:1.1:0.82|Tilt:0:1:0.4",
  mood: "precise bold", body: `vec3 look(vec2 p){
float R=S(1);vec3 c=BG+A*exp(-abs(length(p)-R)*9.)*.1;
float n=floor(S(0));
mat2 spin=rot(T),tl=rot(S(2)*.8);
for(int i=0;i<520;i++){float f=float(i);if(f>=n)break;
float y=1.-(f+.5)/n*2.;float r=sqrt(1.-y*y);float a=f*2.39996;
vec3 v=vec3(cos(a)*r,y,sin(a)*r);
v.xz=spin*v.xz;v.yz=tl*v.yz;
vec2 d=p-v.xy*R;float d2=dot(d,d);if(d2>.002)continue;
float z=v.z*.5+.5;
c+=A*exp(-d2*(16000.-z*7000.))*(.12+.9*z*z);}
for(int k=0;k<4;k++){float f=float(k);
float tl2=f*.8-1.1+.2*sin(T+f);
vec2 q=rot(tl2)*p;q.y/=.28+.14*sin(f*3.);
float rr=R*1.12;float d=abs(length(q)-rr)*.4;
float a=atan(q.y,q.x)/TAU;
float head=fract(a-LP*(1.+mod(f,2.))+f*.3);
float tail=pow(head,7.);
float behind=(q.y>0.&&length(p)<R)?.12:1.;
c+=B*(exp(-d*d*30000.)*(tail+.06)+exp(-d*80.)*tail*.4)*behind;}
return c;}` }),
own({ id: "ember-rise", family: "particles", name: "Rising embers",
  about: "Embers lifting off a low fire into the night.",
  use: "Grills, camping, desert evenings and winter offers.",
  avoid: "Safety, medical or cooling services.",
  col: "#0e0605 #ff9440 #c22f12 #ffe3a8",
  names: "Night,Ember,Fire glow,Hot core",
  dials: "Ember count:0.2:1:0.6|Updraft:0.3:1.5:1|Turbulence:0:1:0.6",
  mood: "bold playful", body: `vec3 look(vec2 p){
float base=exp(-(p.y+1.)*2.1);
vec3 c=BG+B*base*(.45+.5*ln(vec2(p.x*3.,p.y*2.),.5));
for(int k=0;k<3;k++){float f=float(k);float sc=5.+f*4.;
float rise=LP*floor(1.+S(1)*(3.-f)*1.5)*8.;
vec2 g=p*sc;g.y-=rise;
g.x+=sin(g.y*.8+T+f)*S(2)*.7+sin(g.y*1.9-T*2.)*S(2)*.25;
vec2 i=floor(g),q=fract(g)-.5;i.y=mod(i.y,8.);
float h=hs(i+f*23.);
if(h>S(0)*.33)continue;
vec2 o=(h2(i+f)-.5)*.6;vec2 d=q-o;
d.x+=d.y*.5*sin(h*40.);d.y*=.55;
float r=length(d);
float life=sat(1.-(p.y+1.)*.42);
float fl1=.6+.4*sin(T*5.+h*60.);
vec3 col=mix(B,A,life);col=mix(col,C,life*life*.7);
c+=col*(soft(r-.035,.035)*1.4+exp(-r*13.)*.35)*life*fl1;}
c+=A*exp(-(p.y+1.)*7.)*(.3+.5*fbm(vec2(p.x*7.,LP*8.)));
return c;}` }),
own({ id: "petal-drift", family: "particles", name: "Falling petals",
  about: "Rose petals tumbling past at near and far depths.",
  use: "Florists, weddings, bridal beauty and gifting days.",
  avoid: "Industrial or technical pages.",
  col: "#f6e9e4 #c93f5e #f09aa8 #7c1f38",
  names: "Air,Petal,Petal light,Petal fold",
  dials: "Petal count:8:28:18|Flutter:0:1:0.6|Petal size:0.5:1.5:1",
  mood: "playful calm", body: `vec3 look(vec2 p){
vec3 c=BG*(1.02-.09*length(p-vec2(-.5,.7))*.6);
for(int i=0;i<28;i++){float f=float(i);if(f>=floor(S(0)))break;
float depth=1.-f/floor(S(0));vec2 h=h2(vec2(f,4.));
float fall=fract(h.y-LP*(1.+mod(f,2.))*1.);
vec2 o=vec2((fract(f*.618)-.5)*3.6+sin(T+f*2.)*.2*S(1),
fall*3.-1.5);
float r=(.055+.1*(1.-depth*depth))*S(2);
vec2 q=rot(f*2.+sin(T+f)*1.4*S(1)+T*(mod(f,3.)-1.))*(p-o);
float flip=cos(T*2.+f*1.7)*S(1);
q.x/=.45+.55*abs(flip);
float d=length(vec2(q.x,q.y*.82+abs(q.x)*.35-q.x*q.x/r*.25))-r;
d=max(d,-(length(q-vec2(0,r*1.45))-r*.42));
float blur=.003+abs(depth-.35)*.028;
c*=1.-soft(length(p-o-vec2(.05,-.07))-r*.8,r)*.08;
float l=sat(q.y/r*.5+.5);
vec3 col=mix(C,flip>0.?A:B,sat(l*1.3+.1));
col=mix(col,B,pow(sat(1.-abs(q.x/r+.3*flip)*1.6),3.)*.6);
col=mix(col,BG,sat(depth-.55)*.9);
c=mix(c,col,soft(d,blur));}
return c;}` }),
own({ id: "gold-flakes", family: "particles", name: "Gold leaf",
  about: "Flakes of gold leaf turning and catching a low light.",
  use: "Gold and jewellery, awards, anniversaries and oud.",
  avoid: "Budget offers.",
  col: "#0b0a08 #c99a3f #fff0b8 #5c4218",
  names: "Ground,Gold,Flash,Gold shade",
  dials: "Flake count:0.2:0.9:0.55|Flake size:0.5:1.5:1|Turning:0:1:0.7",
  mood: "bold quiet", body: `vec3 look(vec2 p){
vec3 c=BG+C*exp(-dot(p-vec2(0,-1.),p-vec2(0,-1.))*.7)*.25;
for(int k=0;k<3;k++){float f=float(k);float sc=(7.-f*2.)/S(1);
vec2 g=p*sc+f*13.;g.y+=sin(T+g.x*.6+f)*.3;
g.x+=cos(T+g.y*.5)*.2;
vec2 i=floor(g);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=i+vec2(x,y);
if(hs(id+f*7.)>S(0)*(.28+.1*f))continue;
vec2 h=h2(id+f);
vec2 q=rot(h.x*6.3+sin(T+h.y*9.)*S(2))*(g-id-h);
float flip=sin(T*2.+h.x*20.)*S(2)+(1.-S(2));
q.y/=max(abs(flip),.12);
float rr=.17+.16*h.y+(vn(q*7.+id)-.5)*.2;
float d=box(q,vec2(rr,rr*.7),.04);
if(d>.05)continue;
float l=sat(.5+.5*flip+q.x*1.2);
vec3 col=mix(C,A,sat(l*1.5-.2));
col=mix(col,B,pow(sat(l),6.)*.9);
col*=.85+.3*vn(q*19.+id*3.);
float fade=.45+.28*f;
c=mix(c,col*fade,soft(d,.02+f*.015*(1.-f*.4)));}}
return c;}` }),
own({ id: "bakhoor-smoke", family: "particles", name: "Incense smoke",
  about: "A thin ribbon of incense smoke unwinding over a burner.",
  use: "Oud, bakhoor, perfume houses and majlis hospitality.",
  avoid: "Anything about clean air or health.",
  col: "#0a0807 #d9d2c7 #c58a3d #ff7a2a",
  names: "Dark,Smoke,Brass,Coal",
  dials: "Curl:0:1:0.7|Smoke:0.3:1.3:1|Draught:-1:1:0.25",
  mood: "quiet calm", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+exp(-dot(p,p))*.8);
float y=p.y+.55;
if(y>0.){for(int i=0;i<5;i++){float f=float(i);
float yy=y*(1.+f*.04);
float x=p.x-S(2)*yy*yy*.22
-sin(yy*3.2-T+f*.5)*.13*S(0)*yy
-sin(yy*7.-T*2.+f*1.3)*.06*S(0)*sat(yy*.8)
-(ln(vec2(f,yy*2.5),.6)-.5)*S(0)*yy*.35*sat(yy);
float w=.003+yy*yy*.012*(1.+f*.3);
float wisp=fbm(vec2(x*9.+f,yy*5.-LP*16.));
float wisp2=fbm(vec2(x*9.+f,yy*5.+16.-LP*16.));
float dens=mix(wisp,wisp2,LP);
c+=A*S(1)*(exp(-x*x/(w*w))*.3+exp(-abs(x)/(w*5.))*.045)
*(.35+dens*1.2)*exp(-yy*.75)*smoothstep(0.,.04,yy);}}
vec2 q=p-vec2(0,-.66);
float bowl=max(length(q*vec2(1.,1.5))-.22,q.y-.04);
float foot=box(q+vec2(0,.22),vec2(.05+(-.22-q.y)*.5,.12),.01);
float m=min(bowl,foot);
float sh=pow(sat(1.-abs(q.x-.07)*7.),2.);
vec3 brass=B*(.18+.55*sat(.5-abs(q.x)*2.))+vec3(sh*.35)*B;
brass*=.9+.2*step(.5,fract(q.x*28.))*ink(abs(q.y+.05)-.018);
c=mix(c,brass,ink(m));
vec2 co=q-vec2(0,.055);
float coal=length(co*vec2(1.,3.))-.11;
float hot=fbm(p*45.)*(.8+.2*sin(T*3.));
c=mix(c,BG+C*smoothstep(.35,.7,hot),ink(coal/3.));
return c+C*exp(-length(co*vec2(1.,1.8))*9.)*.25;}` }),
own({ id: "firefly-reeds", family: "particles", name: "Fireflies",
  about: "Fireflies blinking among tall grass at blue hour.",
  use: "Gardens, eco lodges, nature trips and bedtime brands.",
  avoid: "Busy retail campaigns.",
  col: "#0d1f2d #e8f08a #06100f #35566b",
  names: "Dusk,Firefly,Grass,Sky haze",
  dials: "Fireflies:8:40:22|Grass height:0.2:1:0.6|Wander:0:1:0.6",
  mood: "quiet playful", body: `vec3 look(vec2 p){
vec3 c=mix(C,BG,sat(p.y*.7+.6));
for(int k=0;k<3;k++){float f=float(k);
float sc=14.-f*3.;float x=p.x*sc+f*5.;
float sway=sin(T+x*.3+f)*.25*sat(p.y+1.);
float xs=x-sway*(p.y+1.)*(p.y+1.);
float i=floor(xs);float m=0.;
for(int j=-1;j<=1;j++){float id=i+float(j);
float h=hs(vec2(id,f));
float top=-1.+S(1)*(.3+.75*h)*(1.-f*.18);
float u=sat((top-p.y)/(top+1.));
float lean=(h-.5)*2.4*(1.-u)*(1.-u);
float d=abs(xs-id-.5-lean)-u*.16;
m=max(m,soft(d,.06+(2.-f)*.04)*step(p.y,top));}
c=mix(c,mix(B,BG,(2.-f)*.3),m);}
for(int i=0;i<40;i++){float f=float(i);if(f>=floor(S(0)))break;
vec2 h=h2(vec2(f,9.));
vec2 o=vec2((h.x-.5)*3.2,h.y*1.5-.85);
o+=vec2(sin(T+f*2.3),sin(T*2.+f))*.17*S(2);
float on=pow(.5+.5*sin(T*2.+f*4.7),3.);
float d=length(p-o);
c+=A*(exp(-d*d*9000.)+exp(-d*28.)*.3)*(.08+on);}
return c;}` }),
own({ id: "fizz-glass", family: "particles", name: "Sparkling pour",
  about: "Columns of bubbles climbing through a golden drink.",
  use: "Soft drinks, mocktail bars, juice and celebrations.",
  avoid: "Dry goods and services.",
  col: "#a9560d #f5b53f #fff6da #5a2503",
  names: "Drink,Light,Bubble,Depth",
  dials: "Bubble streams:5:26:14|Bubble size:0.5:1.6:1|Foam:0:1:0.6",
  mood: "playful bold", body: `vec3 look(vec2 p){
vec3 c=mix(C,BG,sat(p.y*.6+.75));
c+=A*exp(-pow((p.x-.35)*1.6,2.))*.3+A*pow(sat(1.-abs(p.x+.9)*2.),3.)*.2;
float n=S(0)/3.;
for(int k=0;k<2;k++){float f=float(k);
float i0=floor(p.x*n*(1.+f*.7));
for(int j=-1;j<=1;j++){float id=i0+float(j);
float h=hs(vec2(id,f+1.));
float xc=(id+.2+h*.6)/(n*(1.+f*.7));
float spc=.16+h*.14;
float speed=floor(3.+h*4.)*(1.-f*.3);
float yy=p.y/spc-LP*floor(speed)*6.+h*9.;
float cell=floor(yy);float ph=fract(yy)-.5;
float r=(.008+.02*hs(vec2(mod(cell,6.),id)))*S(1)*(1.-f*.4)
*(1.+p.y*.35);
float wob=sin(p.y*22.+h*30.+T*2.)*.008;
vec2 d=vec2(p.x-xc-wob,ph*spc);
float l=length(d);
float ring=soft(abs(l-r)-r*.18,.004+f*.006);
float gl=soft(length(d-vec2(-r*.35,r*.35))-r*.22,.004);
c+=B*(ring*.65+gl+exp(-l/r*1.5)*.12)*(1.-f*.45);}}
float top=.62+.05*sin(p.x*3.+T);
vec3 w=vor(p*22.+vec2(0,sin(T)));
float fm=smoothstep(top-.03,top+.1,p.y+(fbm(p*8.+lp(.4))-.5)*.25);
vec3 foam=mix(B*.82,B,smoothstep(.1,.5,w.y-w.x))-.1*w.x;
return mix(c,foam,fm*S(2));}` }),
own({ id: "starling-flock", family: "particles", name: "Flock at dusk",
  about: "A flock of birds folding as one shape across an evening sky.",
  use: "Communities, teams, cooperatives and moving offices.",
  avoid: "Food pages.",
  col: "#2b2f55 #f2a36b #16121f #8c5a7a",
  names: "High sky,Low sky,Bird,Cloud",
  dials: "Flock size:0.4:1:0.75|Fold:0:1:0.6|Bird size:0.5:1.6:1",
  mood: "calm bold", body: `vec2 flow(vec2 q){
q+=S(1)*vec2(sin(q.y*2.6+T)*.3,sin(q.x*1.7-T)*.34);
q+=S(1)*vec2(sin(q.y*5.+T*2.),cos(q.x*4.+T))*.08;
return q;}
vec3 look(vec2 p){
vec3 c=mix(A,BG,sat(p.y*.6+.55));
c=mix(c,C,smoothstep(.45,.8,fbm(p*vec2(1.2,4.)+lp(.15)))*.55);
vec2 q=flow(p);
for(int k=0;k<2;k++){float f=float(k);
float sc=(k==0?19.:31.)/S(2);
vec2 g=q*sc+f*7.;vec2 i=floor(g),u=fract(g)-.5;
vec2 wp=i/sc;
float dens=exp(-pow(length((wp-vec2(.15*sin(T),.05))
*vec2(.8,1.9)),2.)*1.4);
dens*=.55+.9*fbm(wp*3.+f*4.);
if(hs(i+f)>dens*S(0))continue;
vec2 h=h2(i+3.);
vec2 d=u-(h-.5)*.4-vec2(sin(T*3.+h.x*30.),cos(T*3.+h.y*30.))*.08;
float flap=.35+.3*sin(T*7.+h.x*40.);
d.y-=abs(d.x)*flap*1.5;
float body=length(d*vec2(.5,1.7))-.14;
c=mix(c,B,soft(body,.07)*(1.-f*.3));}
float gy=-.82+.04*fbm(vec2(p.x*9.,2.));
return mix(c,B,ink(p.y-gy));}` }),
own({ id: "spice-mounds", family: "particles", name: "Spice mounds",
  about: "Cones of ground spice with grains sifting down onto them.",
  use: "Spice and grocery traders, kitchens and cooking classes.",
  avoid: "Non-food brands.",
  col: "#2a1c14 #e0a21b #b8321c #5f7a2b",
  names: "Stall,Turmeric,Chilli,Zaatar",
  dials: "Mound size:0.6:1.4:1|Sifting:0:1:0.7|Grain:0.5:2:1",
  mood: "bold editorial", body: `vec3 look(vec2 p){
vec3 c=BG*(.8+.5*exp(-dot(p-vec2(0,.5),p-vec2(0,.5))*.6));
float g=170./S(2);float n=hs(floor(p*g));float n2=hs(floor(p*g*.45));
c*=.92+.12*fbm(p*vec2(3.,30.));
for(int k=0;k<5;k++){float f=float(k);
float order=f<2.?f:(f<4.?f:4.);
float row=k<2?1.:0.;
float x=k<2?(f*2.-1.)*.55:(f-3.)*1.02;
float yb=row>.5?-.18:-.66;
float w=.62*S(0),h=.52*S(0)*(row>.5?.9:1.);
vec2 q=p-vec2(x,yb);
float u=abs(q.x)/w;
float prof=h*(1.-u)*(1.-u*.35)-.03*(1.-exp(-u*20.));
float rough=(vn(p*40.)-.5)*.025;
float d=max(q.y-prof-rough,-q.y-.09*sqrt(sat(1.-u*u)));
if(u>1.||d>.02)continue;
vec3 col=mod(f,3.)<1.?A:(mod(f,3.)<2.?B:C);
float lit=sat(.62-q.x/w*.8+q.y/h*.2+(fbm(q*9.+f)-.5)*.7);
vec3 m=col*(.35+.85*lit)*(.75+.5*n)*(.9+.2*n2);
c=mix(c,m,ink(d));}
for(int k=0;k<3;k++){float f=float(k);
float x=(f-1.)*1.02;float top=-.66+.52*S(0);
if(p.y<top)continue;
float dx=p.x-x-sin(p.y*5.+f)*.012;
vec2 cell=vec2(floor(dx*90./S(2)),floor((p.y*26.+LP*104.)));
cell.y=mod(cell.y,104.);
float m=step(.62,hs(cell+f))*exp(-dx*dx/(.0006+(p.y-top)*.0004));
vec3 col=k==0?A:(k==1?B:C);
c=mix(c,col*1.2,sat(m*S(1)*1.4*smoothstep(1.1,.3,p.y)));}
return c;}` }),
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
