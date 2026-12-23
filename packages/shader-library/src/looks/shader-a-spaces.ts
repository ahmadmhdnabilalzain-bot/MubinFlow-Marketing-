// Shader-a, journeys, weather and places of work.
import type { SpecA } from "./shader-a-spec";

export const SPACES_A: SpecA[] = [
{ id: "star-warp", name: "Star passage", family: "sky",
  mood: ["bold", "calm"],
  about: "Stars streaming past in depth as if moving through space.",
  use: "Launches, ambition, gaming halls and astronomy clubs.",
  avoid: "Not behind long reading; the motion pulls the eye.",
  colours: ["#eef2ff", "#d99a63", "#5f8fb0", "#070914"],
  names: ["White stars", "Warm stars", "Cool stars", "Space"],
  sliders: [["Star share", 0.2, 1, 0.6], ["Trail length", 0.02, 0.4, 0.16],
    ["Nebula", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){vec2 q=p-vec2(side()*asp()*.3
*step(1.1,asp()),step(asp(),1.1)*-.25);
float r=length(q),a=atan(q.y,q.x);
vec3 c=u_b;
float neb=fbm(q*1.8+vec2(S(10),0.))*exp(-r*r*.8);
c+=C*smoothstep(.25,.7,neb)*S(2)*.55+B*sat(neb-.45)*S(2)*.9;
for(int l=0;l<4;l++){float fl_=float(l);
float n=70.+fl_*35.;float k=floor((a/TAU+.5)*n);
float h=h21(vec2(k,fl_));if(h>S(0))continue;
float t=fract(h21(vec2(k,fl_+7.))+fract(T)*(1.+mod(fl_,2.)));
float d=t*t*2.4;
float da=abs((a/TAU+.5)*n-k-.5)/n*TAU*r;
float len=S(1)*t*t*1.4;
float along=sat((r-(d-len))/max(len,.005));
float on=step(d-len,r)*step(r,d);
float w=.0012+.0035*t;
vec3 col=h21(vec2(k,3.))<.6?A:h21(vec2(k,4.))<.5?B:C;
c+=col*fill(da-w*.6)*on*along*t*1.3;
c+=col*exp(-length(vec2(da,r-d))/(w*1.5))*t*.6;}
return c;}`, pace: 0.6 },
{ id: "wadi-canyon", name: "Wadi walls", family: "landscape",
  mood: ["bold", "quiet"],
  about: "A walk into a narrow rock valley with banded walls in sun.",
  use: "Adventure tours, hiking, geology and UAE nature trips.",
  avoid: "Invented rock: never pass it off as a named wadi.",
  colours: ["#f2b27a", "#a5502f", "#9cc3d5", "#1d0f0e"],
  names: ["Sunlit rock", "Banded rock", "Sky", "Shadow rock"],
  sliders: [["Valley width", 0.4, 1.3, 0.8], ["Rock roughness", 0.1, 0.8, 0.45],
    ["Banding", 1, 9, 4]],
  body: `float map(vec3 q){float z=q.z-fract(T)*8.;
float bend=sin(z*.785)*.45;
float n=vn(vec2(z*1.571+0.,q.y*2.4))*.0;
float zz=mod(z,8.);
n=vn(vec2(zz*2.,q.y*2.))+.5*vn(vec2(zz*5.,q.y*6.));
float w=S(0)+(n-.75)*S(1)+q.y*.22;
float wall=w-abs(q.x-bend);
float floor_=q.y+.9-vn(vec2(q.x*3.,zz*2.))*.12;
return min(wall,floor_)*.6;}
vec3 scene(vec2 p){p.x-=side()*min(asp(),2.)*.22;
float off=sin(-fract(T)*8.*.785)*.45;
vec3 ro=vec3(off,.1,0),ta=vec3(sin((3.-fract(T)*8.)*.785)*.45,.4,3);
vec3 rd=ray(p,ro,ta,1.3);
float t;bool hit;MARCH(ro,rd,t,hit,14.,110)
vec3 sky=mix(C,vec3(1.,.95,.86),exp(-max(rd.y,0.)*3.));
if(!hit)return sky;
vec3 q=ro+rd*t,n;NRM(q,n)
float band=vn(vec2(q.y*S(2)*2.+vn(vec2(mod(q.z-fract(T)*8.,8.),1.))*.6,2.));
vec3 base=mix(B,A,smoothstep(.35,.65,band));
vec3 l=normalize(vec3(.55,.75,.2));
float sun=sat(dot(n,l))*smoothstep(-.5,.9,q.y);
vec3 c=mix(u_b,base*.55,.35+.4*sat(q.y+.6))+base*sun*.85;
return mix(c,sky*.8,smoothstep(3.,13.,t));}`, pace: 0.3 },
{ id: "sponge-cube", name: "Hollow cube", family: "solids",
  mood: ["precise", "bold"],
  about: "A cube cut again and again into smaller hollows, turning.",
  use: "Modular software, research, structures and storage ideas.",
  avoid: "Not for soft or natural products.",
  colours: ["#eee3cc", "#3e8185", "#dd7d4c", "#0d1114"],
  names: ["Outer faces", "Inner faces", "Deep glow", "Backdrop"],
  sliders: [["Cube size", 0.5, 0.85, 0.68], ["Cut depth", 1, 4, 3],
    ["Inner glow", 0, 1.5, 0.7]],
  body: `float map(vec3 q){q.xz*=rot(u_a*.25*0.+.6*sin(u_a)+.7);
q.yz*=rot(.55);float s=S(0);
float d=sbox(q,vec3(s),.01);
float sc=1.;vec3 z=q/s;
for(int i=0;i<4;i++){if(float(i)>=floor(S(1)))break;
vec3 a=mod(z*sc+1.,2.)-1.;sc*=3.;
vec3 r=abs(1.-3.*abs(a));
float c=(min(max(r.x,r.y),min(max(r.y,r.z),max(r.z,r.x)))-1.)/sc;
d=max(d,c*s);}
return d;}
vec3 scene(vec2 p){p=stage(p);
vec3 ro=vec3(0,0,3.5),rd=ray(p,ro,vec3(0),2.3);
float t;bool hit;MARCH(ro,rd,t,hit,6.,120)
vec3 col=bgg(p);if(!hit)return col;
vec3 q=ro+rd*t,n;NRM(q,n)
vec3 w=q;w.xz*=rot(.6*sin(u_a)+.7);w.yz*=rot(.55);
vec3 aw=abs(w)/S(0);float depth=1.-max(aw.x,max(aw.y,aw.z));
float ao=sat(map(q+n*.07)/.05+.2);
vec3 base=mix(A,B,smoothstep(.0,.12,depth));
vec3 c=lit(n,rd,base,ao)*(.4+.6*ao);
c+=C*smoothstep(.05,.6,depth)*S(2)*(.8+.2*sin(u_a*2.));
return c;}` },
{ id: "ring-tunnel", name: "Ribbed tube", family: "motion",
  mood: ["bold", "playful"],
  about: "A flight down a bending ribbed tube, lamps passing by.",
  use: "Pipes and ducting trades, gaming, events and countdowns.",
  avoid: "Avoid for calm health or care pages.",
  colours: ["#ffd9a6", "#2f6f73", "#b65440", "#0b0d12"],
  names: ["Lamps", "Teal ribs", "Red ribs", "Far dark"],
  sliders: [["Ribs", 2, 8, 4], ["Bend", 0, 1, 0.55],
    ["Lamp glow", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p.x-=side()*asp()*.25*step(1.1,asp());
vec2 bend=S(1)*vec2(sin(u_a),cos(u_a)*.6)*.45;
float r=length(p);
p-=bend*exp(-r*2.4);r=length(p)+1e-3;
float a=atan(p.y,p.x);
float z=.55/r;
float v=z*S(0)*.5+fract(T)*4.;
float k=floor(v),f=fract(v);
float tube=sqrt(sat(1.-pow(f*2.-1.,2.)));
vec3 base=mod(k,4.)<.5?C:B;
float side_=.55+.45*cos(a-2.+.4*sin(v*1.57));
vec3 c=base*(.16+.84*tube*side_);
c+=A*pow(tube,14.)*pow(side_,6.)*.35;
float ang=a/TAU*8.+.5;
float lamp=exp(-pow((fract(ang)-.5)*14.,2.)-pow((f-.5)*8.,2.))
*step(mod(k,4.),1.5)*step(.5,mod(k,2.));
c+=A*lamp*S(2);
c*=exp(-z*.33);
c=mix(u_b,c,sat(r*3.4));
return c+A*exp(-r*11.)*.25*S(2);}`, calm: 0.85, pace: 0.5 },
{ id: "cloud-sea", name: "Above the clouds", family: "sky",
  mood: ["calm", "quiet"],
  about: "A sea of cloud seen from above, sun low on the horizon.",
  use: "Airlines' suppliers, travel, events and hopeful openings.",
  avoid: "Not for businesses rooted in a shop or a street.",
  colours: ["#ffd8a8", "#c98a8f", "#fff2df", "#27325c"],
  names: ["Cloud light", "Cloud shade", "Sun", "High sky"],
  sliders: [["Cloud cover", 0, 1, 0.6], ["Sun height", 0, 0.5, 0.16],
    ["Billow", 0.5, 2, 1.1]],
  body: `float dens(vec2 q){return fbm(q*S(2))*.75+fbm(q*S(2)*3.1)*.25;}
vec3 scene(vec2 p){float hz=.02;
vec2 sun=vec2(side()*asp()*.35,hz+S(1));
vec3 sky=mix(mix(A,B,.45),u_b,smoothstep(0.,.75,p.y-hz));
sky+=C*(fill(length(p-sun)-.09)+exp(-length(p-sun)*6.)*.45);
if(p.y>hz)return sky;
float d=hz-p.y+.045;
vec2 q=vec2(p.x/d*.45,.45/d);
q.y+=fract(T)*0.;
vec2 m=lp(.55);
float h=dens(q+m),hs_=dens(q+m+vec2((sun.x-p.x)*.1,.16));
float cov=smoothstep(.62-S(0)*.3,.76-S(0)*.2,h);
float lit_=sat(.5+(h-hs_)*4.);
vec3 cloud=mix(B*.75,A,lit_);
vec3 gap=mix(u_b,B*.6,.25);
vec3 c=mix(gap,cloud,cov);
c=mix(c,mix(A,C,.4),exp(-d*7.));
c+=C*exp(-pow((p.x-sun.x)*2.5,2.))*exp(-d*3.)*.2;
return c;}`, calm: 0.82 },
{ id: "rain-glass", name: "Rain on glass", family: "weather",
  mood: ["quiet", "editorial"],
  about: "Drops beading and running on a window before city lights.",
  use: "Indoor venues, cafes, car detailing and waterproofing.",
  avoid: "Rain is rare in the UAE: use for its subject, not place.",
  colours: ["#f4b56a", "#4d7fa0", "#c8607a", "#0d1320"],
  names: ["Amber city", "Blue city", "Rose city", "Night"],
  sliders: [["Drop size", 0.1, 0.36, 0.22], ["Drop share", 0.2, 1, 0.45],
    ["Fog", 0, 1, 0.55]],
  body: `vec3 city(vec2 p,float soft){vec3 c=mix(u_b*1.8,u_b,sat(p.y+.5));
for(int i=0;i<26;i++){float f=float(i);vec2 h=h22(vec2(f,2.));
vec2 o=vec2((h.x-.5)*asp()*2.2,-.55+h.y*h.y*.9);
float R=.05+.07*h21(vec2(f,5.));
vec3 col=h21(vec2(f,9.))<.5?A:h21(vec2(f,8.))<.6?B:C;
float d=length(p-o);
c+=col*(1.-smoothstep(R*(1.-soft),R*(1.+soft),d))*.3;}
return c;}
vec3 scene(vec2 p){
vec3 c=mix(city(p,.85),u_b+B*.12,S(2)*.45);
for(int l=0;l<2;l++){float fl_=float(l);
float s=S(0)*(1.-fl_*.45);
vec2 g=p/s;float col_=floor(g.x+fl_*.5);
g.y+=l==0?fract(T)*8.*step(.6,h21(vec2(col_,1.))):0.;
g.x+=fl_*.5;
vec2 id=floor(g),f=fract(g)-.5;id.y=mod(id.y,8.);
if(h21(id+fl_*9.)>S(1))continue;
vec2 o=(h22(id+fl_)-.5)*.4;
vec2 q=(f-o)/(.28+.16*h21(id+3.));
q.y*=.88+.12*q.y;
float r=length(q);
if(l==0&&h21(vec2(col_,1.))>.6){
float tr=exp(-pow((f.x-o.x)*14.,2.))*step(o.y,f.y);
c=mix(c,city(p,.3),tr*.5*(1.-(f.y-o.y)));}
if(r<1.){float z=sqrt(1.-r*r);
vec3 lens=city(p-q*s*1.7,.3)*1.35;
lens*=.65+.5*sat(-q.y*.6+.5);
lens+=vec3(.9)*pow(sat(dot(vec3(q,z),normalize(vec3(-.5,.6,.6)))),30.);
c=mix(c,lens,smoothstep(1.,.85,r));
c*=1.-.25*smoothstep(.75,1.,r)*step(q.y,0.);}}
return c;}`, pace: 0.5 },
{ id: "parcel-belt", name: "Parcel belts", family: "work",
  mood: ["precise", "playful"],
  about: "Boxes riding conveyor belts at three heights under lamps.",
  use: "Couriers, warehouses, online shops and packing services.",
  avoid: "Do not suggest these are the client's facility.",
  colours: ["#d9a86a", "#3f7377", "#f2e3c2", "#14151b"],
  names: ["Cardboard", "Belt frame", "Tape", "Warehouse"],
  sliders: [["Box size", 0.14, 0.32, 0.25], ["Box spacing", 1.6, 3.4, 2],
    ["Lamp light", 0, 1, 0.6]],
  body: `vec3 scene(vec2 p){vec3 c=u_b*(1.+.3*vn(p*3.));
for(int k=0;k<3;k++){float fk=float(k);
float x=p.x+fk*.6-side()*asp()*.2;
c+=C*exp(-pow((p.x-(fk-1.)*asp()*.6)*2.5,2.))
*sat(p.y+.4)*.05*S(2);}
for(int i=0;i<3;i++){float f=float(i);
float y=.42-f*.56,z=.72+f*.14;
float s=S(0)*z,dir=mod(f,2.)<.5?1.:-1.;
float per=s*2.*S(1);
float x=p.x-dir*fract(T)*per*2.;
float id=mod(floor(x/per),2.),fx=mod(x,per)-per*.5;
float h=h21(vec2(id,f));
vec2 half_=vec2(s*(.55+.4*h),s*(.45+.35*h21(vec2(f,id+3.))));
vec2 q=vec2(fx,p.y-y-half_.y);
float d=bx(q,half_-.008)-.008;
c*=1.-.5*(1.-smoothstep(0.,.06,bx(q-vec2(.04,-.02),half_)));
vec3 box=A*(.75+.4*sat(.5+q.y/half_.y*.6))*z;
box*=1.-.25*step(half_.x*.55,q.x);
box=mix(box,C*z,step(abs(q.x+half_.x*.15),s*.09)*.75);
box*=.94+.1*vn(q*90.+id*7.);
box=mix(box,C*.9,fill(bx(q-vec2(half_.x*.35,-half_.y*.35),
vec2(s*.16,s*.1))));
c=mix(c,box,fill(d));
float belt=bx(p-vec2(0,y-.035),vec2(9.,.03));
float roll=abs(fract((p.x-dir*fract(T)*per*2.)/(per/8.))-.5);
vec3 bc=B*(.35+.35*step(.3,roll))*z;
bc+=B*.4*ln(p.y-y+.008,.003);
c=mix(c,bc,fill(belt));
float leg=abs(mod(p.x+f*.3,.7)-.35)-.012;
if(p.y<y-.065&&p.y>y-.2)c=mix(c,B*.3,fill(leg));}
return c;}`, calm: 0.86, pace: 0.5 },
{ id: "book-spines", name: "Library shelves", family: "objects",
  mood: ["editorial", "calm"],
  about: "Shelves of cloth spines, a reading lamp gliding across them.",
  use: "Bookshops, schools, tutors, law and research practices.",
  avoid: "The spines carry no titles: never add invented ones.",
  colours: ["#a9503c", "#2f6468", "#d2a55e", "#140f10"],
  names: ["Red cloth", "Teal cloth", "Ochre cloth", "Wood shade"],
  sliders: [["Shelf height", 0.34, 0.7, 0.5], ["Book width", 0.04, 0.11, 0.065],
    ["Lamp", 0.3, 1.6, 1]],
  body: `vec3 scene(vec2 p){float H=S(0),w=S(1);
float row=floor(p.y/H+.5);float y=p.y-row*H+H*.5;
float x=p.x+row*3.7;
float i=floor(x/w),f=fract(x/w)-.5;
float h=h21(vec2(i,row)),h2=h21(vec2(row,i)+5.);
float bw=w*.47*(.72+.28*h2),bh=H*(.62+.28*h);
float lean=h21(vec2(i,row+9.))>.9?.16:0.;
float bxx=f*w+(y-.05)*lean;
float d=bx(vec2(bxx,y-.06-bh*.5),vec2(bw,bh*.5)-.006)-.006;
float t=h21(vec2(i*3.,row));
vec3 col=t<.3?A:t<.55?B:t<.78?C:u_b*3.+A*.18;
float round=sqrt(sat(1.-pow(bxx/bw,2.)*.75));
col*=(.38+.62*round)*(.8+.35*h2);
float band=step(abs(y-.06-bh*.82),.012)+step(abs(y-.06-bh*.2),.007)
+step(abs(y-.06-bh*.73),.003);
col=mix(col,C*1.15*round,sat(band)*step(.35,h2));
col*=.93+.12*vn(p*vec2(300.,140.));
vec3 c=u_b*(.55+.5*sat(y/H));
c=mix(c,col,fill(d));
vec3 shelf=mix(u_b*2.4,C*.42,smoothstep(.042,.058,y));
shelf*=.85+.25*vn(p*vec2(5.,90.));
if(y<.06)c=shelf;
c*=1.-.4*smoothstep(H-.09,H,y);
vec2 lamp=vec2(sin(u_a)*asp()*.6,.25*cos(u_a));
float l=exp(-dot(p-lamp,p-lamp)*1.4);
return c*(.45+S(2)*.85*l)+C*l*.06*S(2);}`, calm: 0.86 },
{ id: "solar-field", name: "Solar rows", family: "work",
  mood: ["precise", "calm"],
  about: "Rows of panels running to the horizon, sun glinting along.",
  use: "Solar installers, electrical contractors and roof works.",
  avoid: "Never imply an output figure or a finished project.",
  colours: ["#ffd9a0", "#2d4f7c", "#c9845a", "#0e1526"],
  names: ["Sun", "Panel blue", "Sand", "Upper sky"],
  sliders: [["Row spacing", 1.2, 3, 1.9], ["Glint", 0, 1.5, 0.8],
    ["Cell lines", 0, 1, 0.6]],
  body: `vec3 scene(vec2 p){float hz=.14;
vec2 sun=vec2(side()*asp()*.36,hz+.2+.04*sin(u_a));
vec3 sky=mix(mix(A,C,.5),u_b,smoothstep(0.,.7,p.y-hz));
sky+=A*(fill(length(p-sun)-.08)+exp(-length(p-sun)*5.)*.4);
float hill=hz+.035*vn(vec2(p.x*3.,1.))+.015*vn(vec2(p.x*11.,4.));
if(p.y>hill)return sky;
if(p.y>hz)return mix(C*.45,u_b,.4);
float d=hz-p.y;float z=.55/(d+.004);
float x=p.x*z+.9*side();
float zz=z/S(0);float k=fract(zz),row=floor(zz);
vec3 sand=mix(C*.62,C*.4,vn(vec2(x*2.,z*3.)));
vec3 c=sand;
float pw=.9,ix=fract(x/pw)-.5;
if(k>.12&&k<.6){float v=(k-.12)/.48;
vec3 pan=B*(.35+.65*v);
float cells=max(ln(fract(ix*6.)-.5,.02*z*.3+.01),
ln(fract(v*3.)-.5,.03));
pan=mix(pan,A*.55,cells*S(2)*sat(1.-z*.05));
float gl=exp(-pow(x*.25-sin(u_a)*2.+v*.8-zz*.12,2.)*3.);
pan+=A*gl*S(1)*.55;
if(abs(ix)<.47)c=pan;
else c=sand*.7;
c+=A*ln(k-.585,.012)*.35;}
else if(k>=.6&&k<.74)c=sand*.45;
return mix(c,mix(C,A,.35)*.75,smoothstep(3.,28.,z));}`, calm: 0.84 },
{ id: "tower-cranes", name: "Site cranes", family: "work",
  mood: ["bold", "precise"],
  about: "Tower cranes swinging loads over a rising frame at sundown.",
  use: "Contractors, steel erectors, engineering and site supply.",
  avoid: "Never present it as a real site or project.",
  colours: ["#ffb869", "#a4546a", "#ffe2b0", "#141422"],
  names: ["Horizon", "Mid sky", "Lamps", "Steel and night"],
  sliders: [["Crane height", 0.6, 1.3, 1], ["Frame floors", 3, 10, 6],
    ["Load swing", 0, 1, 0.5]],
  body: `float truss(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;
float L=length(d);d/=L;vec2 q=vec2(dot(p-a,d),dot(p-a,vec2(-d.y,d.x)));
if(q.x<0.||q.x>L)return 1.;
float ch=abs(abs(q.y)-w)-.0035;
float z=abs(fract(q.x/(w*2.))-.5)*4.*w-w;
float br=abs(q.y-z)*.7-.0022;br=max(br,abs(q.y)-w);
return min(ch,br);}
vec3 scene(vec2 p){float s=side();
vec3 c=mix(A,B,sat((p.y+.7)*.8));c=mix(c,u_b,sat((p.y-.1)*.95));
c+=C*exp(-length(p-vec2(-s*.2,-.62))*2.2)*.3;
vec2 q=vec2((p.x-s*asp()*.3*step(1.1,asp()))*s,p.y);
float base=-.85,H=S(0);float m=1.;
for(int i=0;i<2;i++){float f=float(i);
float x=i==0?.38:-.34,h=H*(i==0?1.4:1.05);
vec2 top=vec2(x,base+h);
float dir=i==0?-1.:1.;
m=min(m,truss(q,vec2(x,base),top,.028));
vec2 jib=top+vec2(dir*.72,0.),tail=top-vec2(dir*.24,0.);
m=min(m,truss(q,top,jib,.022));
m=min(m,truss(q,tail,top,.022));
vec2 peak=top+vec2(0,.13);
m=min(m,sg(q,top,peak)-.006);
m=min(m,min(sg(q,peak,jib),sg(q,peak,tail))-.0022);
m=min(m,bx(q-tail-vec2(0,-.04),vec2(.05,.028)));
float tx=top.x+dir*(.4+.22*sin(u_a+f*2.));
float cab=.24+.09*f;
float sw=S(2)*.09*sin(u_a*2.+f);
vec2 hook=vec2(tx+sw*cab,top.y-cab);
m=min(m,sg(q,vec2(tx,top.y),hook)-.0022);
m=min(m,bx(q-hook+vec2(0,.02),vec2(.075,.012)));}
float fl_=floor(S(1));
vec2 b=q-vec2(.02,base);float fh=.085;
if(abs(b.x)<.36&&b.y<fl_*fh){
float slab=abs(mod(b.y,fh)-fh*.5)-fh*.5+.008;
float colm=abs(mod(b.x+.06,.14)-.07)-.007;
m=min(m,min(-slab,colm));}
m=min(m,q.y-base-.02*vn(vec2(q.x*7.,1.)));
vec3 steel=u_b*.55+B*.08;
c=mix(c,steel,fill(m));
if(abs(b.x)<.36&&b.y<fl_*fh){vec2 g=vec2(floor((b.x+.06)/.14),
floor(b.y/fh));
float on=step(.6,h21(g))*(.7+.3*sin(u_a+h21(g+3.)*9.));
c+=C*on*exp(-length(vec2(fract((b.x+.06)/.14)-.5,
(fract(b.y/fh)-.6)*.6))*9.)*.8;}
return c;}`, calm: 0.82, pace: 0.4 },
{ id: "tyre-tread", name: "Rolling tread", family: "work",
  mood: ["bold", "precise"],
  about: "A tyre tread rolling past close up, grooves catching light.",
  use: "Tyre shops, garages, vehicle fleets and motoring clubs.",
  avoid: "Show no maker's mark or model on it.",
  colours: ["#d8dee3", "#2b2f36", "#e3a23c", "#0a0b0d"],
  names: ["Rim light", "Rubber", "Wall stripe", "Garage"],
  sliders: [["Tyre width", 0.35, 0.7, 0.52], ["Block size", 0.1, 0.3, 0.18],
    ["Chevron", 0, 1.4, 0.7]],
  body: `float tread(vec2 q){float s=S(1);
float v=q.y+abs(q.x)*S(2);
float gv=abs(fract(v/s)-.5)*s-s*.37;
float gx=abs(abs(q.x)-.34)-.03;
float mid=abs(q.x)-.018;
float sipe=abs(fract(v/s*3.)-.5)*s/3.-.006;
sipe=max(sipe,abs(abs(q.x)-.62)-.14);
float h=smoothstep(-.012,.012,-gv)*smoothstep(-.012,.012,gx)
*smoothstep(-.012,.012,mid);
return h*(1.-.5*smoothstep(.006,-.004,sipe));}
vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float W=S(0),R=1.25;
float x=p.x/W;
float sh=length(vec2(p.x/(W*1.35),(p.y+.95)*3.));
c*=1.-.6*(1.-smoothstep(.6,1.2,sh));
float top=.92-.16*x*x;
float edge=max(abs(x)-1.,abs(p.y)-top+.0);
if(edge>0.02)return c;
float a=asin(clamp(p.y/R,-.99,.99));
float s=S(1),per=a*R+fract(T)*s*4.;
float cx=x*(1.+.12*x*x);
float h=tread(vec2(cx,per));
float hu=tread(vec2(cx,per+.014)),hr=tread(vec2(cx+.02,per));
float z=sqrt(sat(1.-x*x*.8))*sqrt(sat(1.-p.y*p.y/(R*R)));
float lt=.25+.75*sat(z*.8-x*.35+p.y*.3);
vec3 rub=B*(.3+.9*h)*lt*(.9+.18*vn(p*140.));
rub+=A*sat(h-hu)*.3*lt+A*sat(h-hr)*.2;
rub+=A*pow(sat(1.-abs(x+.55)*2.4),2.)*h*.1;
rub=mix(rub,C*.75*lt,ln(abs(x)-.92,.012)*.8);
rub+=A*ln(abs(x)-.99,.008)*.3;
return mix(c,rub,fill(edge*W));}`, pace: 0.5 }
];
