// Water, part two, continued: liquids, foam and rain.
import { own, type OwnLook } from "./kit";

export const WATER_4: OwnLook[] = [
own({ id: "aqua-screen", family: "water", name: "Jellyfish tank",
  about: "Glowing jellyfish pulsing upward through dark water.",
  use: "Aquariums, kids science days and sleep or calm apps.",
  avoid: "Food and trade services.",
  col: "#05102a #9fd8ff #e59adf #ffe1b5",
  names: "Deep,Bell one,Bell two,Core light",
  dials: "Jellyfish:2:8:5|Pulse:0:1:0.7|Trail length:0.3:1.2:0.8",
  mood: "quiet playful", body: `vec3 look(vec2 p){
vec3 c=BG*(1.+.7*sat(p.y*.6+.4));
for(int i=0;i<8;i++){float f=float(i);if(f>=floor(S(0)))break;
vec2 h=h2(vec2(f,14.));
float dep=.5+.5*hs(vec2(f,3.));
float beat=sin(T*3.+f*1.9);
vec2 o=vec2((fract(f*.618+.3)-.5)*2.7,
(h.y-.5)*1.1+.2+.09*sin(T+f*2.)+beat*.02);
o.x+=sin(T+f)*.08;
vec2 q=rot(sin(T+f*3.)*.22)*(p-o)/(.55+dep*.5);
float sq=1.+beat*.16*S(1);
vec2 b=vec2(q.x/(.24*sq),q.y/(.19/sq));
float r=length(b);
float under=-.12+.05*cos(b.x*14.+T*3.)*(1.-b.x*b.x*.5);
float m=ink((r-1.)*.15)*smoothstep(under-.04,under+.04,b.y);
vec3 col=mod(f,2.)<1.?A:B;
float rim=pow(sat(r),5.);
float rib=pow(.5+.5*cos(atan(b.x,b.y+.5)*26.),4.);
vec3 bell=col*(.14+rim*.8+rib*.22*sat(b.y));
bell+=C*exp(-dot(b-vec2(0,.3),b-vec2(0,.3))*7.)*.6;
c+=bell*m*(.4+dep*.6);
c+=col*exp(-length(q)*7.)*.13;
float ty=-q.y-.02;
if(ty>0.&&ty<S(2)*.75){
for(int k=0;k<5;k++){float g=float(k)-2.;
float x=q.x-g*.075*sq*(1.-ty*.35)
-sin(ty*13.-T*3.+g+f)*.028*ty*2.2;
c+=col*exp(-x*x*26000.)*(1.-ty/(S(2)*.75))*.5*dep;}}}
vec2 m=p*30.;m.y-=LP*60.;m.y=mod(m.y,60.);
return c+A*step(.987,hs(floor(m)))*soft(length(fract(m)-.5)-.15,.15)*.3;}` }),
own({ id: "rain-street", family: "water", name: "Wet pavement",
  about: "Rain on a night street, shop light smeared in the wet.",
  use: "Delivery in any weather, late opening and indoor venues.",
  avoid: "Sun and summer campaigns.",
  col: "#06080f #ff9d5c #6cc6d8 #f0e6d2",
  names: "Night,Warm sign,Cool sign,Window",
  dials: "Rain:0:1:0.6|Smear:0.3:1.5:1|Shopfronts:2:8:5",
  mood: "bold calm", body: `vec3 lights(float x,float y){
vec3 s=vec3(0);float n=floor(S(2));
for(int i=0;i<8;i++){float f=float(i);if(f>=n)break;
float o=((f+.5)/n-.5)*3.+(hs(vec2(f,1.))-.5)*.25;
float w=.07+.12*hs(vec2(f,2.));
float yo=.14+.24*hs(vec2(f,3.));
float m=soft(abs(x-o)-w,.02)*soft(abs(y-yo)-.06-.07*hs(vec2(f,4.)),.02);
vec3 col=mod(f,3.)<1.?A:(mod(f,3.)<2.?B:C*.8);
float mull=.75+.25*step(.12,fract((x-o)*14.));
s+=col*m*mull*(.85+.15*sin(T+f*2.));
s+=col*exp(-length(vec2((x-o)*3.,(y-yo)*6.))*2.)*.14;}
return s;}
vec3 look(vec2 p){
float hz=-.05;vec3 c=BG;
if(p.y>hz){c+=BG*fbm(p*3.)+lights(p.x,p.y);}
else{float d=hz-p.y;
float tex=fbm(vec2(p.x*9./(1.+d),d*24./(1.+d*2.)));
float puddle=smoothstep(.42,.62,fbm(vec2(p.x*1.5,d*4.5)+4.));
float x=p.x+(tex-.5)*(.02+(1.-puddle)*.12);
for(int k=0;k<9;k++){float t=float(k)/8.;
float spread=(t-.5)*d*S(1)*(1.-puddle*.8);
c+=lights(x+(tex-.5)*.05*t,d*.75+spread)*(.14+puddle*.04);}
c*=.7+puddle*.55;
c+=BG*tex;
vec2 g=vec2(p.x*9./(d+.3),2./(d+.15));
vec2 i=floor(g),q=fract(g)-.5;float h=hs(i);
float ph=fract(LP*5.+h);
float ring=abs(length(q)-ph*.45)-.025;
c+=C*soft(ring,.04)*(1.-ph)*puddle*step(.55,h)*S(0)*.4;}
for(int k=0;k<2;k++){float f=float(k);float sc=38.+f*30.;
vec2 g=vec2((p.x+p.y*.12)*sc,p.y*(5.+f*3.)+LP*(64.+f*32.));
float i=floor(g.x),j=floor(g.y+hs(vec2(i,f))*7.);
float y=fract(g.y+hs(vec2(i,f))*7.);
j=mod(j,64.+f*32.);
float on=step(1.-S(0)*.3,hs(vec2(i,j)));
float line1=soft(abs(fract(g.x)-.5)-.04,.1)*sin(y*3.14159);
c+=C*on*line1*(.14-f*.05)*(.5+lights(p.x,.2).r*2.);}
return c;}` }),
];
