// Shader-a, a last set for particular trades.
import type { SpecA } from "./shader-a-spec";

export const TRADES_A: SpecA[] = [
{ id: "piano-keys", name: "Playing keys", family: "objects",
  mood: ["editorial", "playful"],
  about: "A sweep of piano keys in depth, pressing themselves in turn.",
  use: "Music schools, studios, recital venues and instrument shops.",
  avoid: "It plays no sound: never suggest that it does.",
  colours: ["#f4ecdc", "#c9844f", "#5d8d93", "#110d12"],
  names: ["Ivory", "Pressed glow", "Lid reflection", "Black"],
  sliders: [["Key width", 0.08, 0.2, 0.13], ["Press depth", 0, 1, 0.7],
    ["Curve", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
p=rot(-.16)*p*1.28;
float y=p.y+.06-S(2)*.32*p.x*p.x+.08;
float x=p.x*(1.+.18*y);
float w=S(0),k=floor(x/w),f=fract(x/w)-.5;
float run=sin(u_a*2.-k*.55)*sin(u_a+k*1.3);
float press=smoothstep(.45,.85,run)*S(1);
if(abs(p.x)>1.12)return c;
float yy=y+press*.035;
float white=bx(vec2(f*w,yy+.12),vec2(w*.47,.3))-.006;
c*=1.-.5*(1.-smoothstep(0.,.08,bx(vec2(p.x,y+.17),vec2(1.12,.32))));
vec3 ivory=A*(.62+.38*sat(.55-yy*.8))*(1.-.18*press);
ivory=mix(ivory,B,press*.45*sat(-yy*2.5));
ivory*=.9+.1*sat((.5-abs(f))*14.);
c=mix(c,ivory,fill(white));
float lip=bx(vec2(f*w,yy+.445),vec2(w*.47,.022));
c=mix(c,A*.36,fill(lip));
float bk=floor(x/w+.5),bf=fract(x/w+.5)-.5;
int m=int(mod(bk,7.));
if(m!=0&&m!=3){
float br=sin(u_a*2.-bk*.9+2.)*sin(u_a+bk*2.1);
float bp=smoothstep(.55,.9,br)*S(1);
float by=y+bp*.025;
float blk=bx(vec2(bf*w,by-.0),vec2(w*.3,.18))-.008;
c*=1.-.45*(1.-smoothstep(0.,.035,bx(vec2(bf*w-.014,by+.02),
vec2(w*.3,.18))));
vec3 ebony=u_b*1.4+C*.45*sat(-bf*3.)*sat(.6+by*2.);
ebony+=A*.12*ln(by+.13,.006)+B*bp*.35;
c=mix(c,ebony,fill(blk));}
c=mix(c,B*.55,fill(abs(y-.21)-.018));
c=mix(c,u_b*1.3+C*.25*exp(-pow((p.x-sin(u_a)*.8)*2.,2.)),
fill(max(.23-y,y-.62)));
return c;}`, pace: 0.6 },
{ id: "thread-spools", name: "Thread spools", family: "objects",
  mood: ["playful", "editorial"],
  about: "Reels of coloured thread unwinding into one flowing line.",
  use: "Tailors, abaya and kandura makers, fabric shops, repairs.",
  avoid: "Not for businesses unconnected with cloth or making.",
  colours: ["#d96a4f", "#3f8a86", "#e3b45c", "#1a1418"],
  names: ["Coral thread", "Teal thread", "Gold thread", "Table"],
  sliders: [["Spool size", 0.14, 0.3, 0.22], ["Thread wave", 0, 1, 0.55],
    ["Thread sheen", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
c*=.93+.13*vn(p*vec2(90.,7.));
float s=S(0);
for(int i=0;i<3;i++){float f=float(i);
vec3 col=i==0?A:i==1?B:C;
vec2 o=vec2((f-1.)*s*2.5,i==1?.26:.12);
float x0=o.x,y1=o.y-s*.7;
float t=sat((y1-p.y)/(y1+.95));
float wx=x0+S(1)*.26*sin(t*7.-u_a+f*2.)*t+(1.-f)*.34*t*t;
float d=abs(p.x-wx)/sqrt(1.+pow(S(1)*1.2*cos(t*7.-u_a+f*2.),2.))
-.0055;
if(p.y<y1)c=mix(c,col*(.8+.25*sin(t*220.-u_a*6.)),fill(d));
vec2 q=(p-o)/s;
c*=1.-.45*(1.-smoothstep(0.,.3,bx(q-vec2(.16,-.12),vec2(.72,.95))));
float body=bx(q,vec2(.62,.72))-.05;
if(body<px()/s){float round=sqrt(sat(1.-pow(q.x/.68,2.)));
float wind=.5+.5*sin((q.y+q.x*.09)*62.+fract(T)*TAU*4.);
vec3 th=col*(.28+.72*round)*(.86+.18*wind);
th+=vec3(1.)*pow(sat(1.-abs(q.x+.25)*2.6),2.)*.2*S(2)*(.6+.4*wind);
c=mix(c,th,fill(body*s));}
for(float k=-1.;k<2.;k+=2.){
float cap=bx(q-vec2(0,k*.86),vec2(.78,.09))-.055;
vec3 wd=vec3(.62,.43,.26)*(.55+.55*sat((q.y-k*.86)*4.+.5))
*(.85+.25*vn(q*vec2(3.,30.)));
c=mix(c,wd,fill(cap*s));}
float e=length((q-vec2(0,.93))*vec2(1.,3.6));
c=mix(c,u_b*.8,fill((e-.2)*s*.3));}
return c;}`, pace: 0.5 },
{ id: "market-shades", name: "Parasols above", family: "objects",
  mood: ["playful", "calm"],
  about: "Parasols seen from above, slowly turning over a paved square.",
  use: "Markets, pop-ups, beach services, outdoor cafes and fairs.",
  avoid: "Not for indoor or formal businesses.",
  colours: ["#e96f4c", "#2f8583", "#efd9a7", "#3a2e2c"],
  names: ["Coral canvas", "Teal canvas", "Cream canvas", "Paving"],
  sliders: [["Parasol size", 0.16, 0.34, 0.25], ["Spin", 0, 1, 0.5],
    ["Sun angle", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){
vec2 g=p/.16;g.x+=mod(floor(g.y),2.)*.5;
vec3 c=u_b*(.85+.3*h21(floor(g)))+(vn(p*60.)-.5)*.05;
c*=1.-.25*max(ln(fract(g.x)-.5,.46)*0.,step(.47,abs(fract(g.y)-.5)));
float R=S(0),cell=R*2.25;
vec2 id=floor(p/cell+.5);
vec2 sd=vec2(.5+S(2)*.5,-.8)*R*.55;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=id+vec2(x,y);
vec2 o=i*cell+(h22(i)-.5)*R*.45;
float r=R*(.78+.3*h21(i+3.));
float sh=length(p-o-sd)-r*.95;
c*=1.-.45*(1.-smoothstep(-.02,.05,sh));}
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=id+vec2(x,y);
vec2 o=i*cell+(h22(i)-.5)*R*.45;
float r=R*(.78+.3*h21(i+3.));
vec2 q=p-o;float l=length(q);
if(l>r*1.1)continue;
float a=atan(q.y,q.x)+S(1)*(mod(i.x+i.y,2.)<.5?1.:-1.)
*sin(u_a+h21(i)*3.)*.9;
float n=8.,w=TAU/n,k=floor(a/w);
float aa=a-(k+.5)*w;
float ed=r*cos(w*.5)/cos(aa)*(1.-.07*(1.-pow(aa/(w*.5),2.)));
float h=h21(i+9.);
vec3 main_=h<.34?A:h<.67?B:C;
vec3 col=mod(k,2.)<.5?main_:mix(main_,C,h<.67?.85:.0)*(h<.67?1.:.82);
float an=(k+.5)*w-(a-atan(q.y,q.x));
col*=.68+.42*sat(cos(an-2.2+S(2)*.8));
col*=.88+.16*smoothstep(0.,r,l);
col*=1.-.25*smoothstep(.02,0.,(w*.5-abs(aa))*l);
c=mix(c,col,fill(l-ed));
c=mix(c,C*1.1,fill(l-r*.07));}
return c;}`, calm: 0.9, pace: 0.5 },
{ id: "bicycle-wheel", name: "Turning wheel", family: "work",
  mood: ["precise", "editorial"],
  about: "A spoked wheel and chainring turning, spokes catching light.",
  use: "Cycle shops, delivery riders, repair and sports clubs.",
  avoid: "Show it as mood: it is not any maker's product.",
  colours: ["#e6ebee", "#8d9aa4", "#e47b3f", "#101318"],
  names: ["Gleam", "Alloy", "Accent", "Workshop"],
  sliders: [["Wheel size", 0.55, 0.95, 0.8], ["Spoke count", 16, 40, 28],
    ["Gleam", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float r=length(p),a=atan(p.y,p.x);
c*=1.-.6*exp(-pow((p.y+1.06)*10.,2.)-p.x*p.x*2.);
float spin=fract(T)*TAU*.5;
float lt=pow(abs(cos(a-2.1)),10.);
float n=floor(S(1)*.5)*2.;
for(int s=0;s<2;s++){float fs=float(s);
float an=a-spin+fs*TAU/n*.5;
float w=TAU/n*2.,k=mod(an,w)-w*.5;
float off=(fs<.5?1.:-1.)*asin(clamp(.13/max(r,.14),-1.,1.));
float d=abs(sin(k-off+asin(.13/.86)*(fs<.5?1.:-1.)))*r;
float sp=fill(d-.0032)*step(.14,r)*step(r,.86);
c=mix(c,B*(.55+.35*fs)+A*lt*S(2)*.6,sp);}
float tyre=abs(r-.96)-.045;
vec3 tc=u_b*.6+B*.12+B*.1*step(.5,fract((a-spin)*24./TAU*3.))
*step(.97,r);
c=mix(c,tc,fill(tyre));
float rim=abs(r-.885)-.028;
c=mix(c,B*.55+A*(lt*.7*S(2)+.12*sat(dot(normalize(p),vec2(-.6,.8)))),
fill(rim));
c=mix(c,C,ln(r-.925,.006));
c=mix(c,A*.8,fill(length(p-.885*vec2(cos(spin-1.2),sin(spin-1.2)))
-.016));
float th=a-spin*2.;
float cog=r-(.27+.014*smoothstep(-.3,.3,sin(th*40.)));
float holes=length(r*vec2(cos(mod(th,TAU/5.)-TAU/10.),
sin(mod(th,TAU/5.)-TAU/10.))-vec2(.17,0))-.062;
c=mix(c,B*(.5+.2*sin(r*240.))+A*lt*.4*S(2),fill(max(cog,-holes)));
c=mix(c,B*.8,fill(r-.085));c=mix(c,A*.75,fill(r-.038));
vec2 crank=.3*vec2(cos(spin*2.),sin(spin*2.));
c=mix(c,C*.85,fill(sg(p,vec2(0),crank)-.026));
c=mix(c,u_b*1.8,fill(bx(p-crank,vec2(.085,.026))-.012));
return c;}`, pace: 0.5 },
{ id: "house-cutaway", name: "Lit home", family: "work",
  mood: ["calm", "playful"],
  about: "A small isometric home with rooms lighting through dusk.",
  use: "Home services, smart homes, cleaning, AC and maintenance.",
  avoid: "A sample house: never show it as a listing.",
  colours: ["#ffd08a", "#b9785c", "#6c8f92", "#121521"],
  names: ["Window light", "Walls", "Roof and garden", "Dusk"],
  sliders: [["House size", 0.3, 0.55, 0.44], ["Lit share", 0.2, 1, 0.7],
    ["Palm sway", 0, 1, 0.5]],
  body: `float palm(vec3 q){vec3 o=q-vec3(-.85,0,.6);
float h=sat(o.y/1.1);
float sw=(.05+S(2)*.22)*sin(u_a+.6)*h*h+.1*h*h;
o.x-=sw;
float trunk=max(length(o.xz)-.04+.012*h,abs(o.y-.55)-.55)*.8;
vec3 t=o-vec3(0,1.1,0);float a=atan(t.z,t.x),r=length(t.xz);
float w=TAU/7.,aa=mod(a+w*.5,w)-w*.5;
vec2 f=r*vec2(cos(aa),sin(aa));
float droop=t.y-.34*f.x+.85*f.x*f.x+S(2)*.06*sin(u_a*2.+a)*f.x;
float leaf=max(abs(droop)-.012,abs(f.y)-.085*sin(sat(f.x/.5)*3.14));
leaf=max(leaf,f.x-.5)*.6;
return min(trunk,leaf);}
float map(vec3 q){
float body=sbox(q-vec3(0,.34,0),vec3(.62,.34,.46),.008);
float up=sbox(q-vec3(-.2,.86,0),vec3(.42,.2,.46),.008);
float roof=sbox(q-vec3(-.2,1.09,0),vec3(.46,.035,.5),.006);
float ter=sbox(q-vec3(.42,.72,0),vec3(.2,.035,.46),.006);
float ground=sbox(q-vec3(0,-.07,0),vec3(1.15,.07,.95),.02);
float pool=sbox(q-vec3(.35,.0,.7),vec3(.38,.04,.16),.01);
float home=max(min(min(min(body,up),min(roof,ter)),ground),-pool);
return min(home,palm(q));}
vec3 scene(vec2 p){p=stage(p)/(S(0)*2.1);
vec3 ro=vec3(3.2,2.6,3.6),ta=vec3(0,.45,0);
vec3 rd=ray(p*.62,ro,ta,1.9);
float t;bool hit;MARCH(ro,rd,t,hit,10.,90)
vec3 col=bgg(p*.5);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 l=normalize(vec3(-.3,.8,.6));
float sh=1.,s=.03;for(int i=0;i<20;i++){float h=map(q+l*s);
sh=min(sh,8.*h/s);s+=clamp(h,.02,.15);if(s>1.5)break;}sh=sat(sh);
vec3 base=B*.85;
if(q.y>1.05||(abs(q.y-.72)<.05&&q.x>.21))base=C*.7;
if(q.y<.004){base=C*.35;
if(abs(q.x-.35)<.38&&abs(q.z-.7)<.16){
base=C*(.8+.25*vn(q.xz*14.+lp(.6)));}}
vec3 c=base*(.22+.14*n.y+.7*sat(dot(n,l))*sh);
if(palm(q)<.01)c=C*(.3+.6*sat(dot(n,l)))+A*.08;
float face=abs(n.z)>.8?q.x:q.z;
if(abs(n.y)<.3&&q.y>.08&&q.y<1.&&palm(q)>.02){
vec2 g=vec2(face*3.6+.5,q.y*2.9);vec2 gi=floor(g),gf=abs(fract(g)-.5);
float win=step(gf.x,.3)*step(gf.y,.28);
float on=smoothstep(-.2,.2,sin(u_a+h21(gi+floor(abs(n.x)*2.))*TAU)
+S(1)*2.-1.);
float mull=step(.02,gf.x)*step(.015,gf.y);
c=mix(c,mix(C*.25,A*(.85+.2*fract(g.y)),on),win*mull);
c=mix(c,u_b*1.4,win*(1.-mull));}
c+=A*.12*exp(-length(q-vec3(.62,.2,.1))*3.)*S(1);
return mix(c,u_b,smoothstep(1.,1.8,length(q.xz)));}
`, pace: 0.5 },
{ id: "citrus-slices", name: "Cut citrus", family: "food",
  mood: ["playful", "bold"],
  about: "Backlit citrus wheels turning, juice cells glowing through.",
  use: "Juice bars, grocers, caterers and summer food offers.",
  avoid: "Not for businesses that serve no food or drink.",
  colours: ["#ffb13b", "#e8543c", "#c9d94f", "#17241f"],
  names: ["Orange", "Grapefruit", "Lime", "Leaf shade"],
  sliders: [["Fruit size", 0.3, 0.62, 0.48], ["Segments", 7, 13, 10],
    ["Backlight", 0.4, 1.5, 1]],
  body: `vec4 wheel(vec2 p,float R,float n,float rot_,vec3 tint){
float r=length(p)/R;if(r>1.02)return vec4(0);
float a=atan(p.y,p.x)+rot_,w=TAU/n,k=floor(a/w);
float aa=a-(k+.5)*w;
float edge=(w*.5-abs(aa))*r;
vec3 rind=tint*(.9+.2*vn(p*90.));
vec3 pith=mix(vec3(1.,.95,.82),tint,.18);
vec3 col=rind;
col=mix(col,pith,fill((r-.9)*R));
float seg=max((r-.83)*R,(.035-edge)*R);
seg=max(seg,(.13-r)*R);
vec2 cell=vec2(aa*14./w*w*2.2,r*9.-abs(aa)*2.);
float juice=vn(vec2(aa*26.+k*7.,r*7.));
float fine=vn(vec2(aa*60.,r*24.+k));
vec3 flesh=tint*(.72+.5*juice)+vec3(.9,.8,.5)*pow(fine,3.)*.4;
flesh*=.82+.3*r;
col=mix(col,flesh,fill(seg-.004));
col*=.6+.45*S(2)*(.85+.15*sin(u_a+a));
return vec4(col,fill((r-1.)*R));}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float R=S(0),n=floor(S(1));
c+=A*.1*S(2)*exp(-dot(p,p)*1.6);
vec2 o[3]=vec2[3](vec2(-.06,.1),vec2(.5,-.34),vec2(-.56,-.36));
float rs[3]=float[3](1.,.66,.52);
for(int i=0;i<3;i++){float f=float(i);
vec2 q=p-o[i]-.025*vec2(sin(u_a+f*2.),cos(u_a+f));
c*=1.-.45*(1.-smoothstep(-.02,.08,length(q-vec2(.05,-.07))-R*rs[i]));
vec4 w=wheel(q,R*rs[i],n-f,(i==1?-1.:1.)*u_a*.25*0.
+(i==1?-1.:1.)*fract(T)*TAU/(n-f),i==0?A:i==1?B:C);
c=mix(c,w.rgb,w.a);}
return c;}` },
{ id: "chess-board", name: "Chess study", family: "objects",
  mood: ["editorial", "quiet"],
  about: "Turned pieces on a polished board, the view slowly circling.",
  use: "Strategy consultancies, planning, clubs and advisers.",
  avoid: "Avoid if the page is not about judgement or planning.",
  colours: ["#f0e2c4", "#8b4f37", "#7aa0a8", "#100d10"],
  names: ["Light wood", "Dark wood", "Cool lamp", "Room"],
  sliders: [["View height", 1.2, 3.4, 2.1], ["View sway", 0, 0.8, 0.35],
    ["Polish", 0, 1, 0.6]],
  body: `float piece_(vec3 q,float h){
float r=length(q.xz);float y=q.y;
float prof=.17-.09*smoothstep(0.,.16,y)+.035*exp(-pow((y-.17)*26.,2.));
prof-=.03*smoothstep(.2,h*.8,y);
prof+=.045*exp(-pow((y-h*.82)*22.,2.));
float body=max(r-prof,max(-y,y-h*.86))*.7;
float head=length(q-vec3(0,h,0))-.085;
return min(body,head);}
float map(vec3 q){float d=q.y;
d=min(d,piece_(q-vec3(0,0,0),.72));
d=min(d,piece_(q-vec3(-.5,0,.5),.42));
d=min(d,piece_(q-vec3(.5,0,.0),.5));
d=min(d,piece_(q-vec3(-.5,0,-.5),.42));
d=min(d,piece_(q-vec3(1.,0,-.5),.6));
return d;}
vec3 scene(vec2 p){p=stage(p);
float an=.75+S(1)*sin(u_a);
vec3 ro=vec3(sin(an)*3.2,S(0),cos(an)*3.2),rd=ray(p,ro,vec3(0,.28,0),2.4);
float t;bool hit;MARCH(ro,rd,t,hit,9.,110)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 l=normalize(vec3(-.6,.7,.3));
float sh=1.,s=.03;for(int i=0;i<24;i++){float h=map(q+l*s);
sh=min(sh,7.*h/s);s+=clamp(h,.02,.15);if(s>2.)break;}sh=sat(sh);
bool board=q.y<.02;
vec3 base;
if(board){vec2 g=floor(q.xz*2.+.5);
base=mod(g.x+g.y,2.)<.5?A*.6:B*.45;
base*=.88+.2*vn(q.xz*vec2(5.,60.));
if(max(abs(q.x),abs(q.z))>1.75)base=B*.22;}
else base=(q.x>.25||q.z<-.25)?B*.75:A*.9;
vec3 r=reflect(rd,n);
vec3 c=base*(.18+.14*n.y+.85*sat(dot(n,l))*sh);
c+=C*pow(sat(dot(r,normalize(vec3(.6,.6,-.3)))),16.)*.6*S(2);
c+=A*pow(sat(dot(r,l)),40.)*S(2)*sh*.7;
if(board){float m=map(q+r*.3);c=mix(c,A*.4,sat(1.-m*9.)*.25*S(2));}
return mix(c,u_b,smoothstep(1.3,2.9,length(q.xz)));}` },
{ id: "paper-planes", name: "Paper planes", family: "motion",
  mood: ["playful", "calm"],
  about: "Paper planes looping across the sky, dotted paths behind.",
  use: "Messaging, newsletters, schools, travel desks and couriers.",
  avoid: "Not where a serious, formal tone is needed.",
  colours: ["#f7f1e1", "#e58a55", "#8ab8bd", "#1c2c45"],
  names: ["Paper", "Trail", "High air", "Sky"],
  sliders: [["Plane size", 0.1, 0.26, 0.18], ["Loop width", 0.3, 1, 0.7],
    ["Trail length", 0.2, 1, 0.6]],
  body: `vec2 way(float t,float f){float W=S(1);
return vec2(W*sin(t+f*2.1)+.16*sin(t*3.+f),
.34*sin(t*2.+f*1.3)+(f-1.)*.3);}
vec3 scene(vec2 p){p=stage(p);
vec3 c=mix(u_b,mix(u_b,C,.4),sat(.3-p.y*.7));
float cl=fl(p*vec2(1.1,2.2),vec2(.5,0.));
c=mix(c,C*.7,smoothstep(.55,.9,cl)*.25);
for(int i=0;i<3;i++){float f=float(i);
float t=u_a*(i==1?-1.:1.)+f*1.7;
float dir=i==1?-1.:1.;
float len=S(2)*2.6;
for(int k=2;k<44;k++){float u=float(k)/44.;
vec2 a=way(t-dir*u*len,f);
float on=step(.5,fract(u*14.));
c=mix(c,B,fill(length(p-a)-.0055)*(1.-u)*(.4+.6*on));}
vec2 o=way(t,f),v=way(t+dir*.04,f)-o;
float an=atan(v.y,v.x);
float s=S(0)*(i==0?1.:.7);
vec2 q=rot(an)*(p-o)/s;
float bank=.75+.25*sin(t*2.+f);
q.y/=bank;
float upper=max(max(-q.y,q.y-.55*(1.-q.x)),max(-1.-q.x,q.x-1.));
float lower=max(max(q.y,-q.y-.38*(1.-q.x)),max(-.85-q.x,q.x-1.));
float keel=max(max(q.y+.02,-q.y-.2*(.9-q.x)),max(-.55-q.x,q.x-.7));
c*=1.-.3*(1.-smoothstep(0.,.3,min(upper,lower)+.0))*0.;
c=mix(c,A,fill(upper*s*bank));
c=mix(c,A*.74,fill(lower*s*bank));
c=mix(c,A*.52,fill(keel*s*bank));}
return c;}`, pace: 0.45 },
{ id: "spice-mounds", name: "Spice mounds", family: "food",
  mood: ["bold", "calm"],
  about: "Heaps of spice in brass bowls under a warm moving lamp.",
  use: "Spice traders, grocers, restaurants and souk retailers.",
  avoid: "Not a picture of real stock or a real stall.",
  colours: ["#d9971f", "#a8331f", "#6d7a2e", "#1b110d"],
  names: ["Turmeric", "Chilli", "Herbs", "Dark table"],
  sliders: [["Bowl size", 0.22, 0.42, 0.32], ["Heap height", 0.3, 1.2, 0.8],
    ["Lamp sweep", 0, 1, 0.65]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
c*=.9+.2*vn(p*vec2(6.,80.));
float R=S(0);
vec3 L=normalize(vec3(-.55+S(2)*sin(u_a),.55+.3*S(2)*cos(u_a),.65));
vec2 o[5]=vec2[5](vec2(-.04,.04),vec2(.62,.3),vec2(-.66,.24),
vec2(.44,-.46),vec2(-.42,-.5));
float rs[5]=float[5](1.,.72,.7,.76,.68);
for(int i=0;i<5;i++){
vec2 q=p-o[i];float Rr=R*rs[i];
vec2 sh=q+L.xy*.07;
c*=1.-.55*(1.-smoothstep(-.02,.06,length(sh)-Rr));
float r=length(q)/Rr;if(r>1.03)continue;
vec3 brass=vec3(.78,.57,.24);
vec2 nr=q/max(length(q),1e-4);
float rl=dot(nr,L.xy);
vec3 rim=brass*(.3+.55*sat(rl*.9+.3))+vec3(1.,.9,.6)*pow(sat(rl),8.)*.5;
float inner=dot(-nr,L.xy);
if(r<.86)rim=brass*(.18+.3*sat(inner+.3));
c=mix(c,rim,fill((r-1.)*Rr));
float grain=vn(q*130.)*.6+vn(q*55.)*.4;
vec3 sp=i==0?A:i==1?B:i==2?C:i==3?mix(A,B,.55):mix(C,u_b,.45);
float hr=r/.8+(vn(q*14.+float(i))-.5)*.18;
if(hr<1.){float slope=S(1)*(1.1+grain*.5);
vec3 n=normalize(vec3(nr*slope*smoothstep(0.,.2,r),1.));
n=normalize(n+vec3(vn(q*70.)-.5,vn(q*70.+9.)-.5,0.)*.9);
vec3 col=sp*(.28+.95*sat(dot(n,L)))*(.75+.55*grain);
c=mix(c,col,fill((hr-1.)*Rr*.8));}}
return c;}`, calm: 0.82 },
{ id: "ferris-wheel", name: "Fair wheel", family: "motion",
  mood: ["playful", "bold"],
  about: "A great wheel turning against dusk, cabins hanging level.",
  use: "Family entertainment, fairs, seasons and weekend events.",
  avoid: "An invented ride: never present it as a real attraction.",
  colours: ["#ffd68a", "#e0655a", "#5fb0b0", "#161636"],
  names: ["Lamps", "Coral cabins", "Teal cabins", "Dusk"],
  sliders: [["Wheel size", 0.45, 0.82, 0.66], ["Cabins", 8, 18, 12],
    ["Lamp glow", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p);
vec3 c=mix(B*.55,u_b,sat((p.y+.85)*.75));
vec2 g=p*17.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*240.)*step(.94,h21(id+2.))*.4*sat(p.y+.2);
float R=S(0),n=floor(S(1));
vec2 q=p-vec2(0,.08);float r=length(q),a=atan(q.y,q.x);
float spin=fract(T)*TAU/n*2.;
vec3 steel=u_b*.6+C*.38;
float leg=min(sg(p,vec2(0,.08),vec2(-.34,-.92)),
sg(p,vec2(0,.08),vec2(.34,-.92)))-.02;
c=mix(c,steel*.8,fill(leg));
float w=TAU/n,aa=mod(a-spin+w*.5,w)-w*.5;
float spoke=abs(sin(aa))*r-.0042;
c=mix(c,steel,fill(max(spoke,r-R)));
c=mix(c,steel,ln(r-R,.008)+ln(r-R*.78,.0035));
float lw=TAU/(n*6.),la=mod(a-spin,lw)-lw*.5;
float lamp=length(vec2(la*r,r-R));
float chase=.55+.45*sin(u_a*4.-floor((a-spin)/lw)*.9);
c+=A*(fill(lamp-.008)+exp(-lamp*70.)*.45*S(2))*chase;
for(int i=0;i<18;i++){if(float(i)>=n)break;
float an=float(i)*w+spin;
vec2 o=vec2(0,.08)+R*vec2(cos(an),sin(an));
vec2 d=p-o-vec2(.007*sin(u_a*2.+float(i)),-.055);
float cab=bx(d,vec2(.034,.028))-.016;
vec3 col=mod(float(i),2.)<.5?B:C;
col*=.75+.35*sat(.5+d.y*14.);
c=mix(c,u_b*.7,fill(sg(p,o,o+vec2(0,-.04))-.003));
c=mix(c,col,fill(cab));
c=mix(c,A,fill(bx(d,vec2(.022,.009))));}
c=mix(c,A,fill(r-.026));
float skyl=-.82+.05*floor(vn(vec2(floor(p.x*14.),2.))*4.)*.5;
c=mix(c,u_b*.45,fill(p.y-skyl));
return c;}`, calm: 0.85, pace: 0.45 }
];
