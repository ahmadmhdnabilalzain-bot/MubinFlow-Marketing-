// Light on built form: rooms of solids seen at an angle.
import { own, type OwnLook } from "./kit";

export const FORMS_1: OwnLook[] = [
own({ id: "block-city", family: "light", name: "Block city",
  about: "An isometric field of towers breathing up and down.",
  use: "Developers, planners, logistics yards and SaaS products.",
  avoid: "Single-villa or rural brands.",
  col: "#141a2a #e9edf5 #8592ad #46506b",
  names: "Ground,Roofs,Left faces,Right faces",
  dials: "Block count:2:8:4|Height:0.2:1.5:0.9|Wave:0:1:0.7",
  mood: "precise bold", body: `vec3 look(vec2 p){
float s=S(0);vec2 q=p*s;
vec2 g=vec2(q.x/.866+q.y*2.,-q.x/.866+q.y*2.)*.5;
vec3 c=BG;float best=-1e3;
vec2 base=floor(g);
for(int i=-4;i<=2;i++)for(int j=-4;j<=2;j++){
vec2 id=base+vec2(i,j);
float h=S(1)*(.25+hs(id)*.9+.45*S(2)*sin(T+id.x*.8+id.y*.5));
h=max(h,.05);
vec2 o=vec2((id.x-id.y)*.866,(id.x+id.y)*.5+.5);
vec2 d=q-o;float ax=abs(d.x);
if(ax>.78)continue;
float top=ax*.577+abs(d.y-h)-.45;
float side=max(ax-.78,max(d.y-(h-.45+ax*.577),
-d.y-(.45-ax*.577)));
float depth=-(id.x+id.y);
if(depth<=best)continue;
if(top<0.){vec3 col=A*(.82+.18*hs(id+3.));
col*=.88+.12*step(top,-.04);c=col;best=depth;}
else if(side<0.){vec3 col=d.x<0.?B:C;
col*=.55+.55*sat((d.y+.6)/(h+.6));
float win=step(.55,fract(d.y*6.))*step(.3,fract(ax*7.));
col+=A*win*step(.86,hs(vec2(floor(d.y*6.),floor(d.x*7.))+id))*.5;
c=col;best=depth;}}
return mix(c,BG,sat(length(p*vec2(.45,.8))-.55));}` }),
own({ id: "arch-walk", family: "light", name: "Arcade walk",
  about: "Walking a sunlit arcade whose arches pass on each side.",
  use: "Souks, malls, universities, hotels and heritage districts.",
  avoid: "Where steady motion under text would tire the reader.",
  col: "#3b2418 #f7dcae #c58e60 #7fb6d6",
  names: "Shadow,Sunlit stone,Stone,Sky",
  dials: "Bay length:0.8:2.2:1.3|Walking pace:0:1:0.5|Sun side:-1:1:0.6",
  mood: "editorial calm", body: `vec3 look(vec2 p){
vec3 rd=normalize(vec3(p,1.5));
float tx=1./max(abs(rd.x),1e-3),ty=rd.y<0.?.8/-rd.y:1.25/max(rd.y,1e-3);
float t=min(tx,ty);vec3 q=rd*t;
float L=S(0);float walk=LP*L*floor(1.+S(1)*3.)*step(.001,S(1));
float z=q.z+walk;float cell=fract(z/L)-.5;
float zl=(cell+.5)*L;float tn=max(2.,2.*floor(L*1.25))/L;
vec3 c;float side=sign(q.x)*S(2);
if(tx<ty){float x=cell*L;float y=q.y;
float arch=y<.25?abs(x)-L*.34:length(vec2(x,y-.25))-L*.34;
arch=max(arch,-y-.55);
float lit=sat(.55+side*.45);
c=mix(A,C,lit*.55)*(.8+.25*fbm(vec2(zl*5.,y*7.)));
c*=.6+.4*lit;
float reveal=soft(abs(arch-.04)-.04,.01);
c=mix(c,B*(.45+.55*lit),reveal);
vec3 out1=side>0.?mix(B,C,sat(y*1.6)):C*.28+A*.4;
c=mix(c,out1,1.-smoothstep(-.008,.008,arch));}
else if(rd.y<0.){vec2 tile=vec2(q.x*2.5,z*tn);
float chk=mod(floor(tile.x)+floor(tile.y),2.);
c=mix(C,B,.18+chk*.22)*(.85+.2*fbm(vec2(q.x*7.5,zl*7.)));
float x=q.x*sign(S(2)+1e-3);
float patch1=soft(abs(cell*L-(.9-x)*.35)-L*.26,.05)*sat((x+.7)*1.4);
c=mix(c,B*(.9+.1*chk),patch1*sat(abs(S(2))*1.3));}
else{float rib=soft(abs(cell)-.44,.02);
c=mix(A,C,.2+.15*fbm(vec2(q.x*4.,zl*4.)));
c=mix(C*.75,c,rib);}
float fog=1.-exp(-max(q.z-2.,0.)*.16);
return mix(c,B*.85,fog);}` }),
own({ id: "slab-orbit", family: "light", name: "Stacked slabs",
  about: "Thin slabs stacked and twisting, each catching the light.",
  use: "Architecture, software layers, joinery and stone yards.",
  avoid: "Soft, organic brands.",
  col: "#e4ded3 #31333a #c9693f #8d949f",
  names: "Studio,Slab,Accent slab,Edge",
  dials: "Slab count:4:12:8|Twist:0:1:0.6|Gap:0.3:1.3:1",
  mood: "precise editorial", body: `vec3 look(vec2 p){
vec3 c=BG*(1.04-.12*length(p-vec2(-.4,.6))*.7);
float n=floor(S(0));float gap=1.35/n*S(2);
c*=1.-exp(-dot((p-vec2(.12,-.8))*vec2(1.6,7.),
(p-vec2(.12,-.8))*vec2(1.6,7.)))*.35;
for(int i=0;i<12;i++){float f=float(i);if(f>=n)break;
float a=sin(T+f*.35)*S(1)*.9+f*S(1)*.14+.6;
float yc=(f-(n-1.)*.5)*gap-.04;
float th=gap*.55;float R=.55-.012*f;
vec2 ax=vec2(cos(a),sin(a)*.36),bx=vec2(-sin(a),cos(a)*.36);
vec3 col=mod(f,4.)>2.5?B:A;
for(int k=0;k<2;k++){vec2 u=k==0?ax:bx,v=k==0?bx:ax;
float sg=v.y>0.?-1.:1.;
vec2 m=vec2(0,yc)+v*R*sg;
vec2 d=p-m;float s=d.x/(u.x*R+1e-4);
float y=d.y-s*u.y*R;
float face=max((abs(s)-1.)*abs(u.x)*R,abs(y+th*.5)-th*.5);
vec2 nr=v*sg;float lit=sat(.55-nr.x*.55);
c=mix(c,col*(.55+.7*lit)+C*.05,ink(face));}
vec2 d=p-vec2(0,yc);
float det=ax.x*bx.y-ax.y*bx.x;
vec2 uv=vec2(d.x*bx.y-d.y*bx.x,ax.x*d.y-ax.y*d.x)/det/R;
float top=(max(abs(uv.x),abs(uv.y))-1.)*R*.4;
vec3 tc=col*1.15+C*.22+.06*sat(uv.x+uv.y);
c=mix(c,tc,ink(top));
c=mix(c,C*1.3,ink(abs(top+.008)-.002)*.5);}
return c;}` }),
own({ id: "cube-flip", family: "light", name: "Tile cascade",
  about: "Square tiles flipping in a diagonal wave, two-sided.",
  use: "Before-and-after, product ranges and rebrand reveals.",
  avoid: "Calm care services.",
  col: "#101114 #e8e2d6 #2f6f73 #d98943",
  names: "Gap,Front face,Back face,Edge light",
  dials: "Tile count:3:12:6|Wave spread:0.1:1:0.45|Perspective:0:1:0.6",
  mood: "bold playful", body: `vec3 look(vec2 p){
float n=S(0)*.5;vec2 g=p*n+.5;vec2 i=floor(g),f=fract(g)-.5;
float ph=T-(i.x+i.y)*S(1);
float a=3.14159*smoothstep(-.6,.6,sin(ph))*1.;
float ca=cos(a),sa=sin(a);
float persp=1.+f.y*sa*S(2)*.9;
vec2 q=vec2(f.x*persp,f.y*persp/max(abs(ca),.06));
float d=box(q,vec2(.45),.04);
vec3 face=ca>0.?A:B;
float motif=ca>0.?abs(length(q)-.2)-.015:box(rot(.785)*q,vec2(.14),.01);
face=mix(face,ca>0.?B:A,ink(motif/n)*.85);
face*=.62+.45*abs(ca)+.14*q.y*sign(sa+.01);
face+=C*pow(sat(sa),3.)*sat(q.y*2.+.4)*.45;
vec3 c=BG;
c=mix(c,face,ink(d/n*abs(ca)+.0));
float edge=box(vec2(f.x,f.y),vec2(.45,abs(sa)*.04),.01);
c=mix(c,C,ink(edge/n)*(1.-abs(ca)));
return c;}` }),
own({ id: "pillar-orbit", family: "light", name: "Ring of fins",
  about: "A circle of upright fins turning, sun passing between.",
  use: "Summits, forums, membership bodies and launches.",
  avoid: "Tiny placements.",
  col: "#0e1116 #f0c98a #5d6b7e #fdf3df",
  names: "Night,Warm side,Cool side,Glow",
  dials: "Fin count:8:40:22|Ring size:0.5:1.3:0.9|Turn:0:1:0.6",
  mood: "bold precise", body: `vec3 look(vec2 p){
vec3 c=BG+C*exp(-length(p*vec2(1.,2.)-vec2(0,.1))*3.2)*.55*(.85+
.15*sin(T*2.));
float R=S(1);float n=floor(S(0));
float fl1=-.42;
if(p.y<fl1)c+=C*exp(-length((p-vec2(0,fl1))*vec2(1.3,3.5))*2.)*.25;
for(int pass=0;pass<2;pass++){
for(int i=0;i<40;i++){float f=float(i);if(f>=n)break;
float a=f/n*TAU+LP*TAU/n*floor(1.+S(2)*6.);
float z=sin(a);if((z>0.)!=(pass==1))continue;
float per=2.6/(2.6-z*R);
float x=cos(a)*R*per;
float ybot=fl1-z*R*.2*per,h=.75*per;
float w=max(abs(sin(a))*.012,abs(cos(a))*.006+.03*abs(sin(a)))*per;
float d=max(abs(p.x-x)-w,max(ybot-p.y,p.y-ybot-h));
float warm=sat(-z*.6+.5);
vec3 col=mix(B,A,warm)*(.3+.7*sat((p.x-x)/w*sign(-x)*.5+.5));
col*=.55+.45*(1.-sat((p.y-ybot)/h))+float(pass)*.1;
c=mix(c,col,ink(d));
if(p.y<ybot){float r=max(abs(p.x-x)-w,ybot-p.y-h*.35);
c+=col*ink(r)*exp((p.y-ybot)*9.)*.22;}}}
return c;}` }),
own({ id: "terrace-contour", family: "light", name: "Stepped land",
  about: "Terraces cut in layers, their shadows turning with the sun.",
  use: "Farming, landscaping, golf and master-planning.",
  avoid: "Indoor retail.",
  col: "#1f3b2c #d9e3b0 #7a9a5a #c99b6a",
  names: "Low ground,High ground,Middle ground,Cut earth",
  dials: "Terraces:4:16:9|Spread:0.5:2:1.1|Sun travel:0:1:0.7",
  mood: "calm precise", body: `float ht(vec2 p){
return fbm(p+vec2(3.1,1.7));}
vec3 look(vec2 p){
vec2 q=p*S(1)+vec2(cos(T),sin(T))*.06;
float n=floor(S(0));
float h=ht(q);float lv=floor(sat((h-.22)*1.7)*n);
float t=lv/n;
vec3 c=t<.5?mix(BG,B,t*2.):mix(B,A,t*2.-1.);
vec2 sd=vec2(cos(T)*S(2)-.6,.65)*.022;
float sh=0.;
for(int k=1;k<=4;k++){float hh=ht(q+sd*float(k));
float l2=floor(sat((hh-.22)*1.7)*n);
sh=max(sh,step(lv+.5,l2)*(1.-float(k)*.13));}
float l3=floor(sat((ht(q-sd*.5)-.22)*1.7)*n);
float lip=step(l3+.5,lv);
c=mix(c,C,step(lv+.5,floor(sat((ht(q+vec2(0,.02))-.22)*1.7)*n))*.85);
c*=1.-sh*.45;
c+=A*lip*.22;
c*=.93+.12*fbm(q*vec2(30.,30.));
return c;}` }),
];
