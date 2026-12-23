// Shader-a, places: land, sky, walls and the sun on them.
import type { SpecA } from "./shader-a-spec";

export const PLACES_A: SpecA[] = [
{ id: "dune-sea", name: "Dune sea", family: "landscape",
  mood: ["calm", "quiet"],
  about: "Desert dunes with knife-edge crests under a slow low sun.",
  use: "Tourism, hospitality, property and UAE heritage openings.",
  avoid: "Not for firms with no tie to place or travel.",
  colours: ["#f0b477", "#8e4a2c", "#ffe1b3", "#1b1420"],
  names: ["Lit sand", "Shade sand", "Sun", "Dusk sky"],
  sliders: [["Dune height", 0.3, 1.3, 0.8], ["Sand ripples", 0, 1, 0.55],
    ["Sun travel", 0, 1, 0.5]], calm: 0.86,
  body: `float dh(vec2 x){float w=vn(x*.55)*2.4;
float c=1.-abs(sin(x.x*.7+x.y*.35+w));
return S(0)*(c*c*.55+vn(x*.3)*.5);}
float map(vec3 q){return (q.y-dh(q.xz))*.6;}
vec3 scene(vec2 p){
vec3 ro=vec3(sin(u_a)*.25,1.7,0),rd=ray(p,ro,vec3(0,1.15,4),1.4);
vec3 l=normalize(vec3(-.8+S(2)*.5*sin(u_a),.35,.45));
vec3 sky=mix(mix(C,A,.4),u_b,sat(rd.y*3.));
sky+=C*pow(sat(dot(rd,normalize(vec3(-.3,.12,1)))),300.);
float t;bool hit;MARCH(ro,rd,t,hit,26.,120)
if(!hit)return sky;
vec3 q=ro+rd*t,n;NRM(q,n)
float rip=sin((q.x*.6+q.z+vn(q.xz*1.3))*26.)*S(1);
n=normalize(n+vec3(.6,0,1.)*rip*.3*exp(-t*.1));
float d=sat(dot(n,l));
vec3 c=mix(B*.45,A,smoothstep(0.,.55,d));
c+=C*.25*pow(1.-sat(-dot(n,rd)),4.)*d;
return mix(c,mix(C,A,.5),smoothstep(6.,26.,t));}` },
{ id: "paper-hills", name: "Paper hills", family: "landscape",
  mood: ["playful", "calm"],
  about: "Layers of cut paper hills sliding past, each casting shade.",
  use: "Nurseries, schools, gardens and family businesses.",
  avoid: "Too gentle for finance, law or heavy industry.",
  colours: ["#f3d9a4", "#c96f4a", "#2f6065", "#10242b"],
  names: ["Far paper", "Middle paper", "Near paper", "Deep paper"],
  sliders: [["Hill height", 0.1, 0.7, 0.38], ["Shade depth", 0, 1, 0.6],
    ["Layer drift", 0, 1, 0.5]], calm: 0.86,
  body: `float hill(float x,float f){
float a=sin(u_a+f*1.3)*S(2)*.25;x+=a+f*7.3;
return S(0)*(sin(x*1.3)*.5+sin(x*2.9+f)*.22+vn(vec2(x*1.7,f))*.35);}
vec3 scene(vec2 p){
vec3 c=mix(A,A*1.12,sat(p.y));
vec2 sun=vec2(side()*asp()*.45,.42+.04*sin(u_a));
c=mix(c,vec3(1.,.96,.86),fill(length(p-sun)-.16));
vec3 cols[5]=vec3[5](mix(A,B,.5),B,mix(B,C,.55),C,u_b);
for(int i=0;i<5;i++){float f=float(i);
float h=.22-f*.23+hill(p.x,f);
float sh=hill(p.x-.04,f)+.22-f*.23+.05;
c*=1.-S(1)*.32*(1.-smoothstep(-.02,.09,p.y-sh))*step(h,p.y);
float g=h21(floor(gl_FragCoord.xy*.5))-.5;
c=mix(c,cols[i]+g*.035+.05*smoothstep(.02,0.,h-p.y),fill(p.y-h));}
return c;}` },
{ id: "relief-layers", name: "Contour relief", family: "landscape",
  mood: ["precise", "editorial"],
  about: "A stepped relief of stacked contour sheets, slowly reshaping.",
  use: "Survey, engineering, landscaping and outdoor businesses.",
  avoid: "Never imply it maps a real site of the client.",
  colours: ["#e9dcc3", "#8aa18f", "#c67b52", "#182326"],
  names: ["High sheets", "Low sheets", "Edge accent", "Base"],
  sliders: [["Sheet count", 5, 16, 10], ["Land scale", 0.6, 2.2, 1.2],
    ["Shade depth", 0, 1, 0.65]], calm: 0.86,
  body: `float ht(vec2 q){vec2 o=lp(.35);
return fb3(q*S(1)+o+vec2(S(10),S(11)));}
float lv(vec2 q){return floor(ht(q)*S(0));}
vec3 scene(vec2 p){vec2 q=rot(.3)*p*1.1;
float h=ht(q)*S(0),k=floor(h);
float t=sat((k/S(0)-.2)*1.8);
vec3 c=mix(u_b*1.6,mix(B,A,smoothstep(.45,1.,t)),smoothstep(0.,.55,t));
float sh=0.;for(int i=1;i<=4;i++){float f=float(i);
sh+=step(k+.5,lv(q+vec2(-.011,.013)*f))*.25;}
c*=1.-S(2)*.6*sh;
float e=step(lv(q+vec2(.006,-.007)),k-.5);
c+=e*.16;if(mod(k,5.)<.5)c=mix(c,C,e*.9);
return c;}` },
{ id: "blind-light", name: "Blind light", family: "sunlight",
  mood: ["editorial", "calm"],
  about: "Sun through slatted blinds sliding across a plaster wall.",
  use: "Interior design, studios, clinics and professional firms.",
  avoid: "Not where the page needs a bright, busy feel.",
  colours: ["#f3c98f", "#6d5a4d", "#fff0d8", "#1d1a19"],
  names: ["Sun patch", "Wall", "Hot edge", "Room shade"],
  sliders: [["Slat spacing", 0.1, 0.32, 0.19], ["Softness", 0.004, 0.08, 0.025],
    ["Sun swing", 0, 1, 0.5]],
  body: `vec3 scene(vec2 p){
float sw=sin(u_a)*S(2);
vec2 q=rot(-.42-sw*.12)*(p-vec2(sw*.25+side()*asp()*.3,0.));
float pl=vn(p*38.)*.5+vn(p*11.)*.5;
vec3 wall=mix(u_b,B*.55,sat(.55+p.y*.35))*(.92+.1*pl);
float win=1.-smoothstep(-.03,.1,bx(q,vec2(.66,.72)));
float per=S(0);float y=q.y+sw*.04;
float d=abs(fract(y/per)-.5)*per;
float slat=smoothstep(per*.2-S(1),per*.2+S(1),d);
float bar=smoothstep(.012,.012+S(1),abs(abs(q.x)-.3));
float frame=smoothstep(.02,.02+S(1),abs(q.x));
float l=win*(1.-slat)*bar*frame;
vec3 sun=mix(A*.8,C,sat(q.x+q.y*.4))*(.88+.16*pl);
vec3 c=mix(wall,sun,l*.9);
c+=A*win*.05;
return c;}` },
{ id: "palm-shade", name: "Palm shade", family: "sunlight",
  mood: ["calm", "quiet"],
  about: "Palm frond shadows swaying over a sunlit limewashed wall.",
  use: "Resorts, cafes, spas, villas and coastal hospitality.",
  avoid: "Not for technology or cold, clinical subjects.",
  colours: ["#e8c9a4", "#8b6b5a", "#f7e3c4", "#2a211f"],
  names: ["Sunlit wall", "Shadow tint", "Sun glow", "Deep shade"],
  sliders: [["Breeze", 0, 1, 0.5], ["Softness", 0.004, 0.05, 0.016],
    ["Leaf width", 0.4, 1.6, 1]],
  body: `float frond(vec2 p,vec2 o,float ang,float len,float f){
vec2 q=rot(-ang-S(0)*.07*sin(u_a+f))*(p-o);
float x=q.x/len;if(x<0.||x>1.)return 0.;
q.y+=.22*x*x*len+S(0)*.015*sin(u_a*2.+x*5.+f)*x;
float per=.085,sl=abs(q.y)*.9;
float k=fract((q.x-sl)/per)-.5;
float wid=.34*S(2)*(1.-abs(q.y)/(len*.24*sin(x*3.)+.02));
float leaf=smoothstep(wid+S(1)*8.,wid-S(1)*8.,abs(k));
leaf*=smoothstep(len*.25*sin(x*3.),len*.15*sin(x*3.),abs(q.y));
float stem=smoothstep(.014,.006,abs(q.y))*(1.-x*.5);
return max(leaf,stem);}
vec3 scene(vec2 p){float s=side(),a=asp();
vec2 q=vec2(p.x*s,p.y);
float m=0.;vec2 o=vec2(a*1.02,.55);
m=max(m,frond(q,o,2.95,1.9,0.));
m=max(m,frond(q,o,3.5,2.0,2.));
m=max(m,frond(q,o,4.15,1.7,4.));
m=max(m,frond(q,vec2(a*.45,1.2),4.45,1.4,1.));
float pl=vn(p*30.)*.5+vn(p*7.)*.5;
vec3 wall=mix(A,C,sat(1.-length(q-vec2(a*.4,.1))*.55))*(.93+.09*pl);
wall*=.8+.2*sat(.8-q.x*.2+q.y*.2);
vec3 c=mix(wall,B*.55,m*.85);
return mix(c,u_b*1.6,smoothstep(.0,1.8,-q.y));}`, calm: 0.93 },
{ id: "crescent-night", name: "Crescent night", family: "sky",
  mood: ["quiet", "calm"],
  about: "A lit crescent moon above thin cloud and slow twinkling stars.",
  use: "Ramadan and Eid greetings, evening dining and retail.",
  avoid: "Not an everyday backdrop: it reads as a season.",
  colours: ["#f6e7c4", "#4c6a92", "#d9a86a", "#070c1a"],
  names: ["Moonlight", "Cloud", "Warm glow", "Night sky"],
  sliders: [["Moon size", 0.14, 0.4, 0.27], ["Cloud cover", 0, 1, 0.55],
    ["Star field", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){p=stage(p);float R=S(0);
vec3 c=mix(u_b,u_b+B*.16,sat(-p.y*.6+.2));
vec2 g=p*16.,id=floor(g),f=fract(g)-h22(id)*.8-.1;
float tw=.6+.4*sin(u_a*2.+h21(id+3.)*TAU);
c+=A*exp(-dot(f,f)*240.)*step(1.-S(2)*.28,h21(id+9.))*tw;
vec2 m=p-vec2(.05,.12+.015*sin(u_a));float r=length(m);
c+=C*.18*exp(-max(r-R,0.)*7.)+B*.12*exp(-r*2.);
if(r<R){vec3 n=vec3(m,sqrt(R*R-r*r))/R;
float d=dot(n,normalize(vec3(.85,.35,-.38)));
float cr=fb3(n.xy*7.+n.z*3.);
vec3 moon=A*(.72+.4*cr)*smoothstep(-.02,.35,d)+B*.10;
c=mix(c,moon,fill(r-R));}
float cl=fl(p*vec2(1.3,3.6)+vec2(0,.5),vec2(.8,0.));
float band=exp(-pow((p.y+.14)*2.6,2.))+.5*exp(-pow((p.y-.36)*4.,2.));
float k=smoothstep(.45,.82,cl)*band*S(1);
c=mix(c,mix(B*.55,A*.6,exp(-r*2.5)),k*.85);
return c;}` },
{ id: "city-dusk", name: "City at dusk", family: "architecture",
  mood: ["bold", "editorial"],
  about: "Towers in three depths as the sun sinks and windows light.",
  use: "Property, facilities, contracting and city services.",
  avoid: "An invented skyline: never present it as a real city.",
  colours: ["#ffb36b", "#8c5a6e", "#ffe4ae", "#10131f"],
  names: ["Horizon", "Far towers", "Windows", "Night"],
  sliders: [["Tower height", 0.5, 1.5, 1], ["Lit windows", 0, 1, 0.45],
    ["Haze", 0, 1, 0.55]],
  body: `vec3 scene(vec2 p){float sx=-side()*asp()*.35;
vec3 c=mix(A,B,sat((p.y+.35)*1.6));
c=mix(c,u_b,sat((p.y-.1)*1.1));
vec2 sun=vec2(-sx*1.4,-.12+.06*sin(u_a));
c+=C*(fill(length(p-sun)-.17)*.7+exp(-length(p-sun)*4.)*.35);
for(int l=0;l<3;l++){float f=float(l);
float w=.11+f*.055,x=(p.x+f*3.7+sin(u_a)*.02*(f+1.))/w;
float id=floor(x),fx=fract(x)-.5,r=h21(vec2(id,f));
float top=-.62+f*-.1+S(0)*(.15+.6*r*r+.12*(2.-f));
float wid=.3+.19*h21(vec2(id,f+4.));
float crown=step(.7,h21(vec2(id,f+8.)));
float d=max(abs(fx)-wid,(p.y-top)/w+crown*abs(fx)*1.6);
d=min(d,max(abs(fx)-.015,p.y/w-top/w-.8*step(.85,r)));
float m=1.-smoothstep(-.02,.02,d);
vec3 body=mix(mix(B,A,.25),u_b,f*.42+.2);
body=mix(body,A*.8,S(2)*(.55-f*.22)*sat(-p.y+.1));
body+=.05*smoothstep(-.3,.3,fx*side());
vec2 g=vec2((fx+.5)*6.,(p.y-top)/w*3.);
vec2 gi=floor(g),gf=abs(fract(g)-.5);
float win=step(gf.x,.26)*step(gf.y,.24)*step(p.y,top-.02);
float h=h21(gi+vec2(id*7.,f));
float on=step(1.-S(1)*.55,h)*(.75+.25*sin(u_a+h*40.));
body=mix(body,C,win*on*(.45+f*.25));
c=mix(c,body,m);}
return c;}` },
{ id: "mashrabiya-sun", name: "Lattice screen", family: "architecture",
  mood: ["editorial", "calm"],
  about: "A carved star screen, sun behind it throwing its pattern down.",
  use: "Heritage, fit-out, hotels, majlis and cultural businesses.",
  avoid: "Do not crowd it with other patterns on the same page.",
  colours: ["#ffcf8a", "#7c4a2e", "#f7e7cc", "#130d0b"],
  names: ["Sunlight", "Carved wood", "Edge light", "Room dark"],
  sliders: [["Star size", 0.14, 0.4, 0.25], ["Bar width", 0.08, 0.3, 0.17],
    ["Sun travel", 0, 1, 0.6]],
  body: `float star(vec2 q){vec2 a=abs(q),b=abs(rot(.7854)*q);
return min(max(a.x,a.y),max(b.x,b.y));}
float scr(vec2 p){float s=S(0);vec2 q=mod(p,s)-s*.5;
float st=abs(star(q)-s*.34);
vec2 r=mod(p+s*.5,s)-s*.5;
float cr=abs(abs(r.x)+abs(r.y)-s*.2);
float ax=min(min(abs(q.x),abs(q.y)),9.);
ax=max(ax,s*.36-max(abs(q.x),abs(q.y)));
return min(min(st,cr),ax)-s*S(1)*.25;}
vec3 scene(vec2 p){float s=side();
vec2 sun=vec2(sin(u_a),cos(u_a))*S(2)*.14;
vec2 q=p-vec2(s*min(asp(),2.)*(asp()>1.1?.45:0.),0.);
float fr=bx(q,vec2(.62,.86));
float inside=fill(fr);
vec2 fl2=vec2(q.x+q.y*.5*s,q.y)+sun*2.;
float patch1=1.-smoothstep(-.015,.02,scr(fl2+vec2(.3*s,.25)));
patch1=(1.-patch1)*(1.-smoothstep(0.,.5,bx(fl2,vec2(.6,.7))));
vec3 c=u_b+B*.2*exp(-length(q)*1.2)+A*patch1*.2*smoothstep(.1,-.6,q.y);
float d=scr(q);float wood=1.-smoothstep(-px(),px(),d);
vec3 glow=mix(A,C,exp(-length(q-sun*3.)*2.5));
glow*=.55+.45*exp(-length(q-sun*3.)*1.2);
float bev=smoothstep(.012,0.,-d)*wood;
vec3 w=B*(.16+.1*vn(q*vec2(60.,8.)))+A*bev*.55;
vec3 screen=mix(glow,w,wood);
screen=mix(screen,B*.3,ln(fr+.035,.028));
return mix(c,screen,inside);}` },
{ id: "sun-gate", name: "Sun gate", family: "sunlight",
  mood: ["bold", "quiet"],
  about: "Nested arches of warm stone with a sun rising inside them.",
  use: "Openings for welcome, launches, wellness and hospitality.",
  avoid: "Not where a product photograph must lead.",
  colours: ["#ffd59a", "#c4603f", "#6d2f38", "#170d14"],
  names: ["Sun", "Inner arches", "Outer arches", "Surround"],
  sliders: [["Arch width", 0.4, 0.8, 0.6], ["Arch count", 3, 8, 5],
    ["Rise", 0, 0.3, 0.15]],
  body: `float arch(vec2 p,float w){vec2 m=vec2(abs(p.x),p.y);
if(p.y<0.)return max(m.x-w,-p.y-.9);
return length(m+vec2(w*.6,0.))-w*1.6;}
vec3 scene(vec2 p){p=stage(p);p.y+=.08;
vec3 c=u_b+C*.12*exp(-dot(p,p));
float n=floor(S(1));
for(float i=0.;i<8.;i++){if(i>=n)break;float k=i/n;
float w=S(0)*(1.-k*.62);
vec2 q=p+vec2(0.,k*.16);
float d=arch(q,w),sh=arch(q+vec2(0,.05),w);
c*=1.-.4*exp(-abs(d)*30.)*step(0.,d);
float wave=.5+.5*sin(u_a-k*5.);
vec3 col=mix(C,B,k*1.3)*(.55+.45*sat(.5-q.y))*(.8+.3*wave);
col+=A*.28*smoothstep(-.035,0.,d)*sat(q.y*2.+.4);
c=mix(c,col,fill(d));}
float w=S(0)*(1.-(n-1.)/n*.62)-.05;
vec2 q=p+vec2(0.,(n-1.)/n*.16);
float in1=fill(arch(q,w));
vec2 sun=vec2(0.,-.12+S(2)*sin(u_a));
float r=length(p-sun);
vec3 sky=mix(B,C,sat(q.y*2.))+A*exp(-r*7.)*.6;
sky=mix(sky,A,fill(r-w*.55));
sky=mix(sky,C*.55,fill(p.y+.3+.02*sin(p.x*9.+u_a)));
return mix(c,sky,in1);}` },
{ id: "sand-wind", name: "Sand wind", family: "landscape",
  mood: ["bold", "calm"],
  about: "Veils of sand blowing over ridges with grains racing past.",
  use: "Outdoor, motoring, adventure and desert tour businesses.",
  avoid: "Not for health, food or anything that must look clean.",
  colours: ["#f4c48a", "#a5623a", "#ffdfb0", "#241712"],
  names: ["Dust", "Ridge", "Grains", "Dusk"],
  sliders: [["Wind", 0.3, 1.5, 0.9], ["Grain trail", 0, 1, 0.5],
    ["Dust depth", 0, 1, 0.65]],
  body: `vec3 scene(vec2 p){
vec3 c=mix(B*.7,u_b,sat(p.y*.9+.35));
for(int i=0;i<4;i++){float f=float(i);
float h=-.1-f*.22+.2*sin(p.x*(1.1+f*.3)+f*2.4)
+.07*sin(p.x*3.1+f);
vec3 rid=mix(mix(B,A,.3-f*.08),u_b,f*.27);
rid*=.75+.5*smoothstep(-.25,0.,p.y-h);
c=mix(c,rid,fill(p.y-h));
float v=fl(vec2(p.x*1.6+f*4.,(p.y-h)*7.-p.x*.8),vec2(S(0)*2.,0.));
float veil=smoothstep(.45,.9,v)*exp(-pow((p.y-h-.07)*5.,2.));
c=mix(c,A*(.85-f*.1),veil*S(2));}
for(int l=0;l<3;l++){float f=float(l);
vec2 g=rot(-.08)*p*(14.+f*11.);g.x-=T*24.*(f+1.);
g.x=mod(g.x,24.);vec2 id=floor(g),q=fract(g)-h22(id+f)*.6-.2;
q.x/=1.+S(1)*5.;
c+=C*exp(-dot(q,q)*140.)*step(.84,h21(id+7.*f))*.55;}
return c;}` }
];
