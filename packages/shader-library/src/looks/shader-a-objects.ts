// Shader-a, objects of particular trades.
import type { SpecA } from "./shader-a-spec";

export const OBJECTS_A: SpecA[] = [
{ id: "torus-knot", name: "Glazed knot", family: "solids",
  mood: ["bold", "quiet"],
  about: "A glazed knotted tube turning, its windows sliding over it.",
  use: "Design, ceramics, architecture and problem-solving firms.",
  avoid: "Not where a product photograph is the subject.",
  colours: ["#fff2df", "#b9503a", "#35767a", "#121116"],
  names: ["Studio lamp", "Glaze", "Second glaze", "Studio"],
  sliders: [["Knot size", 0.6, 0.95, 0.78], ["Tube", 0.08, 0.2, 0.14],
    ["Gloss", 0.2, 1.5, 0.9]],
  body: `float map(vec3 q){q.yz*=rot(.5*sin(u_a));q.xz*=rot(u_a);
float r=length(q.xy),a=atan(q.y,q.x);float R=S(0),d=1e3;
for(int i=0;i<2;i++){float th=(a+float(i)*TAU)*1.5;
vec2 c=vec2(r-R*.72,q.z)-R*.3*vec2(cos(th),sin(th));
d=min(d,length(c)-S(1));}return d*.65;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,0,3.4),rd=ray(p,ro,vec3(0),2.2);
float t;bool hit;MARCH(ro,rd,t,hit,6.,110)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 w=q;w.yz*=rot(.5*sin(u_a));w.xz*=rot(u_a);
float a=atan(w.y,w.x);
vec3 base=mix(B,C,smoothstep(-.2,.2,sin(a*3.)));
float ao=sat(map(q+n*.12)/.07+.2);
vec3 r=reflect(rd,n);
vec3 c=base*(.16+.8*sat(dot(n,normalize(vec3(-.5,.7,.5)))));
c+=(envl(r)*.35+A*pow(sat(dot(r,normalize(vec3(-.5,.6,.6)))),30.))*S(2);
return c*(.45+.55*ao);}`, pace: 0.4 },
{ id: "abacus-frame", name: "Counting frame", family: "objects",
  mood: ["playful", "editorial"],
  about: "An abacus whose beads slide along their rods in turn.",
  use: "Accounting, bookkeeping, tutoring and early learning.",
  avoid: "Never let bead positions stand for real figures.",
  colours: ["#f0c070", "#c2533c", "#3f7f80", "#161218"],
  names: ["Brass rods", "Red beads", "Teal beads", "Wall"],
  sliders: [["Frame size", 0.6, 1, 0.85], ["Slide", 0, 1, 0.7],
    ["Bead shine", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float fr=abs(bx(p,vec2(.86,.74))-.03)-.045;
c*=1.-.5*(1.-smoothstep(-.02,.09,fr));
for(int i=0;i<7;i++){float fi=float(i),y=.57-fi*.19;
float rod=abs(p.y-y)-.008;
if(abs(p.x)<.86)c=mix(c,A*(.5+.4*sat((p.y-y)*90.+.5)),fill(rod));
float left=2.+mod(fi*3.,5.);
float mv=smoothstep(-.55,.55,sin(u_a+fi*.9))*S(1);
for(int k=0;k<9;k++){float fk=float(k);
float lx=-.77+fk*.112,rx=.77-(8.-fk)*.112;
float x=fk<left?lx:rx;
if(fk==left)x=mix(rx,lx,mv);
if(fk==left-1.)x=mix(lx,lx,mv);
vec2 d=(p-vec2(x,y))/vec2(.055,.085);float q=dot(d,d);
if(q<1.){vec3 n=vec3(d,sqrt(1.-q));
vec3 col=mod(fi,2.)<.5?B:C;
if(k==4)col=A*.9;
col*=.25+.85*sat(dot(n,vec3(-.45,.6,.66)));
col+=A*pow(sat(dot(n,vec3(-.35,.5,.8))),20.)*.6*S(2);
c=mix(c,col,smoothstep(1.,.86,q));}}}
float g=vn(p*vec2(3.,60.));
vec3 wood=B*(.28+.12*g)+A*.22*sat(p.y-p.x*.3);
c=mix(c,wood,fill(fr));
return c;}`, pace: 0.5 },
{ id: "sand-timer", name: "Sand timer", family: "objects",
  mood: ["quiet", "editorial"],
  about: "An hourglass running its sand in one bright thread.",
  use: "Appointments, deadlines, restoration and long-view firms.",
  avoid: "Never use it to hurry a visitor into buying.",
  colours: ["#f2c887", "#9fb8c0", "#b9824e", "#12131a"],
  names: ["Sand", "Glass", "Wood caps", "Room"],
  sliders: [["Glass size", 0.55, 0.9, 0.74], ["Waist", 0.02, 0.09, 0.04],
    ["Glass gleam", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p)+A*.07*
exp(-dot(p,p)*2.);
float H=S(0),y=p.y/H;
float prog=fract(T);
float hw=(S(1)+.46*H*pow(abs(sin(clamp(y,-1.,1.)*2.2)),.8)
*(1.-.25*pow(abs(y),6.)));
float in1=max(abs(p.x)-hw,abs(p.y)-H);
c=mix(c,c+B*.09,fill(in1));
float top=.72*(1.-prog)+.04;
float surf=top+.1*min(abs(p.x)/.25,1.)*sat(prog*3.)-.05;
float s1=max(in1+.018,max(p.y/H-surf,-y));
float pile=-1.+.62*prog+.04;
float cone=pile+.34*sat(prog*2.)*exp(-abs(p.x)/(.14*H));
float s2=max(in1+.018,max(p.y/H-cone,-y-1.));
float grain=vn(p*170.)-.5;
vec3 sand=A*(.55+.4*sat(.5-p.x*1.5)+.35*grain);
c=mix(c,sand,fill(s1));c=mix(c,sand*.92,fill(s2));
float thread=max(abs(p.x)-.006,max(y-.02,cone-y));
float run=.75+.5*vn(vec2(p.x*200.,(p.y+fract(fract(T)*6.))*60.));
c=mix(c,A*run,fill(thread)*step(prog,.98));
c+=B*ln(in1,.004)*(.55+.45*sat(p.x*-3.));
float gl=ln(abs(p.x)-hw*.72,.006+.006*sin(u_a))*fill(in1);
c+=B*gl*S(2)*.3*step(.25,abs(y))*sat(-p.x*9.);
for(float k=-1.;k<2.;k+=2.){
float cap=bx(p-vec2(0,k*(H+.055)),vec2(.46*H+S(1)+.04,.022))-.028;
vec3 wd=C*(.6+.6*sat((p.y-k*(H+.055))*12.+.4))
*(.85+.3*vn(p*vec2(8.,80.)));
c=mix(c,wd,fill(cap));
float post=abs(abs(p.x)-(.46*H+S(1)))-.018;
if(abs(p.y)<H+.03)c=mix(c,C*(.5+.5*sat(.5-(abs(p.x)-.4)*30.)),
fill(post));}
return c;}`, pace: 0.35 },
{ id: "sky-lanterns", name: "Rising lanterns", family: "objects",
  mood: ["calm", "playful"],
  about: "Paper lanterns rising at dusk, near ones large and warm.",
  use: "Celebrations, weddings, memorials and event planners.",
  avoid: "Lantern release is restricted in places: keep it as mood.",
  colours: ["#ffcf85", "#e0683c", "#5a5a8c", "#0d0f24"],
  names: ["Flame glow", "Paper", "Low sky", "Night"],
  sliders: [["Lantern size", 0.05, 0.13, 0.085],
    ["Lantern share", 0.3, 1, 0.65],
    ["Drift", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){
vec3 c=mix(C*.6,u_b,sat((p.y+.9)*.7));
vec2 g=p*17.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*260.)*step(.93,h21(id+2.))*.4;
for(int i=0;i<34;i++){float fi=float(i);
vec2 h=h22(vec2(fi,4.));
float z=fi/34.;float sz=S(0)*(.28+z*z*1.15);
if(h21(vec2(fi,8.))>S(1))continue;
float y=fract(h.y+T*(1.+floor(z*1.9)))*2.8-1.4;
float x=(h.x-.5)*asp()*2.+S(2)*.09*sin(u_a+fi);
vec2 q=(p-vec2(x,y))/sz;
float gl=exp(-length(q)*1.5);
c+=B*gl*.11*(.4+z);
if(abs(q.x)>1.||abs(q.y)>1.2)continue;
float w=.62+.18*q.y-.14*q.y*q.y;
float d=max(abs(q.x)-w,abs(q.y)-.9+q.x*q.x*.22*step(0.,q.y));
float fl_=.88+.12*sin(u_a*5.+fi*7.);
vec3 col=mix(B*.75,A,sat(.55-q.y*.65))*fl_;
col*=.75+.25*cos(q.x/w*1.4)+.06*step(.8,fract(q.x*3.));
col+=A*exp(-dot(q-vec2(0,-.65),q-vec2(0,-.65))*6.)*.5;
c=mix(c,mix(c,col,.35+.65*z),fill(d*sz));}
return c;}`, calm: 0.9, pace: 0.5 },
{ id: "kite-wind", name: "Kites aloft", family: "objects",
  mood: ["playful", "calm"],
  about: "Kites riding the wind, ribbon tails snaking behind them.",
  use: "Children's centres, parks, summer camps and beach clubs.",
  avoid: "Too light for legal, medical or finance.",
  colours: ["#f3e0b8", "#e0663f", "#2f8b8c", "#153447"],
  names: ["Pale cloth", "Red cloth", "Teal cloth", "Deep sky"],
  sliders: [["Kite size", 0.14, 0.36, 0.25], ["Tail wave", 0, 1, 0.55],
    ["Gust", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){p=stage(p);
vec3 c=mix(u_b*1.7,u_b,sat(p.y*.7+.4));
float cl=fl(p*vec2(1.,2.6),vec2(.6,0.));
c=mix(c,A*.5,smoothstep(.55,.9,cl)*.35);
for(int i=0;i<4;i++){float f=float(i);
float s=S(0)*(i==0?1.:.68-.08*f);
vec2 o=i==0?vec2(.06,.2):i==1?vec2(-.58,.02):
i==2?vec2(.6,-.14):vec2(-.2,.66);
o+=S(2)*vec2(.09*sin(u_a+f*2.),.07*sin(u_a*2.+f));
float tilt=.3*sin(u_a+f*1.7)*S(2)-.32;
vec2 q=rot(tilt)*(p-o)/s;
vec2 end=o+rot(-tilt)*vec2(0,-s*1.25);
float a_=end.x-p.x;
float below=end.y-p.y;
if(below>0.&&below<s*4.){
float wx=end.x+below*.35+S(1)*.06*sin(below*14./max(s*4.,.1)*2.
-u_a*3.+f)*sat(below*5.);
float fade=1.-below/(s*4.);
c=mix(c,A*.8,ln(p.x-wx,.0022)*fade);
float bow=fract(below/(s*.85));
float bd=abs(p.x-wx)/(s*.14)+abs(bow-.5)*s*.85/(s*.1);
c=mix(c,mod(floor(below/(s*.85)),2.)<.5?B:C,fill((bd-1.)*s*.1)*fade);}
c=mix(c,A*.4,ln(sg(p,o,vec2(-.2,-1.5)),.0008)*.6);
float d=q.y>.35?abs(q.x)+(q.y-.35)*.9/.65*.72-.72*.72/.72:
abs(q.x)-.72*(q.y+1.25)/1.6;
d=max(d,max(q.y-1.,-1.25-q.y));
float quad=step(0.,q.x)+step(q.y,.35)*2.;
vec3 col=quad<.5?(mod(f,2.)<.5?B:C):quad<1.5?A:
quad<2.5?A*.85:(mod(f,2.)<.5?C:B);
col*=.82+.3*sat(.5-q.x*.5+q.y*.3);
col*=1.-.35*ln(q.x,.02)-.35*ln(q.y-.35,.018);
c=mix(c,col,fill(d*s*.8));}
return c;}`, pace: 0.6 },
{ id: "dhow-sail", name: "Dhow at dusk", family: "objects",
  mood: ["calm", "editorial"],
  about: "A wooden dhow under sail, rocking on a band of low sun.",
  use: "Heritage, marine trips, waterfront dining and Gulf trade.",
  avoid: "Not for inland or land-only businesses.",
  colours: ["#ffd39a", "#c2644a", "#f2e6cd", "#12172a"],
  names: ["Sun", "Sky and sea warmth", "Sail", "Dusk"],
  sliders: [["Boat size", 0.3, 0.65, 0.48], ["Swell", 0, 1, 0.5],
    ["Sun height", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){float s=side();
float ox=s*asp()*.34*step(1.1,asp());
float hz=-.3;
vec2 sun=vec2(ox+s*.12,hz+.04+S(2)*.36);
vec3 c=mix(B,u_b*1.5,sat((p.y-hz)*1.35));
c=mix(c,u_b,sat((p.y-.3)*1.4));
c+=A*(fill(length(p-sun)-.17)+exp(-length(p-sun)*4.)*.35);
if(p.y<hz){float dp=hz-p.y;
float wv=vn(vec2(p.x*7./(dp+.3)+sin(u_a)*.8,1.4/(dp+.05)));
c=mix(B*.6,u_b*.55,sat(dp*1.6));
c=mix(c,u_b*.7,smoothstep(.55,.8,wv)*.5*S(1));
float path=exp(-pow((p.x-sun.x)*5./(.6+dp*3.),2.));
c+=A*path*smoothstep(.45,.75,wv)*.85*(1.-dp*.7);}
float k=S(0);
vec2 q=p-vec2(ox,hz-.1+S(1)*.022*sin(u_a));
q=rot(S(1)*.055*sin(u_a+1.3))*q/k;
float deck=.06*q.x*q.x*1.4+.02;
float keel=-.24+.2*pow(abs(q.x-.05),3.);
float hull=max(q.y-deck-.12*smoothstep(-.55,-1.,q.x),keel-q.y);
hull=max(hull,max(q.x-1.05+max(-q.y,0.)*1.6,-1.-q.x-q.y*1.2));
float mast=sg(q,vec2(0,.02),vec2(.1,1.45))-.018;
float yard=sg(q,vec2(-.62,.55),vec2(.42,1.68))-.014;
vec2 m=q-vec2(.42,1.68);
float sail=max(dot(q-vec2(-.62,.55),normalize(vec2(-1.13,1.04))),
q.x-.42-.18*sin(sat((1.68-q.y)/1.45)*3.14));
sail=max(sail,.22+.1*q.x-q.y);
vec3 sc=C*(.55+.4*sat(.6+q.x*.6))*(1.-.12*step(.9,fract((q.x*1.1-q.y)*7.)));
sc=mix(sc,A*.9,.25);
c=mix(c,sc,fill(sail*k));
c=mix(c,u_b*.45,fill(min(mast,yard)*k));
vec3 wood=u_b*.6+B*.22*sat(q.y*5.+.6)+A*.3*ln(q.y-deck+.03,.012);
c=mix(c,wood,fill(hull*k));
return c;}`, pace: 0.6 },
{ id: "compass-rose", name: "Compass rose", family: "objects",
  mood: ["precise", "editorial"],
  about: "A raised compass rose, its needle settling and swinging.",
  use: "Advisory, travel, relocation, mentoring and survey firms.",
  avoid: "It points nowhere real: not for directions.",
  colours: ["#e8c88c", "#7b4f39", "#d9533f", "#10161c"],
  names: ["Brass", "Bronze", "Needle", "Chart night"],
  sliders: [["Rose size", 0.55, 0.95, 0.78], ["Needle swing", 0.1, 1.4, 0.6],
    ["Light play", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float r=length(p),a=atan(p.y,p.x);
vec2 L=vec2(cos(2.3+.5*sin(u_a)),sin(2.3+.5*sin(u_a)));
c+=A*.06*ln(fract(a/TAU*16.+.5)-.5,.004)*smoothstep(1.7,1.05,r)
*step(1.08,r);
c=mix(c,u_b*1.5,fill(r-1.02));
c+=A*(ln(r-1.02,.004)+ln(r-.94,.002))*.7;
float tk=abs(fract(a/TAU*72.+.5)-.5)/72.*TAU*r;
c=mix(c,A*.7,fill(tk-.0022)*step(.95,r)*step(r,1.));
for(int j=1;j>=0;j--){float fj=float(j);
float rot_=fj*.7854,len=j==0?.9:.6,wid=.16;
float aa=mod(a-rot_+.7854,1.5708)-.7854;
float ax=a-aa;
vec2 q=r*vec2(cos(aa),sin(aa));
float d=abs(q.y)-wid*(1.-q.x/len);
d=max(d,q.x-len);
vec2 nrm=vec2(cos(ax+sign(aa)*1.5708),sin(ax+sign(aa)*1.5708));
float lt=sat(dot(nrm,L)*.5+.5);
vec3 col=mix(B*.55,j==0?A:A*.75,mix(.5,lt,S(2)*.66));
c*=1.-.3*(1.-smoothstep(0.,.05,d));
c=mix(c,col,fill(d));}
c=mix(c,u_b,fill(r-.14));c=mix(c,A,ln(r-.14,.008));
float na=1.5708+S(1)*sin(u_a*2.)*.5*(1.+sin(u_a));
vec2 q=rot(na)*p;
float nd=abs(q.y)-.055*(1.-abs(q.x)/.74);
nd=max(nd,abs(q.x)-.74);
c*=1.-.45*(1.-smoothstep(0.,.05,abs((rot(na)*(p-vec2(.03,-.04))).y)
-.02))*step(r,.7);
vec3 nc=(q.x>0.?C:A*.9+.08)*(.75+.35*step(0.,q.y));
c=mix(c,nc,fill(nd));
c=mix(c,A,fill(r-.05));c+=vec3(.3)*fill(length(p-vec2(-.014,.014))-.012);
return c;}`, pace: 0.5 },
{ id: "origami-ridges", name: "Folded paper", family: "objects",
  mood: ["calm", "precise"],
  about: "A creased paper sheet of diamond folds breathing in light.",
  use: "Stationers, packaging, studios and careful craft trades.",
  avoid: "Avoid where the page needs warmth and people.",
  colours: ["#eadfca", "#b9735a", "#d8e5e2", "#171a20"],
  names: ["Paper", "Folded shade", "Cool fill", "Table"],
  sliders: [["Fold size", 0.14, 0.5, 0.28], ["Fold depth", 0.2, 1.6, 0.9],
    ["Zigzag", 0, 1, 0.55]],
  body: `float ht(vec2 p){float s=S(0);
float zz=abs(fract(p.x/s*.5)*2.-1.)*S(2)*s;
float y=(p.y+zz)/s;
float a=abs(fract(y*.5)*2.-1.);
float b=abs(fract(p.x/s*.5+.0)*2.-1.);
return (a+b*.45)*s*.5*S(1)*(.72+.28*sin(u_a+p.x*1.4+p.y));}
vec3 scene(vec2 p){vec2 w=rot(.22)*p;float e=.0025;
float h=ht(w);
vec3 n=normalize(vec3(-(ht(w+vec2(e,0))-h)/e,
-(ht(w+vec2(0,e))-h)/e,1.));
vec3 l=normalize(vec3(-.6+.5*sin(u_a),.6,.55));
float d=sat(dot(n,l));
vec3 c=mix(B*.35,A,d)+C*.12*sat(dot(n,normalize(vec3(.7,-.3,.5))));
c*=.93+.09*vn(p*130.);
c*=.7+.3*sat(h/S(0)*1.8);
return mix(c,u_b,sat(dot(p,p)*.16));}`, calm: 0.92 },
{ id: "coffee-cup", name: "Morning cup", family: "objects",
  mood: ["calm", "quiet"],
  about: "A cup seen from above, crema turning, steam curling up.",
  use: "Cafes, roasteries, bakeries and breakfast places.",
  avoid: "Not for businesses that serve no drinks.",
  colours: ["#f1e3cf", "#8a4f26", "#d8a066", "#1c130f"],
  names: ["Porcelain", "Coffee", "Crema", "Table"],
  sliders: [["Cup size", 0.4, 0.75, 0.6], ["Swirl", 0, 5, 2.4],
    ["Steam", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
c*=.92+.16*vn(p*vec2(3.,70.));
float R=S(0);
float sh=length(p-vec2(.07,-.09))-R*1.3;
c*=1.-.55*(1.-smoothstep(-.05,.16,sh));
float r=length(p);
float lt=dot(normalize(p+1e-4),vec2(-.6,.8));
c=mix(c,A*(.5+.22*lt+.14*smoothstep(R,R*1.3,r)),fill(r-R*1.3));
c=mix(c,A*(.66-.2*lt),ln(r-R*1.12,.008));
float hd=abs(length((p-vec2(R*.98,-R*.5))*vec2(.9,1.))-R*.24)-R*.075;
c=mix(c,A*(.68+.25*lt),fill(hd));
c*=1.-.35*(1.-smoothstep(0.,.06,length(p-vec2(.03,-.04))-R))
*step(R,r);
c=mix(c,A*(.82+.2*lt),fill(r-R));
c=mix(c,A*(.62-.22*lt),fill(r-R*.9));
if(r<R*.84){float a=atan(p.y,p.x);
vec2 q=rot(u_a*1.+S(1)*(1.-r/R))*p/R;
float f=fbm(q*3.2+fbm(q*2.)*1.4);
vec3 coffee=mix(B*.5,B,sat(f*1.7-.4));
coffee=mix(coffee,C,smoothstep(.48,.72,f));
coffee=mix(coffee,B*.45,smoothstep(.55,.84,r/R));
coffee+=A*exp(-dot(p-vec2(-R*.34,R*.34),p-vec2(-R*.34,R*.34))*55.)*.35;
c=mix(c,coffee,fill(r-R*.84));}
for(int i=0;i<3;i++){float f=float(i);
float y=p.y;float x=(f-1.)*.14+.09*sin(y*5.-u_a*2.+f*2.)
+.05*sin(y*11.-u_a*3.+f);
float env=smoothstep(-.15,.2,y)*(1.-smoothstep(.45,1.,y));
float w=.025+.08*sat(y);
c+=A*exp(-pow((p.x-x)/w,2.))*env*S(2)*.3
*(.4+vn(vec2(y*7.-fract(T*3.)*21.,f))*.0+.6);}
return c;}`, pace: 0.5 },
{ id: "vinyl-record", name: "Spinning record", family: "objects",
  mood: ["bold", "editorial"],
  about: "A record turning, two fans of light standing on its grooves.",
  use: "Studios, music teachers, DJs, lounges and retro retail.",
  avoid: "Put no real label or artist on it.",
  colours: ["#f2ead9", "#d5623d", "#7aa3a6", "#141116"],
  names: ["Groove gleam", "Label", "Arm metal", "Floor"],
  sliders: [["Record size", 0.6, 0.95, 0.82], ["Groove light", 0.2, 1.6, 0.9],
    ["Label size", 0.2, 0.45, 0.33]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float R=S(0),r=length(p),a=atan(p.y,p.x);
c*=1.-.6*(1.-smoothstep(-.03,.14,length(p-vec2(.06,-.08))-R));
if(r<R){float g=vn(vec2(r*420.,2.))*.55+vn(vec2(r*90.,5.))*.45;
float fan=pow(abs(cos(a-2.2)),14.)+.6*pow(abs(cos(a-.5)),24.);
float wob=.9+.1*sin(a*1.+u_a*3.);
vec3 d=u_b*.55+A*fan*(.12+.4*g)*S(1)*wob+A*g*.03;
float band=step(.85,fract(r/R*3.3+.3));
d*=1.-.4*band;
c=mix(c,d,fill(r-R));}
c+=A*ln(r-R+.006,.003)*(.2+.6*sat(dot(normalize(p),vec2(-.6,.8))));
float lr=R*S(2);
float la=a+u_a;
vec3 lab=B*(.85+.15*cos(a-2.2));
lab=mix(lab,A*.9,ln(r-lr*.82,.004)+fill(length(
r*vec2(cos(la),sin(la))-vec2(lr*.55,0))-lr*.13));
lab=mix(lab,u_b,step(abs(sin(la*1.)),.08)*step(lr*.3,r)
*step(r,lr*.7)*step(cos(la),0.));
c=mix(c,lab,fill(r-lr));
c=mix(c,A*.7,fill(r-.022));
vec2 piv=vec2(R*.93,R*.78);
float sw=.05*sin(u_a*1.)*.3;
vec2 tip=piv+rot(sw)*(vec2(R*.52,R*.18)-piv);
vec2 el=mix(piv,tip,.72)+vec2(.02,-.03);
float arm=min(sg(p,piv,el),sg(p,el,tip))-.013;
c*=1.-.4*(1.-smoothstep(0.,.04,min(sg(p-vec2(.04,-.05),piv,el),
sg(p-vec2(.04,-.05),el,tip))-.015));
c=mix(c,C*(.75+.45*sat((p.y-p.x)*3.+.5)),fill(arm));
c=mix(c,C*.7,fill(length(p-piv)-.07));c=mix(c,A*.8,fill(length(p-piv)-.028));
c=mix(c,A*.85,fill(bx(rot(.5)*(p-tip),vec2(.045,.026))-.008));
return c;}`, pace: 0.4 },
{ id: "wind-turbines", name: "Turbine ridge", family: "objects",
  mood: ["calm", "precise"],
  about: "White turbines turning on layered ridges under a clear sky.",
  use: "Energy advisers, environmental and utility service firms.",
  avoid: "Never imply an environmental claim or real project.",
  colours: ["#eef2ee", "#6f9b95", "#f0b785", "#1b3142"],
  names: ["Turbine", "Land", "Horizon glow", "Upper sky"],
  sliders: [["Turbine height", 0.3, 0.8, 0.58],
    ["Blade length", 0.15, 0.4, 0.29],
    ["Ridge roll", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){float s=side();
vec3 c=mix(C,u_b*1.6,sat((p.y+.55)*.9));c=mix(c,u_b,sat(p.y*.9));
float cl=fl(p*vec2(.9,4.),vec2(.5,0.));
c=mix(c,A*.75,smoothstep(.6,.9,cl)*.22);
for(int i=0;i<3;i++){float f=float(i);
float h=-.42-f*.19+S(2)*.14*sin(p.x*(1.7-f*.3)+f*2.6);
float k=.55+f*.22;
for(int t=0;t<2;t++){float ft=float(t);
float x=s*asp()*.3*step(1.1,asp())+(ft-.5)*.85+(f-1.)*.31;
float base=-.42-f*.19+S(2)*.14*sin(x*(1.7-f*.3)+f*2.6);
vec2 hub=vec2(x,base+S(0)*k);
vec2 q=p-vec2(x,base);
float tw=abs(q.x)-.011*k*(1.5-q.y/(S(0)*k));
tw=max(tw,max(-q.y,q.y-S(0)*k));
vec2 b=p-hub;float r=length(b),a=atan(b.y,b.x);
float ang=a+u_a*1.+ft*1.1+f*.7;
float w=TAU/3.,aa=mod(ang+w*.5,w)-w*.5;
vec2 lq=r*vec2(cos(aa),sin(aa));
float L=S(1)*k;
float bl=abs(lq.y+.012*k*sin(lq.x/L*3.1))-.022*k*(1.-lq.x/L)*
smoothstep(0.,.06,lq.x);
bl=max(bl,max(-lq.x,lq.x-L));
float d=min(min(tw,bl),r-.02*k);
vec3 col=mix(C,A,.35+f*.3)*(.82+.2*sat(-q.x*90.+.5));
c=mix(c,col,fill(d));}
vec3 land=mix(mix(C,B,.55+f*.2),u_b,f*.4)*(1.-.25*sat((h-p.y)*2.));
c=mix(c,land,fill(p.y-h));}
return c;}`, pace: 0.5 }
];
