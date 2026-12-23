// Light, part one: daylight through things, and light on things, continued.
import { own, type OwnLook } from "./kit";

export const LIGHT_3: OwnLook[] = [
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
