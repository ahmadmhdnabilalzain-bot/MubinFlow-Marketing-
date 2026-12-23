// Shader-a, machines and instruments that move for a reason.
import type { SpecA } from "./shader-a-spec";

export const MACHINES_A: SpecA[] = [
{ id: "gear-train", name: "Gear train", family: "machines", pace: 0.4,
  mood: ["precise", "bold"],
  about: "Meshed brass and steel wheels turning against one another.",
  use: "Engineering, workshops, watch repair and operations pages.",
  avoid: "Do not use as a symbol for software settings.",
  colours: ["#d9a75a", "#8fa0a8", "#fff1d0", "#101215"],
  names: ["Brass", "Steel", "Glint", "Bench"],
  sliders: [["Wheel size", 0.7, 1.3, 1], ["Tooth depth", 0.02, 0.07, 0.042],
    ["Polish", 0, 1.5, 0.8]],
  body: `vec4 gear(vec2 p,float R,float n,float a,vec3 m){
float r=length(p),th=atan(p.y,p.x)-a;
float tooth=smoothstep(-.35,.35,sin(th*n));
float d=r-(R+(tooth-.5)*S(1));
float hole=r-R*.14;
float sa=mod(th,TAU/5.)-TAU/10.;
vec2 sq=r*vec2(cos(sa),sin(sa));
float cut=max(bx(sq-vec2(R*.5,0),vec2(R*.21,R*.16)),r-R*.72);
d=max(d,-min(hole,cut));
float brush=.9+.12*vn(vec2(r*220.,3.));
float an=pow(abs(cos(atan(p.y,p.x)-2.2)),6.);
vec3 c=m*(.3+.3*an*S(2))*brush+C*pow(an,4.)*.25*S(2);
c+=m*.35*smoothstep(-.012,0.,d)*sat(dot(normalize(p),vec2(-.6,.8))+.3);
c+=C*.25*ln(r-R*.8,.002);
return vec4(c,d);}
vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float ang=fract(T)*TAU*.4;
vec4 g[3];
g[0]=gear(p-vec2(-.08,.08),.5,50.,ang,A);
g[1]=gear(p-vec2(.58,-.27),.26,25.,-ang*2.+.02,B);
g[2]=gear(p-vec2(-.58,-.34),.2,20.,-ang*2.5+.11,B);
for(int i=0;i<3;i++){
vec4 s=gear(p-vec2(.025,-.045)-(i==0?vec2(-.08,.08):i==1?
vec2(.58,-.27):vec2(-.58,-.34)),i==0?.5:i==1?.26:.2,1.,0.,A);
c*=1.-.5*(1.-smoothstep(-.02,.05,s.a));}
for(int i=0;i<3;i++)c=mix(c,g[i].rgb,fill(g[i].a));
vec2 pin[3]=vec2[3](vec2(-.08,.08),vec2(.58,-.27),vec2(-.58,-.34));
for(int i=0;i<3;i++){vec2 d=p-pin[i];float l=length(d);
c=mix(c,C*(.3+.6*sat(dot(d,vec2(-20.,30.)))),fill(l-.035));}
return c;}`, still: 1.3 },
{ id: "iris-shutter", name: "Iris shutter", family: "machines",
  mood: ["bold", "precise"],
  about: "Nine curved blades opening and closing round a warm light.",
  use: "Photography, film, media production and optics.",
  avoid: "Not for subjects with nothing to do with seeing.",
  colours: ["#ffd9a1", "#5b6470", "#d9734e", "#0b0c0f"],
  names: ["Light", "Blade steel", "Lens flare", "Barrel"],
  sliders: [["Iris size", 0.5, 0.9, 0.72], ["Opening", 0.1, 0.7, 0.42],
    ["Blade sweep", 0.2, 1.4, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p);float R=S(0);
float r=length(p);vec3 c=bgg(p)+C*.1*exp(-pow((r-R)*4.,2.));
float open_=S(1)*(.65+.35*sin(u_a));
float n=9.,w=TAU/n;
float th=atan(p.y,p.x)+(1.-open_)*S(2);
float k=floor(th/w),f=th-(k+.5)*w;
vec2 q=r*vec2(cos(f),sin(f));
float apo=R*open_*cos(w*.5);
float edge=q.x-apo;
if(r<R){
float lx=q.y+(q.x-apo)*.9*S(2);
float seam=abs(mod(th+(r-apo)*S(2)*1.4+w*.5,w)-w*.5)*r;
float kk=floor((th+(r-apo)*S(2)*1.4+w*.5)/w);
float an=mod(kk,n)*w-(1.-open_)*S(2);
float light=sat(.5+.5*cos(an-2.2));
vec3 blade=B*(.14+.5*light*light)*(1.15-.5*(r/R))
*(.93+.1*vn(vec2(r*160.,kk)));
blade+=A*.45*smoothstep(.006,.001,seam)*light;
blade*=.55+.45*smoothstep(0.,.05,seam);
vec3 glow=mix(C,A,smoothstep(apo,0.,r))*(.75+.35*(1.-r/R));
glow+=A*.3*exp(-pow((r-apo*.5)*14.,2.));
blade+=C*exp(-max(edge,0.)*18.)*.35;
c=mix(glow,blade,fill(-edge));}
c=mix(c,B*(.12+.25*sat(dot(normalize(p),vec2(-.6,.8)))),
ln(r-R-.045,.045));
c+=A*.35*ln(r-R-.092,.002)*(.4+.6*sat(p.y));
c+=B*.2*ln(r-R-.06,.001)*step(.5,fract(atan(p.y,p.x)*20./TAU*3.));
return c;}` },
{ id: "pendulum-wave", name: "Pendulum wave", family: "machines",
  mood: ["playful", "calm"],
  about: "A row of pendulums drifting in and out of step in waves.",
  use: "Science, schools, music and timing businesses.",
  avoid: "Not where stillness and solemnity are wanted.",
  colours: ["#f2c879", "#6d9c9a", "#fff5df", "#121018"],
  names: ["First bobs", "Last bobs", "Shine", "Hall"],
  sliders: [["Swing", 0.15, 0.6, 0.38], ["Bob size", 0.025, 0.06, 0.042],
    ["Trail", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
vec2 top=vec2(0.,.82);
for(int i=0;i<15;i++){float f=float(i);
float len=.7+f*.062;
float persp=1.-f*.012;
for(int k=4;k>=0;k--){float lag=float(k)*.012*(1.+S(2));
float th=S(0)*sin((u_a-lag*TAU)*(f+6.)*.5*2.);
vec2 o=top+vec2(sin(th),-cos(th))*len;
float rad=S(1)*persp;
vec3 col=mix(A,B,f/14.);
if(k==0){c+=col*.14*ln(sg(p,top,o),.0012);
vec2 d=(p-o)/rad;float l=dot(d,d);
if(l<1.){vec3 n=vec3(d,sqrt(1.-l));
vec3 b=col*(.2+.8*sat(dot(n,vec3(-.5,.6,.62))));
b+=C*pow(sat(dot(n,vec3(-.4,.5,.76))),24.);
c=mix(c,b,smoothstep(1.,.85,l));}}
else c+=col*.09*S(2)*fill(length(p-o)-rad*(1.-float(k)*.12));}}
c=mix(c,B*.5,ln(sg(p,vec2(-.5,.82),vec2(.5,.82)),.008));
return c;}`, pace: 0.5, still: 1.7 },
{ id: "orbit-model", name: "Orbit model", family: "machines",
  mood: ["quiet", "editorial"],
  about: "Spheres circling a warm centre on tilted rings, lit by it.",
  use: "Holding companies, ecosystems, research and education.",
  avoid: "Never label spheres as partners or products that are not real.",
  colours: ["#ffc877", "#7fb0b5", "#d97a63", "#090b14"],
  names: ["Centre", "Cool bodies", "Warm bodies", "Space"],
  sliders: [["Spread", 0.6, 1.2, 0.95], ["Tilt", 0.2, 0.9, 0.42],
    ["Body size", 0.6, 1.6, 1]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
vec2 g=p*28.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
c+=A*exp(-dot(f,f)*200.)*step(.93,h21(id+9.))*.6;
p=rot(-.22)*p;float ti=S(1);
float l=length(p);
for(int i=1;i<=4;i++){float R=S(0)*float(i)*.245;
float e=length(vec2(p.x,p.y/ti))-R;
c+=B*.22*ln(e*ti,.0012);}
float z=sqrt(sat(1.-l*l/.0196));
if(l<.14)c=mix(c,A*(.75+.35*z)+.15,fill(l-.14));
c+=A*.55*exp(-max(l-.14,0.)*11.);
for(int i=1;i<=4;i++){float fi=float(i),R=S(0)*fi*.245;
float a=u_a*(fi<2.?2.:1.)*(fi==3.?-1.:1.)+fi*2.4;
vec3 w=vec3(cos(a)*R,sin(a)*R*ti,sin(a));
float rad=S(2)*(.028+.016*mod(fi,3.))*(1.-.18*w.z);
vec2 d=(p-w.xy)/rad;float q=dot(d,d);
if(q<1.&&(w.z<.0||l>.14)){vec3 n=vec3(d,sqrt(1.-q));
vec3 li=normalize(vec3(-w.x,-w.y,w.z*R));
vec3 col=mod(fi,2.)<.5?C:B;
float df=sat(dot(n,li));
vec3 b=col*(.45+.8*df)+A*pow(df,12.)*.4;
b+=col*pow(1.-n.z,3.)*.25;
c=mix(c,b,smoothstep(1.,.88,q));}}
return c;}`, pace: 0.5 },
{ id: "dial-rings", name: "Graduated dials", family: "machines", pace: 0.2,
  mood: ["precise", "quiet"],
  about: "Nested engraved dials turning at their own slow rates.",
  use: "Watches, instruments, private banking and calibration.",
  avoid: "It tells no time: never use it as a clock.",
  colours: ["#e6d3ae", "#7f9da6", "#e0784f", "#0c1014"],
  names: ["Engraving", "Second scale", "Pointer", "Dial face"],
  sliders: [["Dial size", 0.6, 1.1, 0.88], ["Mark density", 0.5, 1.6, 1],
    ["Sheen", 0, 1.5, 0.8]],
  body: `vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float r=length(p),a=atan(p.y,p.x);
float sh=pow(abs(cos(a-2.1-.3*sin(u_a))),10.);
if(r<1.){c=u_b*1.35+A*sh*.09*S(2)*(.7+.3*vn(vec2(r*300.,1.)));
for(int i=0;i<4;i++){float f=float(i);
float ro=.98-f*.2,dir=mod(f,2.)<.5?1.:-1.;
float n=floor((120.-f*22.)*S(1)/10.)*10.;
float th=a+dir*(fract(T)*TAU+.25*sin(u_a+f));
float k=th/TAU*n,id=floor(k+.5);
float maj=step(mod(id,10.),.5)+step(mod(id,n),.5)*0.;
float len=.025+.03*maj;
float d=abs(k-id)/n*TAU*r;
float tick=fill(d-.0018-.0018*maj)*step(ro-len,r)*step(r,ro);
vec3 col=mod(f,2.)<.5?A:B;
c=mix(c,col*(.55+.5*sh),tick);
c=mix(c,col*.4,ln(r-ro-.012,.0012));
float num=fill(length(vec2((mod(th+.31,TAU/6.)-TAU/12.)*r,
r-ro+.085))-.011);
c=mix(c,col,num*.8);}
float pa=fract(T)*TAU+1.3;
vec2 dir2=vec2(cos(pa),sin(pa));
c=mix(c,C,fill(sg(p,-dir2*.12,dir2*.9)-.004*(1.2-r)-.002));
c=mix(c,C,fill(r-.035));c=mix(c,u_b,fill(r-.012));}
c=mix(c,A*(.18+.6*sh),ln(r-1.025,.022));
return c;}` },
{ id: "sonar-sweep", name: "Sonar sweep", family: "machines",
  mood: ["precise", "quiet"],
  about: "A sweeping beam over a sea chart, echoes fading behind it.",
  use: "Marine, security, survey and search services.",
  avoid: "Never suggest live tracking or a real location.",
  colours: ["#b8e0c8", "#4f8c85", "#f0b56a", "#07110f"],
  names: ["Beam", "Chart", "Echo", "Screen"],
  sliders: [["Scope size", 0.6, 1.1, 0.9], ["Afterglow", 0.5, 5, 2.2],
    ["Coast detail", 0.6, 2.4, 1.4]],
  body: `vec3 scene(vec2 p){p=stage(p)/S(0);vec3 c=bgg(p);
float r=length(p),a=atan(p.y,p.x);
if(r<1.){float sweep=fract((u_a-a)/TAU);
float glow=exp(-sweep*S(1)*3.);
float land=fb3(p*S(2)*1.8+vec2(S(10),S(11)));
float coast=ln((land-.56)*.4,.0025);
float inl=smoothstep(.56,.62,land);
c=u_b+B*(.06+.12*inl);
c+=B*coast*(.35+.65*glow);
c+=B*.18*(ln(fract(r*4.+.5)-.5,.006)+ln(min(abs(p.x),abs(p.y)),.0016));
c+=A*glow*.3*(1.-.4*r);
c+=A*ln(sweep*TAU*r,.003)*.8;
for(int i=0;i<6;i++){float f=float(i);
vec2 o=(h22(vec2(f,3.))-.5)*1.4;
float since=fract((u_a-atan(o.y,o.x))/TAU);
float e=exp(-since*S(1)*1.6);
c+=C*e*(fill(length(p-o)-.018)
+.5*ln(length(p-o)-.02-since*.12,.002));}}
c=mix(c,B*.6,ln(r-1.02,.012));
float tk=abs(fract(a/TAU*72.+.5)-.5)/72.*TAU*r;
c+=B*fill(tk-.0015)*step(1.05,r)*step(r,1.09)*.8;
return c;}`, pace: 0.6 },
{ id: "split-flap", name: "Flap board", family: "machines",
  mood: ["playful", "bold"],
  about: "A departures-style board of flaps rolling over in waves.",
  use: "Travel, events, studios and anything that is about arrivals.",
  avoid: "It shows blocks, not words: never imply real schedules.",
  colours: ["#efe3c8", "#e4a14e", "#5d8e93", "#111113"],
  names: ["Light flaps", "Amber flaps", "Teal flaps", "Board"],
  sliders: [["Flap size", 0.1, 0.3, 0.19], ["Colour share", 0.1, 0.8, 0.35],
    ["Ripple", 0, 2, 1]],
  body: `vec3 tone(vec2 id,float n){float h=h21(id+n*13.1);
if(h>S(1))return u_b*1.9;
float k=h/S(1);return k<.5?B:k<.75?C:A;}
vec3 scene(vec2 p){vec2 sz=vec2(S(0)*.72,S(0));
vec2 q=p/sz,id=floor(q),f=fract(q)-.5;
float t=fract(T+h21(vec2(id.x,7.))*.08-(id.x*.02+id.y*.035)*S(2));
float st=floor(t*4.),ff=sat(fract(t*4.)*2.2);
vec3 now=tone(id,mod(st,4.)),nxt=tone(id,mod(st+1.,4.));
vec3 top=nxt,bot=now;
float fold=cos(ff*3.14159);
float flapY=f.y/max(abs(fold),.02);
vec3 flap=fold>0.?now:nxt;
if(fold>0.&&f.y>0.&&flapY<.46)top=flap*(.45+.55*fold);
else if(fold<=0.&&f.y<0.&&-flapY<.46)bot=flap*(.45-.55*fold);
vec3 col=f.y>0.?top*(.92-.25*(.46-f.y)):bot*(.72+.2*(f.y+.5));
float d=bx(f*sz,sz*.44-.008)-.008;
vec3 c=mix(u_b,col,fill(d));
c=mix(c,u_b,ln(f.y*sz.y,.0022));
c+=A*.05*ln(f.y*sz.y-.005,.001)*fill(d);
return c;}`, calm: 0.9 },
{ id: "lamp-matrix", name: "Lamp matrix", family: "machines",
  mood: ["bold", "playful"],
  about: "A wall of small lamps with soft swells of light crossing it.",
  use: "Entertainment, sport, retail promotions and event venues.",
  avoid: "Not for calm care or legal services.",
  colours: ["#ffcf7d", "#c8503f", "#fff3d8", "#110c0b"],
  names: ["Warm lamps", "Deep lamps", "Hot centre", "Panel"],
  sliders: [["Lamp spacing", 0.035, 0.1, 0.058], ["Swell size", 1, 6, 3],
    ["Halo", 0, 1, 0.5]],
  body: `float sw(vec2 q){float v=sin(q.x*S(1)+u_a);
v+=sin((q.y*.8+q.x*.4)*S(1)*1.3-u_a);
v+=sin(length(q-vec2(.4*cos(u_a),.3*sin(u_a)))*S(1)*2.-u_a*2.);
return smoothstep(.2,2.2,v);}
vec3 scene(vec2 p){float s=S(0);vec2 id=floor(p/s),f=p/s-id-.5;
float l=sw((id+.5)*s);
float r=length(f)*s;
vec3 on=mix(B,A,smoothstep(.1,.7,l));on=mix(on,C,smoothstep(.75,1.,l));
vec3 off=u_b*1.9;
float z=sqrt(sat(1.-r*r/(s*s*.12)));
vec3 lamp=mix(off*(.6+.6*z),on*(.65+.4*z),smoothstep(0.,.35,l));
vec3 c=mix(u_b,lamp,fill(r-s*.34));
c+=on*l*S(2)*.22*exp(-pow(r/s*2.2,2.));
c+=B*S(2)*.12*sw(p);
return c;}`, calm: 0.9 },
{ id: "sun-dial", name: "Sun dial", family: "machines",
  mood: ["calm", "editorial"],
  about: "A stone dial with a blade shadow creeping round its hours.",
  use: "Heritage, consultancy, planning and long-standing firms.",
  avoid: "Not a clock; do not present it as one.",
  colours: ["#e9cfa3", "#8d6a4f", "#fff0cf", "#1b1411"],
  names: ["Stone", "Carving", "Sun", "Surround"],
  sliders: [["Dial size", 0.55, 0.95, 0.76], ["Shadow length", 0.3, 1, 0.75],
    ["Stone grain", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){p=stage(p);vec3 c=bgg(p);
float ti=.52,R=S(0);vec2 q=vec2(p.x,(p.y+.1)/ti);
float r=length(q),a=atan(q.y,q.x);
float th=length(vec2(p.x,(p.y+.18)/ti))-R;
c=mix(c,B*(.25+.25*sat(-p.x+.5)),fill(th*ti));
if(r<R){float g=vn(q*55.)*.6+vn(q*13.)*.4;
vec3 st=A*(.62+.28*sat(.5-q.x*.5+q.y*.3))*(1.+S(2)*.35*(g-.5));
float k=a/TAU*12.;float d=abs(k-floor(k+.5))*TAU/12.*r;
st=mix(st,B*.7,fill(d-.006)*step(R*.72,r)*step(r,R*.9));
float k2=a/TAU*48.;float d2=abs(k2-floor(k2+.5))*TAU/48.*r;
st=mix(st,B,fill(d2-.0025)*step(R*.84,r)*step(r,R*.9));
st=mix(st,B*.8,ln(r-R*.92,.004)+ln(r-R*.68,.003));
float sa=1.5708+sin(u_a)*1.9;
vec2 e=vec2(cos(sa),sin(sa))*R*S(1);
float sh=sg(q,vec2(0.),e)-.028*(1.-.8*sat(dot(q,e)/dot(e,e)));
st*=1.-.55*(1.-smoothstep(-.005,.02,sh));
c=st;}
c+=C*.3*ln(r-R,.003)*step(0.,q.y);
vec2 a0=vec2(0.,-.1),a1=vec2(0.,.28),a2=vec2(.2,-.1);
vec2 e0=p-a0;
float tri=max(max(-p.x,a0.y-p.y),dot(p-a1,normalize(vec2(.38,.2))));
c=mix(c,B*(.45+.7*sat((p.y+.1)*2.))+C*.12,fill(tri));
c+=C*.5*ln(sg(p,a1,a2),.002);
return c;}`, pace: 0.5 },
{ id: "newton-cradle", name: "Swinging spheres", family: "machines",
  mood: ["editorial", "precise"],
  about: "Five steel spheres passing one blow from end to end.",
  use: "Consulting, physics, cause and effect, momentum stories.",
  avoid: "A familiar desk toy: avoid for fresh, youthful brands.",
  colours: ["#eef0f2", "#7e9aa8", "#e2a066", "#0d0f13"],
  names: ["Lamp", "Steel", "Floor warmth", "Studio"],
  sliders: [["Sphere size", 0.09, 0.16, 0.13], ["Swing", 0.2, 0.9, 0.55],
    ["Floor mirror", 0, 1, 0.45]],
  body: `vec4 balls(vec2 p){float R=S(0);vec4 out_=vec4(0);
float w=sin(u_a*2.);
for(int i=0;i<5;i++){float f=float(i)-2.;
float th=0.;if(i==0)th=min(w,0.)*S(1);if(i==4)th=max(w,0.)*S(1);
vec2 top=vec2(f*R*2.,.66),o=top+vec2(sin(th),-cos(th))*.82;
float line=ln(sg(p,top,o),.0016);
if(line>0.)out_=vec4(B*.55,max(out_.a,line));
vec2 d=(p-o)/R;float l=dot(d,d);
if(l<1.){vec3 n=vec3(d,sqrt(1.-l));vec3 r=reflect(vec3(0,0,-1),n);
vec3 col=envl(r)+B*.16+B*pow(1.-n.z,2.)*.5;
col+=A*pow(sat(dot(r,normalize(vec3(-.4,.6,.6)))),50.);
out_=vec4(col,smoothstep(1.,.96,l));}}
return out_;}
vec3 scene(vec2 p){p=stage(p);float R=S(0);
vec3 c=bgg(p);float fy=-.16-R-.06;
c=mix(c,u_b*1.3+C*.1*exp(-p.x*p.x*2.),fill(p.y-fy));
if(p.y<fy){vec4 m=balls(vec2(p.x,2.*fy-p.y));
c=mix(c,m.rgb,m.a*S(2)*.6*exp((p.y-fy)*3.));
c*=1.-.5*exp(-pow((p.y-fy+.03)*30.,2.))*fill(abs(p.x)-R*5.);}
vec4 b=balls(p);c=mix(c,b.rgb,b.a);
c=mix(c,B*.8,ln(sg(p,vec2(-R*6.,.66),vec2(R*6.,.66)),.009));
return c;}`, pace: 0.5, still: 1 }
];
